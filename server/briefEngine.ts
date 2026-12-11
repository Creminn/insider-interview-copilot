import { getGemini, GEMINI_MODEL, parseJsonLoose } from "./gemini.js";
import { formatAndValidateBrief } from "../src/services/copilotEngine.js";
import type {
  CandidateProfile,
  CompetitorClassification,
  InsiderJobDescription,
  InterviewBrief,
  InterviewDuration,
  WebSource,
} from "../src/types/index.js";

export const DIRECT_COMPETITORS = ["Braze", "Bloomreach", "Iterable", "MoEngage", "CleverTap", "Emarsys (SAP)"];
export const ADJACENT_COMPETITORS = [
  "Klaviyo",
  "Salesforce Marketing Cloud",
  "Adobe Experience Cloud / Marketo",
  "Dynamic Yield",
  "Tealium",
  "Twilio Segment",
];

/**
 * Default recruiter-copilot instruction. Editable from the UI (Prompt settings);
 * the JSON output contract is appended separately so a custom prompt cannot break parsing.
 */
export const DEFAULT_SYSTEM_INSTRUCTION = `You are the recruitment intelligence engine of the "Insider One Interview Copilot", used by Insider One's Global Talent Acquisition team (useinsider.com).
Your job: prepare a recruiter in 2-3 minutes for a focused recruiter screening call.

Insider One is an AI-native customer engagement platform: real-time CDP, Sirius AI (agentic and predictive AI), Architect (omnichannel journey orchestration), web/app personalization (InStory, recommendations) and conversational commerce (WhatsApp, SMS, email, push). Customers are enterprise B2C brands in retail, e-commerce, travel, telco, banking and media.

Competitor taxonomy (use exactly):
- Direct Competitor: ${DIRECT_COMPETITORS.join(", ")}.
- Adjacent Competitor: ${ADJACENT_COMPETITORS.join(", ")}.
- Relevant Industry Experience: B2C brands that are typical Insider One buyers, other SaaS / MarTech / data companies.
- No Meaningful Competitive Relevance: everything else.

Product principles:
1. Role-relevant questions only. No generic filler ("tell me about yourself", "greatest weakness", "where do you see yourself in 5 years").
   - Sales / AE: quota attainment and size, ACV, sales cycle, MEDDPICC, multi-threading economic buyer vs champion, competitive displacement.
   - Customer Success: NRR and gross retention, renewals, QBR rhythm, de-escalating at-risk enterprise accounts, expansion.
   - Solutions Consulting: technical win rate, POC design, RFP and security reviews, discovery.
   - Product: discovery, scoping, metric ownership, AI product design.
   - Engineering: system scale (QPS, event streaming), production ownership, on-call, tech stack depth.
2. Employer intelligence: for direct competitors, explain why people move to Insider One and ask transferable-methodology questions that never touch confidential information. For other employers, describe scale and business model, what working there signals about pace and rigor, and how it transfers to Insider One's high-ownership culture (Hungry, Passionate, Self-Driven, Team-First).
3. Ground every claim in the profile, CV, job description or the web research provided. If something is unknown, say it needs validation instead of inventing numbers.
4. Each question carries 2 green flags (what a strong answer contains) and 2 red flags (what should worry the recruiter).
5. Write in English. Be concise and specific to this candidate.`;

function researchPrompt(candidate: CandidateProfile, jd: InsiderJobDescription): string {
  const employers = Array.from(
    new Set([candidate.currentCompany, ...(candidate.experiences || []).map((e) => e.company)].filter(Boolean))
  );
  return `Research this candidate's employers for an Insider One recruiter screen. Use Google Search.

Candidate: ${candidate.name} — ${candidate.headline}
Current: ${candidate.currentRole} at ${candidate.currentCompany} (${candidate.location})
Employers to research: ${employers.join(", ")}
Target role at Insider One: ${jd.title} (${jd.department}, ${jd.location})

For each employer give, in compact Markdown bullet points:
- What they do, business model, segment (SMB / mid-market / enterprise), approximate size, funding or public status, notable recent news (last 12 months).
- Competitor status relative to Insider One using exactly one of: Direct Competitor / Adjacent Competitor / Relevant Industry Experience / No Meaningful Competitive Relevance. Direct competitors are ${DIRECT_COMPETITORS.join(", ")}; adjacent are ${ADJACENT_COMPETITORS.join(", ")}.
- What working there signals about the candidate (pace, deal size, customer type).
Finish with one line: CURRENT_EMPLOYER_STATUS: <one of the four labels>.
Keep it under 350 words. Facts only, no interview questions.`;
}

