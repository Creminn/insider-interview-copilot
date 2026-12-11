import type { Express, Request, Response } from "express";
import { generateJson, sendAiError } from "./gemini.js";
import { INSIDER_FACTS } from "../src/data/insiderFacts.js";
import {
  PROBE_STYLES,
  ROLE_FAMILY_LABELS,
  averageRating,
  buildScorecardMarkdown,
  classifyCompetitor,
  detectRoleFamily,
  getFallbackEvaluation,
  getFallbackPitch,
  getTenureSummary,
  recommendationFromScore,
} from "../src/data/interviewFallbacks.js";
import type { CandidateProfile, InsiderJobDescription } from "../src/types/index.js";
import type {
  AnswerEvaluation,
  FollowUpTarget,
  LiveFollowUp,
  LiveQuestionState,
  PersonalizedPitch,
  PitchAngle,
  ProbeStyle,
  RoleFamily,
  ScorecardData,
  ScorecardRecommendation,
  StarComponent,
} from "../src/types/interview.js";

/* ------------------------------------------------------------------ */
/* Prompt context helpers                                              */
/* ------------------------------------------------------------------ */

const RECRUITER_PERSONA = `You are a senior Talent Acquisition partner at Insider One, an AI-native customer engagement platform (CDP, Sirius AI, web/app personalization, omnichannel messaging).
You run recruiter screens (HR screening calls) for Sales (AE/SDR), Customer Success, Solutions Consulting, Product and Engineering roles.
Write in clear, warm, professional English. No emoji. Return ONLY valid JSON matching the requested schema.`;

const ROLE_FOCUS: Record<RoleFamily, string> = {
  sales: "quota and attainment, ACV, deal cycle length, pipeline self-sourcing, MEDDPICC rigour, multi-threading, competitive displacement",
  "customer-success": "NRR and GRR, renewals, expansion sourced, escalations, EBRs with executives, churn early-warning, book size",
  solutions: "POCs and success criteria, technical win rate, architecture discovery, AE partnership, RFP/security reviews",
  product: "discovery methods, success metrics and baselines, prioritisation trade-offs, launch outcomes, stakeholder management",
  engineering: "scale (throughput, latency), personal design ownership, incidents and on-call, trade-offs and technical debt",
  general: "concrete achievements, ownership, measurable outcomes and motivation",
};

function factsBlock(): string {
  const F = INSIDER_FACTS;
  return `INSIDER ONE FACTS (use ONLY these figures; do not invent other numbers, investors, rankings or customers):
- Valuation: ${F.valuation}; Funding: ${F.funding}; Growth: ${F.arrGrowth}
- Customers: ${F.customers}; Notable: ${F.notableCustomers.join(", ")}
- Footprint: ${F.countries}, ${F.offices}, ${F.employees}
- Retention: ${F.nrr}; ${F.grossRetention}; Sales: ${F.quotaAttainment}; Deals: ${F.avgDealSize}; Time to value: ${F.timeToValue}
- Recognition: ${F.analystRecognitions.join("; ")}
- Platform: ${F.platformPillars.join("; ")}
- Culture values: ${F.cultureValues.map((v) => `${v.name} (${v.description})`).join("; ")}
- Direct competitors: ${F.competitors.direct.join(", ")}. Adjacent: ${F.competitors.adjacent.join(", ")}.`;
}

function candidateBlock(candidate: CandidateProfile | undefined): string {
  if (!candidate) return "Candidate: unknown";
  const tenure = getTenureSummary(candidate);
  const comp = classifyCompetitor(candidate.currentCompany);
  const exps = (candidate.experiences || [])
    .slice(0, 4)
    .map((e) => `  - ${e.title} at ${e.company} (${e.duration || e.dates}): ${(e.description || []).slice(0, 2).join(" ")}`)
    .join("\n");
  return `CANDIDATE
Name: ${candidate.name}
Current: ${candidate.currentRole} at ${candidate.currentCompany} (${candidate.location})
Competitor tier of current company: ${comp.tier}
Tenure in current role: ${tenure.currentLabel}${tenure.shortTenureRisk ? " (SHORT TENURE PATTERN: previous role also under 18 months)" : ""}
Headline: ${candidate.headline}
Experience:
${exps}
Skills: ${(candidate.skills || []).slice(0, 12).join(", ")}`;
}

