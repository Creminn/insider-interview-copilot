/**
 * Pre-generates live AI briefs (with web research) for every sample candidate so the
 * demo opens them instantly and never waits on the network.
 *
 *   npm run prepare-demo            # all sample candidates
 *   npm run prepare-demo -- cand-marcus-vance cand-siddharth-patel   # only these
 *
 * Requires GEMINI_API_KEY in app/.env.local. Output: src/data/cachedBriefs.json
 */
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
dotenv.config({ path: [path.join(root, ".env.local"), path.join(root, ".env")], quiet: true });

const { SAMPLE_CANDIDATES } = await import("../src/data/sampleCandidates.js");
const { INSIDER_CAREERS_CATALOG, synthesizeFallbackJd } = await import("../src/data/insiderCareers.js");
const { fetchLiveInsiderJobs, matchJobForCandidateLocationAndRole } = await import("../src/services/liveCareersService.js");
const { generateResearchedBrief } = await import("../server/briefEngine.js");
const { hasGeminiKey, GEMINI_MODEL } = await import("../server/gemini.js");

if (!hasGeminiKey()) {
  console.error("GEMINI_API_KEY is missing. Add it to app/.env.local first.");
  process.exit(1);
}

const outPath = path.join(root, "src", "data", "cachedBriefs.json");
const existing: Record<string, unknown> = fs.existsSync(outPath) ? JSON.parse(fs.readFileSync(outPath, "utf8")) : {};

const only = process.argv.slice(2);
const candidates = SAMPLE_CANDIDATES.filter((c: any) => only.length === 0 || only.includes(c.id));

const { jobs, source } = await fetchLiveInsiderJobs(true);
const pool = jobs?.length ? jobs : INSIDER_CAREERS_CATALOG;
console.log(`Model ${GEMINI_MODEL} · ${pool.length} postings (${source}) · ${candidates.length} candidates\n`);

for (const candidate of candidates) {
  const jd = matchJobForCandidateLocationAndRole(candidate.currentRole, candidate.location, pool)?.matchedJd || synthesizeFallbackJd(candidate.currentRole);
  process.stdout.write(`→ ${candidate.name} (${candidate.currentCompany}) for "${jd.title}" [${jd.location}] … `);
  const started = Date.now();
  try {
    const brief = await generateResearchedBrief({ candidate, jd, duration: 30 });
    existing[candidate.id] = brief;
    fs.writeFileSync(outPath, JSON.stringify(existing, null, 2));
    console.log(`ok in ${((Date.now() - started) / 1000).toFixed(1)}s · ${brief.meta?.webSources?.length || 0} web sources`);
  } catch (err) {
    console.log(`FAILED: ${(err as Error).message}`);
  }
}

console.log(`\nSaved ${Object.keys(existing).length} briefs to ${path.relative(root, outPath)}`);
