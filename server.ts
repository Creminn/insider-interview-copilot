import dotenv from "dotenv";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { INSIDER_CAREERS_CATALOG, synthesizeFallbackJd } from "./src/data/insiderCareers.js";
import { INSIDER_ONE_KNOWLEDGE } from "./src/data/insiderKnowledge.js";
import { fetchLiveInsiderJobs, searchJobsCatalog, matchJobForCandidateLocationAndRole } from "./src/services/liveCareersService.js";
import type { InsiderJobDescription } from "./src/types/index.js";
import { GEMINI_MODEL, hasGeminiKey, sendAiError } from "./server/gemini.js";
import { DEFAULT_SYSTEM_INSTRUCTION, generateResearchedBrief } from "./server/briefEngine.js";
import { parseCandidateProfile } from "./server/profileParser.js";
import { registerInterviewRoutes } from "./server/interviewRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: [path.join(__dirname, ".env.local"), path.join(__dirname, ".env")], quiet: true });

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: "50mb" }));

// ---------------------------------------------------------------------------
// Jobs: live Lever feed with an on-disk snapshot so the demo works offline
// ---------------------------------------------------------------------------
const SNAPSHOT_PATH = path.join(__dirname, "data", "lever-snapshot.json");

async function getJobs(forceRefresh = false) {
  const result = await fetchLiveInsiderJobs(forceRefresh);
  if (result.source === "lever-live") {
    try {
      fs.mkdirSync(path.dirname(SNAPSHOT_PATH), { recursive: true });
      fs.writeFileSync(SNAPSHOT_PATH, JSON.stringify({ savedAt: new Date().toISOString(), jobs: result.jobs }));
    } catch (err) {
      console.warn("Could not write Lever snapshot:", (err as Error).message);
    }
    return result;
  }
  try {
    const snapshot = JSON.parse(fs.readFileSync(SNAPSHOT_PATH, "utf8"));
    if (Array.isArray(snapshot.jobs) && snapshot.jobs.length > 0) {
      return {
        jobs: snapshot.jobs as InsiderJobDescription[],
        isLive: false,
        totalCount: snapshot.jobs.length,
        lastUpdated: `Snapshot ${new Date(snapshot.savedAt).toLocaleString()}`,
        source: "lever-snapshot" as const,
      };
    }
  } catch {
    // no snapshot yet
  }
  return result;
}

// ---------------------------------------------------------------------------
// API
// ---------------------------------------------------------------------------
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    app: "Insider One Interview Copilot",
    geminiEnabled: hasGeminiKey(),
    model: GEMINI_MODEL,
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/knowledge", (_req, res) => {
  res.json(INSIDER_ONE_KNOWLEDGE);
});

app.get("/api/default-prompt", (_req, res) => {
  res.json({ systemInstruction: DEFAULT_SYSTEM_INSTRUCTION });
});

app.get("/api/careers/live-jobs", async (req, res) => {
  try {
    res.json(await getJobs(req.query.refresh === "true"));
  } catch (error: any) {
    res.status(500).json({ error: "Failed to fetch live jobs", message: error?.message });
  }
});

app.post("/api/careers/sync", async (_req, res) => {
  try {
    res.json(await getJobs(true));
  } catch (error: any) {
    res.status(500).json({ error: "Failed to sync live jobs", message: error?.message });
  }
});

app.post("/api/roles/search", async (req, res) => {
  const { query } = req.body;
  const { jobs } = await getJobs(false);
  const pool = jobs && jobs.length > 0 ? jobs : INSIDER_CAREERS_CATALOG;
  if (!query || typeof query !== "string") {
    return res.json({ matches: pool, fallback: null });
  }
  const matches = searchJobsCatalog(query, pool);
  res.json({ query, matches, fallback: matches.length === 0 ? synthesizeFallbackJd(query) : null });
});

/**
 * Live brief generation (Google Search research + structured brief).
 * Without an API key this returns 503 and the client falls back to cached / offline briefs.
 */
app.post("/api/analyze-candidate", async (req, res) => {
  try {
    const { candidate, jobDescription, selectedJdId, targetRole, interviewDuration, cvText, customSystemInstruction } = req.body;
    if (!candidate || !candidate.name) {
      return res.status(400).json({ error: "Missing candidate profile data." });
    }

    let jd: InsiderJobDescription | null = jobDescription || null;
    if (!jd) {
      const { jobs } = await getJobs(false);
      const all = [...(jobs || []), ...INSIDER_CAREERS_CATALOG];
      jd = (selectedJdId && all.find((j) => j.id === selectedJdId)) || null;
      if (!jd && targetRole) {
        jd = matchJobForCandidateLocationAndRole(targetRole, candidate.location || "", all)?.matchedJd || null;
      }
    }
    if (!jd) jd = synthesizeFallbackJd(targetRole || candidate.currentRole || "Enterprise Account Executive");

    const brief = await generateResearchedBrief({
      candidate,
      jd,
      duration: [15, 30, 45, 60].includes(interviewDuration) ? interviewDuration : 30,
      cvText,
      customSystemInstruction,
    });
    res.json(brief);
  } catch (error) {
    sendAiError(res, error);
  }
});

app.post("/api/parse-profile", async (req, res) => {
  try {
    const { rawText, file } = req.body || {};
    if (!rawText?.trim() && !file?.base64) {
      return res.status(400).json({ error: "Provide profile text or a file." });
    }
    res.json(await parseCandidateProfile({ rawText, file }));
  } catch (error) {
    sendAiError(res, error);
  }
});

registerInterviewRoutes(app);

// ---------------------------------------------------------------------------
// Frontend
// ---------------------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: "spa" });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => res.sendFile(path.resolve(distPath, "index.html")));
  }

  app.listen(PORT, () => {
    console.log(`[Insider One Copilot] http://localhost:${PORT}  (Gemini: ${hasGeminiKey() ? GEMINI_MODEL : "no API key — cached/offline mode"})`);
  });
}

startServer();
