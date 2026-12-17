/**
 * Sample Prospects for Testing the Sales Qualifier
 */

export interface ProspectInfo {
  name: string;
  companyName: string;
  title: string;
  email: string;
  source: "inbound" | "outbound";
  companyType: "enterprise" | "smb" | "startup";
}

export const sampleProspects: ProspectInfo[] = [
  {
    name: "Sarah Chen",
    companyName: "TechCorp Industries",
    title: "VP of Engineering",
    email: "sarah.chen@techcorp.com",
    source: "inbound",
    companyType: "enterprise",
  },
  {
    name: "Mike Johnson",
    companyName: "GrowthStartup Inc",
    title: "CTO",
    email: "mike@growthstartup.io",
    source: "inbound",
    companyType: "startup",
  },
  {
    name: "Lisa Park",
    companyName: "LocalBiz Solutions",
    title: "IT Director",
    email: "lpark@localbiz.com",
    source: "outbound",
    companyType: "smb",
  },
];

// Mock CRM data for consistent testing. The companies are fictional, so
// sales-qualifier.ts passes each prospect's record to the agents.
export const mockCompanyData: Record<string, object> = {
  "TechCorp Industries": {
    industry: "Enterprise Software",
    employees: 2500,
    revenue: "$500M-$1B",
    techStack: ["AWS", "Kubernetes", "PostgreSQL", "React"],
    recentNews: [
      "Raised $200M Series D",
      "Expanding to European market",
      "New CTO hired from Google",
    ],
    decisionMakers: ["Sarah Chen (VP Engineering)", "Tom Wilson (CIO)", "CFO"],
    painPoints: [
      "Release pipeline can't keep up with engineering headcount growth",
      "European launch needs EU data residency controls",
    ],
    budget: "Approved: $400K for developer tooling this fiscal year",
    timeline: "Decision by the end of this quarter",
  },
  "GrowthStartup Inc": {
    industry: "SaaS / Developer Tools",
    employees: 45,
    revenue: "$5M-$10M ARR",
    techStack: ["Vercel", "Node.js", "MongoDB", "React"],
    recentNews: ["Raised $8M Seed round", "Launched v2.0 of platform"],
    decisionMakers: ["Mike Johnson (CTO)", "CEO/Founder"],
    painPoints: ["Manual deployments slow their weekly releases"],
    budget: "Small: seed stage, every new tool is cost-checked",
    timeline: "Exploring options, no deadline set",
  },
  "LocalBiz Solutions": {
    industry: "Professional Services",
    employees: 150,
    revenue: "$20M-$50M",
    techStack: ["Azure", "Salesforce", "Legacy .NET apps"],
    recentNews: ["Acquired smaller competitor", "Hiring for tech modernization"],
    decisionMakers: ["Lisa Park (IT Director)", "COO"],
    painPoints: [
      "Legacy .NET apps block the modernization program",
      "A six-person IT team can't maintain the current stack",
    ],
    budget: "Approved: $150K modernization budget",
    timeline: "Shortlisting vendors this quarter",
  },
};
