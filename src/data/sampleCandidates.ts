import { CandidateProfile } from '../types';

export const SAMPLE_CANDIDATES: CandidateProfile[] = [
  {
    id: "cand-marcus-vance",
    name: "Marcus Vance",
    headline: "Senior Enterprise Account Executive at Braze | Ex-Salesforce Marketing Cloud | Enterprise SaaS & MarTech",
    currentRole: "Senior Enterprise Account Executive",
    currentCompany: "Braze",
    location: "New York, NY",
    linkedinUrl: "https://www.linkedin.com/in/marcus-vance-enterprise-sales",
    about: "Enterprise sales professional with 8+ years selling complex customer engagement, marketing automation, and digital experience software to Fortune 500 brands in retail, consumer goods, and hospitality. Proven track record navigating multi-threaded enterprise procurement, C-level discovery (CMO/CDO/CTO), and displacing legacy marketing cloud monoliths. Passionate about customer-centric value selling, MEDDPICC execution, and building long-term executive partnerships.",
    experiences: [
      {
        id: "exp-1",
        company: "Braze",
        title: "Senior Enterprise Account Executive",
        dates: "Mar 2022 - Present (3 yrs 7 mos)",
        duration: "3 yrs 7 mos",
        location: "New York, NY",
        description: [
          "Responsible for net new logo acquisition and strategic expansion across Fortune 500 retail, QSR, and media brands in US East territory.",
          "Achieved President's Club in FY24 with 134% annual quota attainment; closed several 6-figure enterprise deals.",
          "Led complex competitive displacement cycles against Salesforce Marketing Cloud and Adobe Experience Platform.",
          "Partnered closely with Solutions Architects and Partner Alliances (Snowflake, AWS) to deliver custom multi-channel messaging proof-of-concepts."
        ],
        skills: ["Enterprise Software Sales", "Customer Engagement Platforms", "MEDDPICC", "Competitive Displacement", "Executive C-Level Selling"]
      },
      {
        id: "exp-2",
        company: "Salesforce Marketing Cloud",
        title: "Enterprise Account Executive",
        dates: "Jan 2019 - Feb 2022 (3 yrs 2 mos)",
        duration: "3 yrs 2 mos",
        location: "New York, NY",
        description: [
          "Owned quota-carrying responsibility for Salesforce Marketing Cloud (ExactTarget, Journey Builder, MobileStudio) in enterprise retail accounts.",
          "Consistently delivered 105%-112% annual target; negotiated master services agreements with enterprise procurement and legal teams.",
          "Collaborated with global systems integrators (Accenture, Deloitte) to deliver large-scale digital transformation initiatives."
        ],
        skills: ["Salesforce Marketing Cloud", "Enterprise Contract Negotiation", "Journey Builder", "System Integrators Alliances"]
      },
      {
        id: "exp-3",
        company: "OmniReach Media (YC W17)",
        title: "Senior Account Executive",
        dates: "May 2018 - Jan 2019 (9 mos)",
        duration: "9 mos",
        location: "Boston, MA",
        description: [
          "Closed initial direct marketing software pilots for mid-market e-commerce merchants.",
          "Transitioned to enterprise focus after company acquisition."
        ],
        skills: ["B2B SaaS Sales", "Outbound Prospecting", "SaaS Pipeline Generation"]
      }
    ],
    education: [
      {
        school: "Boston College - Carroll School of Management",
        degree: "Bachelor of Science in Marketing & Information Systems",
        dates: "2014 - 2018"
      }
    ],
    skills: [
      "Enterprise SaaS Sales", "Customer Engagement", "MarTech", "MEDDPICC", 
      "Contract Negotiation", "Customer Data Platforms", "Competitive Displacement", 
      "Omnichannel Strategy", "Salesforce Ecosystem", "Braze Platform"
    ],
    certifications: [
      "MEDDPICC Master Certified - Force Management",
      "Salesforce Certified Marketing Cloud Specialist"
    ]
  },
  {
    id: "cand-elena-rostova",
    name: "Elena Rostova",
    headline: "Lead Enterprise Customer Success Manager at Iterable | Ex-Zendesk | Driving NRR & Retention in MarTech",
    currentRole: "Lead Customer Success Manager",
    currentCompany: "Iterable",
    location: "London, Greater London, United Kingdom",
    linkedinUrl: "https://www.linkedin.com/in/elena-rostova-customer-success",
    about: "Customer Success leader with 7+ years guiding global enterprise organizations through digital transformation, cross-channel lifecycle strategy, and software adoption. Champion of measurable customer business outcomes, data-backed value realization, and cross-functional advocacy. Known for high renewal predictability, turn-around of at-risk accounts, and driving account expansion across complex multi-brand conglomerates.",
    experiences: [
      {
        id: "exp-csm-1",
        company: "Iterable",
        title: "Lead Customer Success Manager",
        dates: "Nov 2022 - Present (3 yrs 10 mos)",
        duration: "3 yrs 10 mos",
        location: "London, UK",
        description: [
          "Own strategic relationships for top EMEA enterprise accounts across e-commerce, travel, and fintech sectors.",
          "Delivered 118% Net Revenue Retention (NRR) in 2024 and maintained <3% logo churn rate across managed book.",
          "Facilitate bi-annual Executive Business Reviews (EBRs) with CMOs and Heads of CRM, presenting incremental channel conversion gains and ROI metrics.",
          "Advise customer lifecycle teams on AI-driven journey design, send-time optimization, and SMS/mobile push best practices."
        ],
        skills: ["Net Revenue Retention (NRR)", "Customer Journey Strategy", "Executive Business Reviews", "Omnichannel Lifecycle", "Churn Prevention"]
      },
      {
        id: "exp-csm-2",
        company: "Zendesk",
        title: "Senior Enterprise Customer Success Manager",
        dates: "Jun 2019 - Oct 2022 (3 yrs 5 mos)",
        duration: "3 yrs 5 mos",
        location: "London, UK",
        description: [
          "Managed a portfolio of 15 enterprise SaaS accounts totaling $3.8M ARR.",
          "Collaborated with Enterprise Account Executives to identify upsell opportunities into Zendesk Sunshine and AI self-service products.",
          "Constructed standardized customer onboarding playbooks reducing time-to-first-value by 22%."
        ],
        skills: ["Enterprise Customer Success", "Onboarding Workflows", "Product Adoption Metrics", "Risk Escalations"]
      },
      {
        id: "exp-csm-3",
        company: "CloudDesk Technologies",
        title: "Customer Success Specialist",
        dates: "Sep 2017 - May 2019 (1 yr 9 mos)",
        duration: "1 yr 9 mos",
        location: "Manchester, UK",
        description: [
          "Handled tier-2 onboarding, product training webinars, and customer health monitoring."
        ],
        skills: ["Account Management", "Customer Retention", "SaaS Training"]
      }
    ],
    education: [
      {
        school: "University of Warwick",
        degree: "BSc Management (Honours)",
        dates: "2014 - 2017"
      }
    ],
    skills: [
      "Customer Success Management", "Net Revenue Retention", "Customer Lifecycle Strategy", 
      "Cross-Channel Marketing", "Executive Stakeholder Engagement", "Churn Mitigation", 
      "QBR / EBR Leadership", "SaaS Metrics (LTV/CAC/NRR)", "Iterable Platform"
    ],
    certifications: [
      "Gainsight Certified Customer Success Manager (Level 3)",
      "Pragmatic Institute - Foundations & Focus"
    ]
  },
  {
    id: "cand-david-chen",
    name: "David Chen",
    headline: "Lead Solutions Consultant at Bloomreach | Omnichannel Commerce, CDP & Search Architecture | Ex-Tealium",
    currentRole: "Lead Solutions Consultant",
    currentCompany: "Bloomreach",
    location: "London, UK (Hybrid)",
    linkedinUrl: "https://www.linkedin.com/in/david-chen-solutions-architect",
    about: "Principal Pre-Sales Engineer and Solution Architect specializing in modern composable commerce, Customer Data Platforms (CDP), and AI-driven personalization. Over 8 years bridging the gap between deep technical infrastructure (APIs, SDKs, data layers, identity graphs) and executive business value for global enterprise brands.",
    experiences: [
      {
        id: "exp-se-1",
        company: "Bloomreach",
        title: "Lead Solutions Consultant",
        dates: "May 2022 - Present (3 yrs 4 mos)",
        duration: "3 yrs 4 mos",
        location: "London, UK",
        description: [
          "Lead technical pre-sales and architectural discovery for Bloomreach Engagement (formerly Exponea CDP) and Bloomreach Discovery (AI search) across EMEA enterprise tier.",
          "Partner with Enterprise AEs on $250k+ ACV opportunities, achieving an 82% technical win rate.",
          "Design real-time event streaming and customer profile architectures integrating client data warehouses (BigQuery, Snowflake) and e-commerce platforms (Shopify Plus, SAP Commerce).",
          "Author technical RFP responses, security questionnaires, and architectural diagrams for client Enterprise Architecture boards."
        ],
        skills: ["Solutions Architecture", "Customer Data Platforms (CDP)", "E-Commerce Personalization", "Technical Win Rate", "RFP & Security Reviews"]
      },
      {
        id: "exp-se-2",
        company: "Tealium",
        title: "Senior Solutions Engineer",
        dates: "Aug 2018 - Apr 2022 (3 yrs 9 mos)",
        duration: "3 yrs 9 mos",
        location: "London, UK",
        description: [
          "Delivered hands-on POCs demonstrating Tealium AudienceStream CDP, EventStream, and iQ Tag Management.",
          "Conducted customer data governance and consent management workshops for GDPR/ePrivacy compliance.",
          "Built custom JavaScript connector integrations and webhook listeners for client CRM systems."
        ],
        skills: ["Tealium AudienceStream", "JavaScript SDKs", "Webhooks & REST APIs", "Tag Management", "Consent Management"]
      }
    ],
    education: [
      {
        school: "Imperial College London",
        degree: "BEng Computing (Software Engineering)",
        dates: "2014 - 2018"
      }
    ],
    skills: [
      "Solutions Engineering", "Customer Data Platforms (CDP)", "REST APIs & Webhooks", 
      "Identity Resolution", "Data Architecture", "JavaScript", "Python", 
      "Snowflake & BigQuery", "AI Search & Personalization", "Pre-Sales Discovery"
    ],
    certifications: [
      "AWS Certified Solutions Architect - Associate",
      "Tealium Certified Integration Engineer"
    ]
  },
  {
    id: "cand-sarah-jenkins",
    name: "Sarah Jenkins",
    headline: "Senior Product Manager at Klaviyo | AI Journey Orchestration & Workflow Automation | Ex-HubSpot",
    currentRole: "Senior Product Manager",
    currentCompany: "Klaviyo",
    location: "Boston, MA",
    linkedinUrl: "https://www.linkedin.com/in/sarah-jenkins-product-ai",
    about: "Product leader with 6+ years designing intelligent workflow automation, generative AI tools, and omnichannel messaging experiences. Experienced in taking products from 0 to 1 and scaling to millions of daily marketing actions. Obsessed with reducing time-to-first-value, intuitive human-in-the-loop AI interaction design, and high-velocity experimentation.",
    experiences: [
      {
        id: "exp-pm-1",
        company: "Klaviyo",
        title: "Senior Product Manager - Automation & AI Journeys",
        dates: "Feb 2023 - Present (2 yrs 7 mos)",
        duration: "2 yrs 7 mos",
        location: "Boston, MA",
        description: [
          "Lead a cross-functional squad of 11 engineers, data scientists, and product designers responsible for Klaviyo's flow builder and AI-assisted journey suggestions.",
          "Launched generative AI email and SMS campaign draft assistant, increasing weekly campaign creation velocity by 34%.",
          "Conducted 50+ discovery interviews with high-growth e-commerce merchants to identify pain points in customer segment creation and predictive churn models.",
          "Defined and tracked north star adoption metrics, telemetry instrumentation, and feature cohort retention."
        ],
        skills: ["Product Strategy", "Generative AI Products", "Workflow Automation", "User Research & Discovery", "A/B Testing & Telemetry"]
      },
      {
        id: "exp-pm-2",
        company: "HubSpot",
        title: "Product Manager - Workflows & Integrations",
        dates: "Jul 2019 - Jan 2023 (3 yrs 7 mos)",
        duration: "3 yrs 7 mos",
        location: "Cambridge, MA",
        description: [
          "Owned core triggers and webhooks within HubSpot Marketing Hub Workflows engine.",
          "Improved workflow error recovery UX, resulting in a 19% reduction in customer support tickets.",
          "Partnered with ecosystem team to launch 40+ app marketplace workflow actions with partners like Slack and Stripe."
        ],
        skills: ["Workflow Engines", "API Integrations", "Customer Feedback Loops", "Agile Scrum Ownership"]
      }
    ],
    education: [
      {
        school: "Tufts University",
        degree: "BS in Computer Science & Economics",
        dates: "2015 - 2019"
      }
    ],
    skills: [
      "Product Management", "AI & LLM Workflows", "Marketing Automation", "User Experience (UX)", 
      "Quantitative Analytics", "Event-Driven Architecture", "SaaS Metrics", "Agile Product Development"
    ]
  },
  {
    id: "cand-deniz-yilmaz",
    name: "Deniz Yılmaz",
    headline: "Senior Software Engineer at Trendyol Tech | Distributed Systems, Event Ingestion & High QPS Services | Ex-Getir",
    currentRole: "Senior Software Engineer",
    currentCompany: "Trendyol",
    location: "Istanbul, Turkey",
    linkedinUrl: "https://www.linkedin.com/in/deniz-yilmaz-distributed-systems",
    about: "Backend and distributed systems engineer with 6+ years designing high-throughput, low-latency microservices for leading European and regional e-commerce scaleups. Specialized in real-time event streaming (Kafka/Flink), concurrent Golang architectures, and resilient datastores under extreme flash-sale traffic loads. Passionate about clean code architecture, horizontal scaling, and developer productivity.",
    experiences: [
      {
        id: "exp-dy-1",
        company: "Trendyol Group",
        title: "Senior Software Engineer",
        dates: "Jan 2022 - Present (3 yrs 9 mos)",
        duration: "3 yrs 9 mos",
        location: "Istanbul, Turkey",
        description: [
          "Core contributor to the real-time event-streaming platform handling 250,000+ events per second during peak campaign periods.",
          "Architected Golang and Kafka microservices for order lifecycle notification triggers, maintaining sub-30ms p99 latency.",
          "Designed multi-tier caching layer using Redis Cluster and memory-optimized data structures, reducing relational DB load by 45%.",
          "Collaborated in on-call rotations, incident post-mortems, and implemented OpenTelemetry observability tracing across 20+ microservices."
        ],
        skills: ["Golang", "Apache Kafka", "Distributed Systems", "Redis Cluster", "High-Throughput Architecture", "Docker & Kubernetes"]
      },
      {
        id: "exp-dy-2",
        company: "Getir",
        title: "Software Engineer",
        dates: "Oct 2019 - Dec 2021 (2 yrs 3 mos)",
        duration: "2 yrs 3 mos",
        location: "Istanbul, Turkey",
        description: [
          "Developed geo-spatial routing and delivery batching services supporting rapid international expansion into UK and Europe.",
          "Refactored legacy Node.js monolith services into independently deployable Go microservices.",
          "Authored automated CI/CD pipelines in GitLab CI and managed Kubernetes workloads."
        ],
        skills: ["Go", "Node.js", "PostgreSQL", "Docker", "Kubernetes", "Microservices"]
      }
    ],
    education: [
      {
        school: "Istanbul Technical University (İTÜ)",
        degree: "BSc Computer Engineering",
        dates: "2015 - 2019"
      }
    ],
    skills: [
      "Golang", "Apache Kafka", "Distributed Systems", "Event-Driven Architecture",
      "Redis", "PostgreSQL", "Kubernetes", "gRPC & REST", "System Scalability", "CI/CD"
    ],
    certifications: [
      "Certified Kubernetes Application Developer (CKAD) - CNCF",
      "Confluent Certified Developer for Apache Kafka"
    ]
  },
  {
    id: "cand-alexandre-moreau",
    name: "Alexandre Moreau",
    headline: "Senior Enterprise Account Executive at Datadog | Cloud Observability & Security SaaS | Ex-Cisco AppDynamics",
    currentRole: "Senior Enterprise Account Executive",
    currentCompany: "Datadog",
    location: "Paris, France",
    linkedinUrl: "https://www.linkedin.com/in/alexandre-moreau-enterprise-sales",
    about: "Enterprise B2B software sales executive with 7+ years selling modern cloud observability, monitoring, and security software to CAC 40 and multinational banking/retail accounts in Southern Europe. Strong practitioner of MEDDPICC, multi-threading technical and economic buyers, and closing complex 6-figure recurring subscriptions.",
    experiences: [
      {
        id: "exp-am-1",
        company: "Datadog",
        title: "Senior Enterprise Account Executive",
        dates: "Jun 2022 - Present (3 yrs 4 mos)",
        duration: "3 yrs 4 mos",
        location: "Paris, France",
        description: [
          "Own enterprise new logo and expansion territory for major financial services and retail conglomerates across France & Benelux.",
          "Generated €1.65M in new ARR in FY24 (126% quota attainment), closing three landmark €300k+ multi-year contracts.",
          "Navigated complex European banking security reviews, GDPR compliance, and procurement committees.",
          "Partnered closely with AWS and Microsoft Azure partner sales teams on co-sell pipeline initiatives."
        ],
        skills: ["Enterprise SaaS Sales", "Cloud Infrastructure", "MEDDPICC", "C-Level Engagement", "Complex Contract Negotiation"]
      },
      {
        id: "exp-am-2",
        company: "Cisco AppDynamics",
        title: "Enterprise Account Executive",
        dates: "Sep 2018 - May 2022 (3 yrs 9 mos)",
        duration: "3 yrs 9 mos",
        location: "Paris, France",
        description: [
          "Managed enterprise accounts for AppDynamics APM suite, regularly exceeding $1.2M annual quota.",
          "Sold into VP of Infrastructure and Head of Application Engineering stakeholders."
        ],
        skills: ["Application Performance Monitoring", "Direct Quota Sales", "Territory Planning"]
      }
    ],
    education: [
      {
        school: "HEC Paris",
        degree: "Master in Management (Grande École)",
        dates: "2014 - 2018"
      }
    ],
    skills: [
      "Enterprise B2B Sales", "SaaS Commercials", "MEDDPICC", "Cloud Monitoring",
      "Pipeline Generation", "Executive Presentation", "French & English Fluent"
    ]
  },
  {
    id: "cand-siddharth-patel",
    name: "Siddharth Patel",
    headline: "Enterprise Account Executive at MoEngage | Customer Engagement & Retention for E-commerce and FinTech | Ex-CleverTap",
    currentRole: "Enterprise Account Executive",
    currentCompany: "MoEngage",
    location: "Dubai, United Arab Emirates",
    linkedinUrl: "https://www.linkedin.com/in/siddharth-patel-enterprise-ae",
    about: "Quota-carrying AE selling mobile-first customer engagement and retention platforms to e-commerce, FinTech and super-app brands across the Middle East and South Asia. Comfortable with competitive displacement deals and outbound-heavy territories. Looking for a long-term home with a stable enterprise patch.",
    experiences: [
      {
        id: "exp-sp-1",
        company: "MoEngage",
        title: "Enterprise Account Executive",
        dates: "Jan 2026 - Present (11 mos)",
        duration: "11 mos",
        location: "Dubai, UAE",
        description: [
          "Hired to own tier-1 enterprise accounts in the GCC; territory re-allocated toward mid-market after a leadership change six months in.",
          "Closed 4 new logos (average ACV ~$65k) against Braze and CleverTap.",
          "Currently tracking 82% to an $850k annual ARR plan."
        ],
        skills: ["Competitive Displacement", "MEDDPICC", "Outbound Prospecting"]
      },
      {
        id: "exp-sp-2",
        company: "CleverTap",
        title: "Account Executive",
        dates: "Oct 2024 - Nov 2025 (1 yr 2 mos)",
        duration: "1 yr 2 mos",
        location: "Mumbai, India",
        description: [
          "Sold push notification, in-app and retention analytics bundles to D2C and FinTech apps.",
          "Regional restructuring doubled territory quota mid-year without SDR support."
        ],
        skills: ["Mobile Marketing Automation", "SaaS Contract Negotiation"]
      },
      {
        id: "exp-sp-3",
        company: "Freshworks",
        title: "Sales Development Representative",
        dates: "Jul 2022 - Sep 2024 (2 yrs 3 mos)",
        duration: "2 yrs 3 mos",
        location: "Chennai, India",
        description: [
          "Generated outbound pipeline for the mid-market CRM team; promoted to senior SDR after 12 months."
        ],
        skills: ["Outbound Prospecting", "Pipeline Generation"]
      }
    ],
    education: [
      {
        school: "Narsee Monjee Institute of Management Studies",
        degree: "BBA, Marketing",
        dates: "2018 - 2021"
      }
    ],
    skills: [
      "Mobile Marketing Automation", "MEDDPICC", "Competitive Displacement",
      "Outbound Prospecting", "SaaS Contract Negotiation", "E-commerce & FinTech"
    ]
  }
];
