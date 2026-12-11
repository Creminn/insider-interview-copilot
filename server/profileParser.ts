import { getGemini, GEMINI_MODEL, parseJsonLoose } from "./gemini.js";
import type { CandidateProfile } from "../src/types/index.js";

const PARSER_INSTRUCTION = `You turn a candidate's LinkedIn profile text, LinkedIn "Save to PDF" export or CV into structured JSON for a recruiting tool.
Extract only what is present. Never invent employers, dates or metrics. Keep bullet descriptions close to the source wording, max 4 per role.
Return ONLY JSON.`;

const SHAPE = `{
  "name": "",
  "headline": "",
  "currentRole": "",
  "currentCompany": "",
  "location": "",
  "linkedinUrl": "",
  "about": "",
  "experiences": [ { "company": "", "title": "", "dates": "e.g. Jan 2023 - Present (1 yr 11 mos)", "duration": "", "location": "", "description": [""], "skills": [""] } ],
  "education": [ { "school": "", "degree": "", "fieldOfStudy": "", "dates": "" } ],
  "skills": [""],
  "certifications": [""]
}`;

export async function parseCandidateProfile(input: {
  rawText?: string;
  file?: { name: string; mimeType: string; base64: string };
}): Promise<CandidateProfile> {
  const ai = getGemini();
  const parts: any[] = [
    {
      text: `Parse this candidate into exactly this JSON shape (most recent role first):\n${SHAPE}\n\n${
        input.rawText ? `PROFILE TEXT:\n${input.rawText.slice(0, 20000)}` : "The profile/CV is attached."
      }`,
    },
  ];
  if (input.file?.base64) {
    parts.push({ inlineData: { mimeType: input.file.mimeType, data: input.file.base64 } });
  }

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: [{ role: "user", parts }],
    config: { systemInstruction: PARSER_INSTRUCTION, responseMimeType: "application/json", temperature: 0.1 },
  });
  const d = parseJsonLoose<any>(response.text || "");

  const id = `cand-custom-${Date.now()}`;
  const experiences = Array.isArray(d.experiences) ? d.experiences : [];
  return {
    id,
    name: d.name || "Unnamed Candidate",
    headline: d.headline || [d.currentRole, d.currentCompany].filter(Boolean).join(" at "),
    currentRole: d.currentRole || experiences[0]?.title || "",
    currentCompany: d.currentCompany || experiences[0]?.company || "",
    location: d.location || experiences[0]?.location || "",
    linkedinUrl: d.linkedinUrl || "",
    about: d.about || "",
    experiences: experiences.map((e: any, i: number) => ({
      id: `${id}-exp-${i}`,
      company: e.company || "",
      title: e.title || "",
      dates: e.dates || "",
      duration: e.duration || "",
      location: e.location || "",
      description: Array.isArray(e.description) ? e.description : e.description ? [String(e.description)] : [],
      skills: Array.isArray(e.skills) ? e.skills : [],
    })),
    education: Array.isArray(d.education) ? d.education : [],
    skills: Array.isArray(d.skills) ? d.skills : [],
    certifications: Array.isArray(d.certifications) ? d.certifications : [],
    isCustom: true,
  };
}
