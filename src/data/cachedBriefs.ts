import type { InterviewBrief } from '../types';
import cached from './cachedBriefs.json';

/**
 * Briefs generated ahead of the demo with live AI + web research (see scripts/prepare-demo-briefs.ts),
 * keyed by candidate id. They open instantly; "Regenerate live" produces a fresh one.
 */
export const CACHED_BRIEFS = cached as unknown as Record<string, InterviewBrief>;
