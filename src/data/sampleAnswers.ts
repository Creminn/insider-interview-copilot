/**
 * Sample spoken answers for the Meet simulator ("Candidate says…" chips).
 * Each candidate has a mix of concrete, vague/rehearsed and risk-revealing
 * answers so the follow-up prober and evaluator have something to work with.
 */

export type SampleAnswerQuality = 'concrete' | 'vague' | 'risk' | 'mixed';

export interface SampleAnswer {
  id: string;
  /** Short chip label. */
  label: string;
  /** The recruiter question this answer responds to. */
  question: string;
  /** What the candidate says, verbatim. */
  answer: string;
  quality: SampleAnswerQuality;
}

export const SAMPLE_ANSWERS: Record<string, SampleAnswer[]> = {
  'cand-marcus-vance': [
    {
      id: 'mv-1',
      label: 'FY24 quota & President\'s Club',
      question: 'Walk me through your quota and attainment over the last two years at Braze.',
      answer:
        "Sure. My FY24 quota was $1.4M in net new ARR and I closed at 134%, so roughly $1.88M, which got me President's Club. Two deals made up almost half of that: a QSR chain at $410k ACV and a department-store group at $380k. FY23 was tougher, I finished at 96% because a $300k deal slipped into Q1. My average sales cycle on new logos is about four to five months.",
      quality: 'concrete',
    },
    {
      id: 'mv-2',
      label: 'Competitive displacement (vague)',
      question: 'Tell me about a deal where you displaced Salesforce Marketing Cloud.',
      answer:
        "Yeah, we do a lot of those. Basically we come in, we show them how much more agile the platform is, we build a strong champion, and we run a really tight MEDDPICC process. The team did an amazing job on that one, and the customer was super happy with the outcome. It was a big win for the region.",
      quality: 'vague',
    },
    {
      id: 'mv-3',
      label: 'Why look at Insider One?',
      question: 'Why are you open to a conversation with Insider One right now?',
      answer:
        "Honestly, my territory has been carved up twice in eighteen months and most of the Fortune 500 retail logos left in my patch are already on a renewal with someone. I like selling platforms, and customers keep asking us for web personalization and a CDP that we don't have natively, so I end up partnering with other vendors. A unified story is appealing.",
      quality: 'mixed',
    },
    {
      id: 'mv-4',
      label: 'Pipeline generation',
      question: 'How much of your pipeline do you self-source versus get from SDRs or inbound?',
      answer:
        "Around 40% is self-sourced. I run a weekly outbound block, mostly LinkedIn plus events with our partner team at Snowflake. SDRs give me maybe 35%, and the rest is inbound or partner-sourced.",
      quality: 'concrete',
    },
  ],

  'cand-elena-rostova': [
    {
      id: 'er-1',
      label: '118% NRR breakdown',
      question: 'You mention 118% NRR in 2024. How much of that did you drive personally?',
      answer:
        "My book was 12 enterprise accounts, about £4.2M ARR at the start of the year. I personally sourced and qualified the expansion on four of them, mainly adding SMS and WhatsApp for a travel client, which alone was £310k of uplift. The AE closed the paper, but the business case and the EBR that unlocked it were mine. Logo churn was one account out of twelve.",
      quality: 'concrete',
    },
    {
      id: 'er-2',
      label: 'At-risk account (vague)',
      question: 'Tell me about an account that was at risk of churning and how you handled it.',
      answer:
        "We had a customer that wasn't seeing value, so we really leaned in. We did a lot of check-ins, brought in the right people, aligned on goals and turned it around. Now they're one of our happiest customers and they're a reference.",
      quality: 'vague',
    },
    {
      id: 'er-3',
      label: 'Escalation with a CMO',
      question: 'How do you handle an escalation where the CMO is unhappy with the platform?',
      answer:
        "I acknowledge it the same day, then come back within 48 hours with a written recovery plan: root cause, owners, dates. In one case a deliverability issue hit a fintech client during a launch. I ran daily stand-ups with our support and deliverability teams for two weeks and open rates recovered from 11% back to 24%.",
      quality: 'concrete',
    },
  ],

  'cand-david-chen': [
    {
      id: 'dc-1',
      label: 'Technical win rate',
      question: 'You quote an 82% technical win rate. How is that measured?',
      answer:
        "It's technical wins over opportunities where I ran a formal POC or technical evaluation. Last fiscal year that was 23 out of 28. We define a technical win as the customer's architecture board signing off on us, not the commercial close, so about 15 of those 23 became closed-won.",
      quality: 'concrete',
    },
    {
      id: 'dc-2',
      label: 'POC that went wrong',
      question: 'Tell me about a POC you lost and what you learned.',
      answer:
        "We lost a grocery retailer to a competitor because the identity stitching between their loyalty app and web didn't hold up during the POC. In hindsight I let the success criteria stay vague. Since then I always write success criteria with the customer before we start, and I won't start a POC without them.",
      quality: 'mixed',
    },
    {
      id: 'dc-3',
      label: 'Working with AEs (rehearsed)',
      question: 'How do you split responsibilities with the AE on a big deal?',
      answer:
        "I think it's all about partnership. The AE and I are really one team, we're aligned on strategy, we communicate constantly and we both own the outcome. I bring the technical credibility and they bring the commercial side.",
      quality: 'vague',
    },
  ],

  'cand-sarah-jenkins': [
    {
      id: 'sj-1',
      label: 'AI draft assistant launch',
      question: 'Walk me through the generative AI assistant you launched at Klaviyo.',
      answer:
        "Discovery came from 50+ merchant interviews where the biggest blocker was a blank page when creating campaigns. I wrote the PRD, ran a closed beta with 200 merchants, and we shipped in about five months. Weekly campaign creation velocity went up 34% in the beta cohort versus control, and adoption hit 41% of active accounts within the first quarter.",
      quality: 'concrete',
    },
    {
      id: 'sj-2',
      label: 'Saying no to stakeholders',
      question: 'Tell me about a time you pushed back on a senior stakeholder.',
      answer:
        "I always try to be data-driven and customer-first. When there's disagreement, I bring the data, align on the north star, and usually we get to the right answer together. It's about building trust over time.",
      quality: 'vague',
    },
    {
      id: 'sj-3',
      label: 'Why enterprise now?',
      question: 'Most of your experience is with SMB merchants. Why move toward enterprise?',
      answer:
        "Fair question. Enterprise customers have messier data and multi-brand setups, which is exactly the problem space I want. I'd be honest that I haven't run enterprise discovery with a CDO yet, so I'd need to ramp there.",
      quality: 'mixed',
    },
  ],

  'cand-deniz-yilmaz': [
    {
      id: 'dy-1',
      label: 'Event platform at peak',
      question: 'What was your role on the event-streaming platform during peak campaigns?',
      answer:
        "I owned the notification-trigger consumers. During the November campaign we peaked around 250k events per second. I redesigned the consumer group partitioning and added back-pressure, which kept p99 under 30ms, and I was on call for the whole campaign week. The Redis caching layer I designed cut database load by about 45%.",
      quality: 'concrete',
    },
    {
      id: 'dy-2',
      label: 'Incident story (vague)',
      question: 'Tell me about a production incident you were involved in.',
      answer:
        "We had an outage once that affected a lot of users. The team jumped on it quickly, we found the issue, rolled out a fix and then did a post-mortem. We learned a lot and improved our monitoring afterwards.",
      quality: 'vague',
    },
    {
      id: 'dy-3',
      label: 'Why Insider One?',
      question: 'Why are you interested in Insider One over staying at Trendyol?',
      answer:
        "Trendyol is great, but I mostly work on one domain. Insider processes events for thousands of brands, so the multi-tenant scale problems are more interesting to me. I'd also like more product ownership; at the moment priorities are mostly set for us.",
      quality: 'mixed',
    },
  ],

  'cand-alexandre-moreau': [
    {
      id: 'am-1',
      label: '€1.65M ARR, 126% quota',
      question: 'Talk me through your FY24 numbers at Datadog.',
      answer:
        "My quota was €1.3M new ARR and I closed €1.65M, so 126%. Three multi-year deals over €300k each: two banks and one retail group. Average sales cycle on those was about seven months because of banking security reviews. I sourced two of the three myself through AWS co-sell.",
      quality: 'concrete',
    },
    {
      id: 'am-2',
      label: 'Selling to marketing (gap)',
      question: 'You have sold to infrastructure buyers. How would you approach a CMO?',
      answer:
        "Selling is selling, I think. Whether it's a CTO or a CMO, you find the pain, you build the business case and you multi-thread. I'm confident I can adapt quickly to any persona.",
      quality: 'vague',
    },
    {
      id: 'am-3',
      label: 'Motivation to move',
      question: 'What would make you leave Datadog after three years?',
      answer:
        "The observability market in France is getting saturated; most CAC 40 accounts already have a tool. I want a category where I'm creating the budget, not displacing. MarTech in Southern Europe feels earlier, and I like that Insider has a strong local presence.",
      quality: 'mixed',
    },
  ],

  'cand-siddharth-patel': [
    {
      id: 'sp-1',
      label: 'Two short tenures',
      question: 'You spent 14 months at CleverTap and 11 months at MoEngage so far. What prompted both moves?',
      answer:
        "At CleverTap, regional leadership was restructured and our quotas went up by about 80% mid-year without SDR support, so I left. MoEngage hired me for tier-1 enterprise accounts, but after a leadership change six months in my patch was moved to mid-market. I'm looking for somewhere I can commit for three to five years with a stable enterprise territory.",
      quality: 'risk',
    },
    {
      id: 'sp-2',
      label: 'Current attainment',
      question: 'Where are you tracking against your current quota?',
      answer:
        "My annual quota is $850k and I'm at about 82% with a quarter to go. I've closed four enterprise accounts, average ACV around $65k. I'm confident I'll get close to 100% if one fintech deal lands this month.",
      quality: 'concrete',
    },
    {
      id: 'sp-3',
      label: 'Biggest deal (vague)',
      question: 'Tell me about the biggest deal you have closed and your role in it.',
      answer:
        "We closed a big fintech account last year. There was a lot of competition but we positioned the platform really well and the champion loved us. It was a great team effort with pre-sales and leadership involved.",
      quality: 'vague',
    },
    {
      id: 'sp-4',
      label: 'What keeps you longer?',
      question: 'What would need to be true for you to stay at Insider One for three or more years?',
      answer:
        "A defined territory that doesn't change every six months, a manager I can learn from, and a product that wins on its own. Honestly, I just want stability right now.",
      quality: 'risk',
    },
  ],
};

/** Generic answers used for candidates without a curated set (e.g. uploaded CVs). */
export const GENERIC_SAMPLE_ANSWERS: SampleAnswer[] = [
  {
    id: 'gen-1',
    label: 'Biggest achievement',
    question: 'What is the achievement you are most proud of in your current role?',
    answer:
      "I led a project that grew our key account revenue by 28% in one year. I built the plan, ran the weekly reviews with three teams, and personally handled the two executive sponsors.",
    quality: 'concrete',
  },
  {
    id: 'gen-2',
    label: 'Teamwork (vague)',
    question: 'Tell me about a challenge you faced with your team.',
    answer:
      "We had a tough quarter but the team really pulled together. We communicated a lot, stayed aligned on goals, and in the end we delivered a great result for the business.",
    quality: 'vague',
  },
  {
    id: 'gen-3',
    label: 'Why Insider One?',
    question: 'Why are you interested in Insider One?',
    answer:
      "I've followed Insider for a while. I like that it's growing fast and is AI-first, and I want a role with more ownership than I have today.",
    quality: 'mixed',
  },
];

export function getSampleAnswers(candidateId: string): SampleAnswer[] {
  return SAMPLE_ANSWERS[candidateId] ?? GENERIC_SAMPLE_ANSWERS;
}