function jdBlock(jd: InsiderJobDescription | null | undefined, family: RoleFamily): string {
  if (!jd) return `TARGET ROLE: not specified (role family: ${ROLE_FAMILY_LABELS[family]})`;
  return `TARGET ROLE: ${jd.title} (${jd.department}, ${jd.location}, ${jd.seniority})
Role family: ${ROLE_FAMILY_LABELS[family]}
Key requirements: ${(jd.requiredQualifications || []).slice(0, 5).join("; ")}`;
}

/* ------------------------------------------------------------------ */
/* Normalisers (guard against partial model output)                    */
/* ------------------------------------------------------------------ */

const str = (v: unknown, fallback = ""): string => (typeof v === "string" && v.trim() ? v.trim() : fallback);
const strArr = (v: unknown): string[] => (Array.isArray(v) ? v.map((x) => str(x)).filter(Boolean) : []);

function normalizePitch(raw: any, fallback: PersonalizedPitch): PersonalizedPitch {
  const comps = Array.isArray(raw?.competitorComparisons)
    ? raw.competitorComparisons
        .map((c: any) => ({ theirPain: str(c?.theirPain), insiderEdge: str(c?.insiderEdge) }))
        .filter((c: any) => c.theirPain && c.insiderEdge)
    : [];
  const metrics = Array.isArray(raw?.roleMetrics)
    ? raw.roleMetrics.map((m: any) => ({ label: str(m?.label), value: str(m?.value) })).filter((m: any) => m.label && m.value)
    : [];
  const objections = Array.isArray(raw?.objections)
    ? raw.objections.map((o: any) => ({ objection: str(o?.objection), response: str(o?.response) })).filter((o: any) => o.objection && o.response)
    : [];
  return {
    elevatorPitch: str(raw?.elevatorPitch, fallback.elevatorPitch),
    tenureAngle: str(raw?.tenureAngle, fallback.tenureAngle),
    competitorComparisons: comps.length ? comps : fallback.competitorComparisons,
    roleMetrics: metrics.length ? metrics : fallback.roleMetrics,
    growthPath: str(raw?.growthPath, fallback.growthPath),
    inMailDraft: {
      subject: str(raw?.inMailDraft?.subject, fallback.inMailDraft.subject),
      body: str(raw?.inMailDraft?.body, fallback.inMailDraft.body),
    },
    objections: objections.length ? objections : fallback.objections,
  };
}

const TARGETS: FollowUpTarget[] = ["depth", "metrics", "trade-off", "ownership", "motivation", "red-flag"];

function normalizeFollowUps(raw: any): LiveFollowUp[] {
  const list = Array.isArray(raw) ? raw : Array.isArray(raw?.followUps) ? raw.followUps : [];
  return list
    .map((f: any) => ({
      prompt: str(f?.prompt),
      intent: str(f?.intent),
      target: (TARGETS.includes(f?.target) ? f.target : "depth") as FollowUpTarget,
      listenFor: str(f?.listenFor) || undefined,
    }))
    .filter((f: LiveFollowUp) => f.prompt)
    .slice(0, 4);
}

function normalizeStar(v: any, fallback: StarComponent): StarComponent {
  const rating = ["strong", "partial", "missing"].includes(v?.rating) ? v.rating : fallback.rating;
  return { rating, comment: str(v?.comment, fallback.comment) };
}

function normalizeEvaluation(raw: any, fallback: AnswerEvaluation): AnswerEvaluation {
  const score = Math.max(1, Math.min(5, Math.round(Number(raw?.score) || fallback.score)));
  return {
    score,
    summary: str(raw?.summary, fallback.summary),
    star: {
      situation: normalizeStar(raw?.star?.situation, fallback.star.situation),
      task: normalizeStar(raw?.star?.task, fallback.star.task),
      action: normalizeStar(raw?.star?.action, fallback.star.action),
      result: normalizeStar(raw?.star?.result, fallback.star.result),
    },
    strengths: strArr(raw?.strengths).length ? strArr(raw?.strengths) : fallback.strengths,
    gaps: strArr(raw?.gaps).length ? strArr(raw?.gaps) : fallback.gaps,
    suggestedFollowUp: str(raw?.suggestedFollowUp, fallback.suggestedFollowUp),
  };
}

const RECOMMENDATIONS: ScorecardRecommendation[] = ["Strong Yes", "Yes", "Lean No", "No"];