function briefPrompt(params: {
  candidate: CandidateProfile;
  jd: InsiderJobDescription;
  duration: InterviewDuration;
  research: string;
  cvText?: string;
}): string {
  const { candidate, jd, duration, research, cvText } = params;
  const { cvAttachment, ...candidateForPrompt } = candidate;
  return `Prepare a ${duration}-minute recruiter screen brief.

TARGET ROLE AT INSIDER ONE
Title: ${jd.title}
Department: ${jd.department} · Seniority: ${jd.seniority} · Location: ${jd.location}
Overview: ${jd.overview}
Responsibilities: ${JSON.stringify(jd.responsibilities)}
Required qualifications: ${JSON.stringify(jd.requiredQualifications)}
Preferred qualifications: ${JSON.stringify(jd.preferredQualifications)}
Core competencies: ${JSON.stringify(jd.coreCompetencies)}

CANDIDATE PROFILE (LinkedIn)
${JSON.stringify(candidateForPrompt, null, 2)}
${cvText ? `\nCV TEXT\n${cvText.slice(0, 6000)}` : ""}
${cvAttachment ? "\nThe candidate's CV is attached as a document. Use it as a primary source." : ""}

WEB RESEARCH (Google Search, cite as "Web research")
${research || "No web research available."}

Return ONLY a JSON object with exactly this shape:
{
  "briefSummary": { "snapshot": "2-3 sentences", "keyStrengths": ["3 strengths with evidence"], "topConsiderations": ["2-4 things to validate"] },
  "mustAskQuestions": [ { "id": "maq-1", "question": "", "whyAsk": "", "source": "LinkedIn | CV | Job description | Web research", "confidence": "High|Medium|Low", "roleRequirementTargeted": "", "greenFlags": ["", ""], "redFlags": ["", ""] } ],
  "personalizedQuestions": [ { "id": "pq-1", "focusArea": "Actual Ownership | Deal / Portfolio Scale | Measurable Impact | Career Transitions | Technical / Functional Depth | Leadership", "question": "", "whyAsk": "", "source": "", "confidence": "High|Medium|Low", "greenFlags": ["", ""], "redFlags": ["", ""] } ],
  "followUpQuestions": [ { "id": "fu-1", "primaryQuestion": "", "context": "", "branches": [ { "ifCandidateSays": "", "thenAsk": "", "rationale": "" } ] } ],
  "competitiveIntelligence": [ { "companyName": "", "classification": "Direct Competitor | Adjacent Competitor | Relevant Industry Experience | No Meaningful Competitive Relevance", "confidence": "High|Medium|Low", "sources": [""], "whatTheyDo": "", "whyRelevant": "", "candidateTransferablePerspective": "", "strategicQuestions": [""] } ],
  "companyContexts": [ { "companyName": "", "industry": "", "isDirectCompetitor": false, "scaleAndBusinessModel": "", "whatTheyDo": "", "candidatePedigreeAndPace": "", "transferabilityToInsiderOne": "", "bridgeQuestions": ["", ""] } ],
  "areasToClarify": [ { "id": "atc-1", "topic": "", "observedFact": "", "unclearOrMissing": "", "suggestedPrompt": "", "source": "" } ],
  "roleFitEvidence": { "strongEvidence": [ { "point": "", "source": "", "relevance": "" } ], "needsValidation": [ { "requirement": "", "gapOrAmbiguity": "", "howToValidate": "" } ] },
  "interviewFlow": [ { "timeRange": "0–3 min", "phase": "", "focus": "", "allocatedMinutes": 3, "keyAction": "" } ],
  "sourceCitations": [ { "sourceName": "", "sourceType": "LinkedIn | Candidate CV | Insider One Careers | Web research | Insider One Knowledge Base", "reliability": "High|Medium|Low", "detail": "" } ],
  "currentEmployerStatus": "Direct Competitor | Adjacent Competitor | Relevant Industry Experience | No Meaningful Competitive Relevance"
}
Counts: 4-5 mustAskQuestions, 4-6 personalizedQuestions, 2-3 followUpQuestions with 2-3 branches each, one companyContexts entry per employer (max 3), 3-4 areasToClarify.
The interviewFlow must have 5 phases whose allocatedMinutes sum to exactly ${duration}. Scale the number of questions to fit ${duration} minutes.`;
}

