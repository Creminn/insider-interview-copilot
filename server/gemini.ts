import { GoogleGenAI } from "@google/genai";

/** Model used by every AI route. Override with GEMINI_MODEL in .env.local. */
export const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

let client: GoogleGenAI | null = null;

export function hasGeminiKey(): boolean {
  return Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY");
}

export function getGemini(): GoogleGenAI {
  if (!hasGeminiKey()) {
    throw new MissingApiKeyError();
  }
  if (!client) {
    client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
  }
  return client;
}

export class MissingApiKeyError extends Error {
  constructor() {
    super("GEMINI_API_KEY is not set. Add it to app/.env.local to enable live AI generation.");
    this.name = "MissingApiKeyError";
  }
}

/** Strips ```json fences and parses. Throws if the text is not valid JSON. */
export function parseJsonLoose<T = any>(text: string): T {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    // Fall back to the outermost JSON object/array in the text
    const start = cleaned.search(/[\[{]/);
    const end = Math.max(cleaned.lastIndexOf("}"), cleaned.lastIndexOf("]"));
    if (start >= 0 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error("Model did not return valid JSON.");
  }
}

/** One JSON-mode call: returns the parsed object. */
export async function generateJson<T = any>(opts: {
  systemInstruction: string;
  prompt: string | any[];
  temperature?: number;
}): Promise<T> {
  const ai = getGemini();
  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: opts.prompt,
    config: {
      systemInstruction: opts.systemInstruction,
      responseMimeType: "application/json",
      temperature: opts.temperature ?? 0.4,
    },
  });
  return parseJsonLoose<T>(response.text || "");
}

/** Express helper: maps errors to a consistent JSON response. */
export function sendAiError(res: any, error: any) {
  if (error instanceof MissingApiKeyError) {
    return res.status(503).json({ error: "missing_api_key", message: error.message });
  }
  console.error("[AI route error]", error);
  return res.status(500).json({ error: "ai_error", message: error?.message || "Unknown AI error" });
}