/* ------------------------------------------------------------------ */
/* Routes                                                              */
/* ------------------------------------------------------------------ */

export function registerInterviewRoutes(app: Express): void {
  // Personalized pitch
  app.post("/api/interview/pitch", async (req: Request, res: Response) => {
    try {
      const { candidate, jd = null, angle = "growth" } = (req.body || {}) as {
        candidate: CandidateProfile;
        jd?: InsiderJobDescription | null;
        angle?: PitchAngle;
      };
      if (!candidate?.name) return res.status(400).json({ error: "candidate_required" });

      const family = detectRoleFamily(candidate, jd);
      const fallback = getFallbackPitch(candidate, jd, angle);
      const angleGuide: Record<PitchAngle, string> = {
        growth: "company momentum, growth and equity upside",
        product: "why the unified Insider One platform beats what they sell or support today",
        territory: "the concrete scope they would own (patch, book, product area or systems)",
        career: "career progression and the growth path from this role",
      };

      const raw = await generateJson({
        systemInstruction: RECRUITER_PERSONA,
        temperature: 0.6,
        prompt: `${factsBlock()}

${candidateBlock(candidate)}

${jdBlock(jd, family)}

Write a personalized recruiting pitch for this candidate. Angle: ${angle} (${angleGuide[angle]}).
Tailor to the role family (${ROLE_FAMILY_LABELS[family]}); relevant themes: ${ROLE_FOCUS[family]}.
If the current company is a direct or adjacent competitor, contrast it respectfully and factually (no disparaging claims). If the candidate has a short tenure pattern, lead with stability, not upside.

Return JSON:
{
  "elevatorPitch": "30-second pitch to say out loud, 70-100 words, addressing the candidate by first name",
  "tenureAngle": "1-2 sentences on why this is the right moment given their tenure",
  "competitorComparisons": [{"theirPain": "friction at their current company", "insiderEdge": "how Insider One answers it"}] (2-3 items),
  "roleMetrics": [{"label": "short label", "value": "figure from the facts"}] (4 items, relevant to the role family),
  "growthPath": "one sentence progression path",
  "inMailDraft": {"subject": "under 70 chars", "body": "LinkedIn InMail, 90-140 words, signed 'Talent Acquisition, Insider One'"},
  "objections": [{"objection": "likely candidate hesitation", "response": "2-sentence answer using the facts"}] (3 items)
}`,
      });
      res.json({ pitch: normalizePitch(raw, fallback) });
    } catch (error) {
      sendAiError(res, error);
    }
  });

  // Live follow-up probes
  app.post("/api/interview/live-followups", async (req: Request, res: Response) => {
    try {
      const { candidate, jd = null, question = "", answer = "", probeStyle = "dig-deeper" } = (req.body || {}) as {
        candidate?: CandidateProfile;
        jd?: InsiderJobDescription | null;
        question?: string;
        answer?: string;
        probeStyle?: ProbeStyle;
      };
      if (!answer || answer.trim().length < 5) return res.status(400).json({ error: "answer_required" });

      const family = detectRoleFamily(candidate, jd);
      const style = PROBE_STYLES.find((p) => p.id === probeStyle) ?? PROBE_STYLES[0];

      const raw = await generateJson({
        systemInstruction: RECRUITER_PERSONA,
        temperature: 0.6,
        prompt: `${candidateBlock(candidate)}

${jdBlock(jd, family)}

This is a live recruiter screen (not a deep technical interview). The recruiter asked:
"${question || "Tell me about a recent achievement you are proud of."}"
The candidate answered:
"""
${answer}
"""

Probe style: ${style.label} (${style.description}).
Role-family themes to probe: ${ROLE_FOCUS[family]}.
Generate 3 short follow-up questions the recruiter can say right now. Quote or reference the candidate's own words or numbers. Keep them conversational and answerable by a non-specialist recruiter.

Return JSON:
{"followUps": [{"prompt": "question to say out loud", "intent": "what this exposes (under 12 words)", "target": "depth" | "metrics" | "trade-off" | "ownership" | "motivation" | "red-flag", "listenFor": "one signal to listen for"}]}`,
      });
      const followUps = normalizeFollowUps(raw);
      if (!followUps.length) throw new Error("Model returned no follow-ups");
      res.json({ followUps });
    } catch (error) {
      sendAiError(res, error);
    }
  });

  // STAR evaluation of one answer
  app.post("/api/interview/evaluate-answer", async (req: Request, res: Response) => {
    try {
      const { candidate, jd = null, question = "", answer = "" } = (req.body || {}) as {
        candidate?: CandidateProfile;
        jd?: InsiderJobDescription | null;
        question?: string;
        answer?: string;
      };
      if (!answer || answer.trim().length < 5) return res.status(400).json({ error: "answer_required" });

      const family = detectRoleFamily(candidate, jd);
      const fallback = getFallbackEvaluation(answer);

      const raw = await generateJson({
        systemInstruction: RECRUITER_PERSONA,
        temperature: 0.3,
        prompt: `${candidateBlock(candidate)}

${jdBlock(jd, family)}

Evaluate this recruiter-screen answer with the STAR framework. Be calibrated: generic, team-only or number-free answers score 2-3; specific first-person answers with measurable results score 4-5.
Question: "${question || "General question"}"
Answer:
"""
${answer}
"""

Return JSON:
{
  "score": 1-5 integer,
  "summary": "one or two sentences",
  "star": {
    "situation": {"rating": "strong" | "partial" | "missing", "comment": "under 12 words"},
    "task": {"rating": "...", "comment": "..."},
    "action": {"rating": "...", "comment": "..."},
    "result": {"rating": "...", "comment": "..."}
  },
  "strengths": ["up to 3 short bullets"],
  "gaps": ["up to 3 short bullets"],
  "suggestedFollowUp": "one question to close the biggest gap"
}`,
      });
      res.json(normalizeEvaluation(raw, fallback));
    } catch (error) {
      sendAiError(res, error);
    }
  });

  // End-of-interview scorecard
  app.post("/api/interview/scorecard", async (req: Request, res: Response) => {
    try {
      const { candidate, jd = null, questions = [], overallNotes = "" } = (req.body || {}) as {
        candidate: CandidateProfile;
        jd?: InsiderJobDescription | null;
        questions?: LiveQuestionState[];
        overallNotes?: string;
      };
      if (!candidate?.name) return res.status(400).json({ error: "candidate_required" });

      const family = detectRoleFamily(candidate, jd);
      const covered = questions.filter((q) => q.asked || q.rating || q.answer);
      const avg = averageRating(questions);
      const transcript = covered
        .map(
          (q, i) =>
            `${i + 1}. [${q.source}] ${q.text}\n   Rating: ${q.rating ?? "n/a"}/5 | Notes: ${q.notes || "none"}\n   Answer: ${(q.answer || "not captured").slice(0, 800)}`,
        )
        .join("\n");
      const uncoveredMustAsk = questions.filter((q) => q.source === "must-ask" && !q.asked).map((q) => q.text);

      const raw = await generateJson({
        systemInstruction: RECRUITER_PERSONA,
        temperature: 0.3,
        prompt: `${candidateBlock(candidate)}

${jdBlock(jd, family)}

Write the recruiter-screen scorecard for the ATS. Base it only on the evidence below. Average recruiter rating: ${avg ?? "none"}.
Questions covered:
${transcript || "None marked as asked."}
Must-ask questions NOT covered: ${uncoveredMustAsk.length ? uncoveredMustAsk.join(" | ") : "none"}
Recruiter overall notes: ${overallNotes || "none"}

Return JSON:
{
  "recommendation": "Strong Yes" | "Yes" | "Lean No" | "No",
  "summary": "2-3 sentence overall assessment",
  "highlights": ["3-5 evidence-based strengths"],
  "concerns": ["2-5 risks or open questions for the hiring manager"]
}`,
      });

      const recommendation: ScorecardRecommendation = RECOMMENDATIONS.includes(raw?.recommendation)
        ? raw.recommendation
        : recommendationFromScore(avg);
      const highlights = strArr(raw?.highlights).slice(0, 5);
      const concerns = strArr(raw?.concerns).slice(0, 5);
      const result: ScorecardData = {
        recommendation,
        highlights,
        concerns,
        summaryMarkdown: buildScorecardMarkdown({
          candidate,
          jd,
          questions,
          overallNotes,
          recommendation,
          highlights,
          concerns,
          summary: str(raw?.summary),
        }),
      };
      res.json(result);
    } catch (error) {
      sendAiError(res, error);
    }
  });
}