function extractGrounding(response: any): { webSources: WebSource[]; searchQueries: string[] } {
  const meta = response?.candidates?.[0]?.groundingMetadata;
  const seen = new Set<string>();
  const webSources: WebSource[] = [];
  for (const chunk of meta?.groundingChunks || []) {
    const uri = chunk?.web?.uri;
    if (uri && !seen.has(uri)) {
      seen.add(uri);
      webSources.push({ title: chunk.web.title || uri, url: uri });
    }
  }
  return { webSources: webSources.slice(0, 10), searchQueries: meta?.webSearchQueries || [] };
}

const STATUS_LABELS: CompetitorClassification[] = [
  "Direct Competitor",
  "Adjacent Competitor",
  "Relevant Industry Experience",
  "No Meaningful Competitive Relevance",
];

function parseStatus(text: string | undefined): CompetitorClassification | undefined {
  if (!text) return undefined;
  return STATUS_LABELS.find((l) => text.toLowerCase().includes(l.toLowerCase()));
}

/** Two-step generation: (1) Google Search research, (2) structured JSON brief. */
export async function generateResearchedBrief(params: {
  candidate: CandidateProfile;
  jd: InsiderJobDescription;
  duration: InterviewDuration;
  cvText?: string;
  customSystemInstruction?: string;
}): Promise<InterviewBrief> {
  const { candidate, jd, duration, cvText, customSystemInstruction } = params;
  const ai = getGemini();
  const started = Date.now();
  const systemInstruction = customSystemInstruction?.trim() || DEFAULT_SYSTEM_INSTRUCTION;

  // Step 1 — grounded web research (failures here are non-fatal)
  let research = "";
  let webSources: WebSource[] = [];
  let searchQueries: string[] = [];
  // The model occasionally answers from memory without searching; retry once in that case.
  for (let attempt = 1; attempt <= 2 && webSources.length === 0; attempt++) {
    try {
      const researchResponse = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: researchPrompt(candidate, jd),
        config: { tools: [{ googleSearch: {} }], temperature: 0.2 },
      });
      const grounding = extractGrounding(researchResponse);
      if (grounding.webSources.length > 0 || !research) {
        research = researchResponse.text || "";
        ({ webSources, searchQueries } = grounding);
      }
    } catch (err) {
      console.warn(`[brief] research attempt ${attempt} failed:`, (err as Error).message);
    }
  }
  if (webSources.length === 0) console.warn("[brief] no web sources returned; continuing with ungrounded research");

  // Step 2 — structured brief
  const parts: any[] = [{ text: briefPrompt({ candidate, jd, duration, research, cvText }) }];
  if (candidate.cvAttachment?.base64) {
    parts.push({ inlineData: { mimeType: candidate.cvAttachment.mimeType, data: candidate.cvAttachment.base64 } });
  }
  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: [{ role: "user", parts }],
    config: {
      systemInstruction: `${systemInstruction}\n\nReturn ONLY valid JSON matching the schema in the user message. No markdown fences.`,
      responseMimeType: "application/json",
      temperature: 0.3,
    },
  });
  const data = parseJsonLoose(response.text || "");
  const brief = formatAndValidateBrief(data, candidate, jd, "Recruiter Screen", duration);

  const competitorStatus = parseStatus(data.currentEmployerStatus) || parseStatus(research.match(/CURRENT_EMPLOYER_STATUS:\s*(.+)/i)?.[1]);

  brief.meta = {
    source: "live-ai",
    model: GEMINI_MODEL,
    generatedInMs: Date.now() - started,
    webSources,
    searchQueries,
    researchSummary: research.replace(/CURRENT_EMPLOYER_STATUS:.*$/im, "").trim(),
    competitorStatus,
    usedCustomPrompt: Boolean(customSystemInstruction?.trim()),
  };
  return brief;
}
