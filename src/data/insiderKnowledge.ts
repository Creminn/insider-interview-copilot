export const INSIDER_ONE_KNOWLEDGE = {
  company: {
    name: "Insider One",
    legalName: "Insider (useinsider.com)",
    tagline: "The AI-native platform that connects data, predicts behavior, and individualizes customer experiences.",
    valuation: "Unicorn (valued at over $2B+)",
    foundingYear: 2012,
    founders: [
      "Hande Cilingir (CEO & Co-Founder)",
      "Serhat Akkoc (Co-Founder)",
      "Arda Koterin (Chief Customer Officer & Co-Founder)",
      "Okan Yedibela (VP of Engineering & Co-Founder)",
      "Muharrem Derinkok (Chief Product Officer & Co-Founder)",
      "Mehmet Sinan Toktay (Chief Technology Officer & Co-Founder)"
    ],
    headquarters: "Singapore & London (Global offices in New York, Istanbul, Dubai, Sydney, Paris, São Paulo, Tokyo, Seoul, etc.)",
    investors: [
      "Sequoia Capital",
      "Riverwood Capital",
      "Endeavor Catalyst",
      "Wamda Capital",
      "Esas Private Equity"
    ],
    footprint: "28+ offices across 6 continents, serving 1,200+ global enterprise brands.",
    keyAcquisitions: [
      "MindBehind (Conversational AI & WhatsApp messaging platform)"
    ],
    recognizedBy: [
      "Gartner Magic Quadrant Leader in Personalization Engines (consecutive years)",
      "G2 #1 Leader in Customer Data Platforms (CDP), Mobile Marketing, and Personalization",
      "Forrester Wave Leader in Cross-Channel Campaign Management"
    ]
  },

  productAndTechnology: {
    platformName: "Insider One Growth Management Platform (GMP)",
    corePillars: [
      {
        name: "Sirius AI™ (Agentic & Generative AI)",
        description: "Agentic AI that autonomously creates campaigns, generates multi-channel journeys, writes high-converting copy, predicts customer lifetime value (pLTV), and optimizes send times and channel affinity without manual trial-and-error."
      },
      {
        name: "Enterprise Customer Data Platform (CDP)",
        description: "Unified 360-degree customer profiles combining anonymous and known visitor data across web, app, offline POS, and CRM. Real-time identity resolution and zero/first-party data collection."
      },
      {
        name: "Architect (Omnichannel Journey Orchestrator)",
        description: "Drag-and-drop unified journey builder orchestrating personalized triggers across 12+ channels: Web, Mobile App, Email, SMS, WhatsApp Business, Push Notifications, Web Push, App Push, Conversational Commerce, Google RCS, and Ads Retargeting."
      },
      {
        name: "InStory & Web/App Personalization",
        description: "Dynamic product recommendations, individualized banners, search personalization, and InStory (Instagram-style stories on mobile web and apps)."
      },
      {
        name: "Conversational Commerce",
        description: "Full funnel WhatsApp and RCS commerce capabilities: catalog browsing, cart abandonment recovery, checkout, and AI support in chat."
      }
    ],
    coreDifferentiators: [
      "Unified single-platform code base (unlike legacy clouds built on patched acquisitions like Salesforce Marketing Cloud or Adobe).",
      "Time to Value: Deploys in under 30 days with lightweight SDKs vs 6–12 month complex implementation cycles of legacy suites.",
      "Native Conversational & Messaging integrations: WhatsApp Official Partner and early Google RCS adopter.",
      "Predictive & Agentic AI: Out-of-the-box ML algorithms predicting churn, purchase probability, discount sensitivity, and next best action.",
      "Customer-first service model with dedicated local Customer Success and Integration engineering in every region."
    ]
  },

  customersAndVerticals: {
    targetIndustries: [
      "Retail & E-Commerce",
      "Travel & Hospitality",
      "Financial Services & Banking",
      "Telecommunications",
      "Media & Publishing",
      "Automotive & Mobility"
    ],
    buyerPersonas: [
      "Chief Marketing Officer (CMO)",
      "VP / Head of E-Commerce",
      "Chief Digital Officer (CDO)",
      "Head of Customer Retention / CRM",
      "Chief Technology Officer (CTO) / VP Engineering (for CDP & integrations)",
      "Growth Product Managers"
    ],
    notableCustomers: [
      "Samsung", "Singapore Airlines", "GAP", "Estée Lauder", "Toyota", "Puma", 
      "Santander", "Vodafone", "Marks & Spencer", "Virgin", "Yves Rocher", 
      "Decathlon", "L'Oréal", "Pizza Hut", "MAC Cosmetics"
    ]
  },

  competitorTaxonomy: {
    directCompetitors: [
      {
        name: "Braze",
        marketPosition: "High-growth customer engagement and lifecycle platform strong in mobile push and in-app messaging.",
        overlap: "Customer engagement, cross-channel messaging, journey orchestration, mobile push.",
        insiderVsThem: "Insider provides a more comprehensive native CDP, commerce personalization (InStory, on-site recommendations), and lower total cost of ownership with faster time-to-value."
      },
      {
        name: "Bloomreach",
        marketPosition: "Commerce experience cloud combining commerce search with Exponea (CDP and marketing automation).",
        overlap: "CDP, email/SMS campaigns, web personalization, commerce search.",
        insiderVsThem: "Insider has stronger global omnichannel reach (especially WhatsApp & conversational), richer agentic Sirius AI, and deeper cross-vertical enterprise traction."
      },
      {
        name: "Iterable",
        marketPosition: "Cross-channel marketing automation platform focused on email and mobile messaging.",
        overlap: "Journey orchestration, email, mobile push, SMS.",
        insiderVsThem: "Iterable leans heavily toward email-centric growth marketing; Insider offers broader real-time on-site personalization, native CDP, and global localized service presence."
      },
      {
        name: "MoEngage",
        marketPosition: "Customer engagement platform strong in emerging markets and mobile-first businesses.",
        overlap: "Push notifications, in-app messaging, email, SMS, omnichannel journeys.",
        insiderVsThem: "Insider commands higher tier enterprise brand accounts, deeper AI predictive scoring, and superior web & app personalization capabilities."
      },
      {
        name: "CleverTap",
        marketPosition: "Mobile retention and engagement platform popular with mobile apps.",
        overlap: "App push, in-app messaging, analytics, user journeys.",
        insiderVsThem: "CleverTap is predominantly mobile app focused; Insider unifies full web, e-commerce, offline, and app customer journeys."
      },
      {
        name: "Emarsys (SAP)",
        marketPosition: "Omnichannel customer engagement platform acquired by SAP, traditionally strong in retail email automation.",
        overlap: "Retail automation, email, customer segmentation.",
        insiderVsThem: "Emarsys has slower innovation cycles post-SAP acquisition and higher implementation friction compared to Insider's modern AI-first stack."
      }
    ],

    adjacentCompetitors: [
      {
        name: "Salesforce Marketing Cloud (SFMC)",
        marketPosition: "Legacy enterprise marketing suite (built on ExactTarget, Krux, Datorama).",
        overlap: "Enterprise email, journeys, audience segmentation.",
        insiderVsThem: "SFMC is expensive, sluggish to deploy, and heavily siloed across disparate modules; Insider delivers unified data and agile agility in weeks."
      },
      {
        name: "Adobe Experience Platform / Campaign / Marketo",
        marketPosition: "Heavyweight enterprise marketing stack.",
        overlap: "Enterprise campaigns, analytics, audience orchestration.",
        insiderVsThem: "Adobe requires armies of systems integrators; Insider is marketer-friendly with built-in Agentic AI."
      },
      {
        name: "Klaviyo",
        marketPosition: "E-commerce marketing automation primarily targeting Shopify and SMB / Mid-Market brands.",
        overlap: "Email and SMS marketing automation, basic segmentation.",
        insiderVsThem: "Klaviyo struggles with complex multi-region enterprise scalability, mobile app personalization, and omnichannel depth."
      },
      {
        name: "Tealium",
        marketPosition: "Enterprise Customer Data Platform and tag management.",
        overlap: "CDP, identity resolution, data streaming.",
        insiderVsThem: "Tealium is pure data infrastructure without the native activation/experience layer; Insider provides both CDP and execution in one."
      },
      {
        name: "Twilio Segment",
        marketPosition: "Developer-centric Customer Data Platform.",
        overlap: "Data collection, customer profiles, event tracking.",
        insiderVsThem: "Segment focuses on data pipelines for engineering; Insider empowers marketers to activate data directly across channels."
      },
      {
        name: "Dynamic Yield (Mastercard)",
        marketPosition: "Web and app personalization and recommendation engine.",
        overlap: "A/B testing, web recommendations, personalization.",
        insiderVsThem: "Dynamic Yield lacks the omnichannel outbound messaging (SMS, WhatsApp, Email, Push) that Insider bundles seamlessly."
      }
    ]
  }
};
