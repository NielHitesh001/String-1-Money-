/**
 * Built-in Corporate Relationship Graph seed dataset used when the external
 * CorpGraph (Neo4j/FastAPI) service is not running locally.
 */

export const DEMO_COMPANIES = [
  {
    entity_id: "CORP-AAPL",
    name: "Apple Inc.",
    aliases: ["Apple", "AAPL"],
    jurisdiction: "US-CA",
    entity_type: "Public Company",
    industry: "Consumer Technology & Silicon",
    sources: ["SEC 10-K Ex.21", "GLEIF"],
    risk_flags: [],
    attributes: {
      description: "Multinational technology company designing consumer hardware, software, and services.",
      headquarters: "Cupertino, California, US",
      incorporation_date: "1977-01-03",
      lei: "HWUPKR0MPOU8FGXBT394",
      employee_count: 164000,
      source: "SEC EDGAR 10-K",
    },
  },
  {
    entity_id: "CORP-AAPL-OPS-IE",
    name: "Apple Operations International Ltd.",
    aliases: ["AOI"],
    jurisdiction: "IE",
    entity_type: "Holding Company",
    industry: "International Holding & Treasury",
    sources: ["SEC 10-K Ex.21"],
    risk_flags: ["cross_border_holding"],
    attributes: {
      description: "Irish holding subsidiary consolidating non-US operating entities.",
      headquarters: "Cork, Ireland",
      incorporation_date: "1980-09-12",
      source: "SEC EDGAR Ex. 21",
    },
  },
  {
    entity_id: "CORP-AAPL-SALES-IE",
    name: "Apple Distribution International Ltd.",
    aliases: ["ADI"],
    jurisdiction: "IE",
    entity_type: "Subsidiary",
    industry: "EMEA Distribution",
    sources: ["SEC 10-K Ex.21"],
    risk_flags: [],
    attributes: {
      description: "Primary EMEA distribution and licensing subsidiary.",
      headquarters: "Cork, Ireland",
      source: "SEC EDGAR Ex. 21",
    },
  },
  {
    entity_id: "CORP-AAPL-JAPAN",
    name: "iTunes K.K.",
    aliases: ["Apple Japan Services"],
    jurisdiction: "JP",
    entity_type: "Subsidiary",
    industry: "Digital Media Services",
    sources: ["SEC 10-K Ex.21"],
    risk_flags: [],
    attributes: {
      description: "Japanese digital content and App Store operating subsidiary.",
      headquarters: "Tokyo, Japan",
      source: "SEC EDGAR Ex. 21",
    },
  },
  {
    entity_id: "CORP-TSMC",
    name: "Taiwan Semiconductor Manufacturing Co.",
    aliases: ["TSMC", "TSM"],
    jurisdiction: "TW",
    entity_type: "Public Company",
    industry: "Semiconductor Foundry",
    sources: ["SEC 20-F", "GLEIF"],
    risk_flags: ["supply_chain_concentration"],
    attributes: {
      description: "Primary advanced-node silicon foundry supplier for Apple Silicon.",
      headquarters: "Hsinchu, Taiwan",
      lei: "549300TSMC0000000001",
      employee_count: 76000,
      source: "SEC 20-F",
    },
  },
  {
    entity_id: "CORP-MSFT",
    name: "Microsoft Corporation",
    aliases: ["Microsoft", "MSFT"],
    jurisdiction: "US-WA",
    entity_type: "Public Company",
    industry: "Enterprise Software & Cloud",
    sources: ["SEC 10-K Ex.21", "GLEIF"],
    risk_flags: [],
    attributes: {
      description: "Global cloud infrastructure, enterprise software, and AI platform provider.",
      headquarters: "Redmond, Washington, US",
      incorporation_date: "1981-06-25",
      lei: "INR2EJN1ERAN0W5ZP974",
      employee_count: 228000,
      source: "SEC EDGAR 10-K",
    },
  },
  {
    entity_id: "CORP-GITHUB",
    name: "GitHub, Inc.",
    aliases: ["GitHub"],
    jurisdiction: "US-DE",
    entity_type: "Subsidiary",
    industry: "Developer Platforms",
    sources: ["SEC 10-K Ex.21"],
    risk_flags: [],
    attributes: {
      description: "Wholly owned software development and source-hosting subsidiary of Microsoft.",
      headquarters: "San Francisco, California, US",
      source: "SEC EDGAR Ex. 21",
    },
  },
  {
    entity_id: "CORP-LINKEDIN",
    name: "LinkedIn Corporation",
    aliases: ["LinkedIn"],
    jurisdiction: "US-DE",
    entity_type: "Subsidiary",
    industry: "Professional Network",
    sources: ["SEC 10-K Ex.21"],
    risk_flags: [],
    attributes: {
      description: "Professional networking and talent intelligence subsidiary.",
      headquarters: "Sunnyvale, California, US",
      source: "SEC EDGAR Ex. 21",
    },
  },
  {
    entity_id: "CORP-BLK",
    name: "BlackRock, Inc.",
    aliases: ["BlackRock", "BLK"],
    jurisdiction: "US-DE",
    entity_type: "Public Company",
    industry: "Global Asset Management",
    sources: ["SEC 10-K", "SEC 13F"],
    risk_flags: [],
    attributes: {
      description: "Institutional asset manager holding significant minority stakes across global equities.",
      headquarters: "New York, New York, US",
      lei: "549300V52G8C7G32T377",
      employee_count: 19800,
      source: "SEC 13F / 10-K",
    },
  },
  {
    entity_id: "CORP-RELIANCE",
    name: "Reliance Industries Limited",
    aliases: ["Reliance", "RIL"],
    jurisdiction: "IN",
    entity_type: "Public Company",
    industry: "Energy, Retail & Digital Services",
    sources: ["NSE Filing", "GLEIF"],
    risk_flags: [],
    attributes: {
      description: "Indian conglomerate spanning petrochemicals, retail, and digital telecom.",
      headquarters: "Mumbai, India",
      lei: "335800RELIANCE000001",
      employee_count: 347000,
      source: "Annual Report",
    },
  },
  {
    entity_id: "CORP-JIO-FIN",
    name: "Jio Financial Services Limited",
    aliases: ["JFS", "Jio Financial"],
    jurisdiction: "IN",
    entity_type: "Public Company",
    industry: "Financial Services & Lending",
    sources: ["NSE Filing", "SEBI"],
    risk_flags: [],
    attributes: {
      description: "Non-banking financial services group partnered with BlackRock for Indian asset management.",
      headquarters: "Mumbai, India",
      lei: "335800JIOFINANCIAL01",
      source: "SEBI / NSE Filing",
    },
  },
  {
    entity_id: "CORP-NVDA",
    name: "NVIDIA Corporation",
    aliases: ["NVIDIA", "NVDA"],
    jurisdiction: "US-DE",
    entity_type: "Public Company",
    industry: "Accelerated Computing & GPUs",
    sources: ["SEC 10-K", "GLEIF"],
    risk_flags: [],
    attributes: {
      description: "Designer of GPUs and AI compute infrastructure.",
      headquarters: "Santa Clara, California, US",
      lei: "549300S4J9W55D2N8Y37",
      employee_count: 29600,
      source: "SEC EDGAR 10-K",
    },
  },
];

const DEMO_PEOPLE = [
  {
    entity_id: "PERSON-TIM-COOK",
    name: "Tim Cook",
    jurisdiction: "US",
    entity_type: "Person",
    industry: "Executive Leadership",
    risk_flags: [],
    attributes: { description: "Chief Executive Officer, Apple Inc.", source: "SEC DEF 14A" },
  },
  {
    entity_id: "PERSON-SATYA-NADELLA",
    name: "Satya Nadella",
    jurisdiction: "US",
    entity_type: "Person",
    industry: "Executive Leadership",
    risk_flags: [],
    attributes: { description: "Chairman and Chief Executive Officer, Microsoft Corporation.", source: "SEC DEF 14A" },
  },
  {
    entity_id: "PERSON-LARRY-FINK",
    name: "Larry Fink",
    jurisdiction: "US",
    entity_type: "Person",
    industry: "Asset Management Leadership",
    risk_flags: [],
    attributes: { description: "Chairman and Chief Executive Officer, BlackRock, Inc.", source: "SEC DEF 14A" },
  },
  {
    entity_id: "PERSON-ARTHUR-LEVINSON",
    name: "Arthur D. Levinson",
    jurisdiction: "US",
    entity_type: "Person",
    industry: "Board Governance",
    risk_flags: [],
    attributes: { description: "Chair of the Board, Apple Inc.", source: "SEC DEF 14A" },
  },
];

const DEMO_LINKS = [
  { id: "L-1", source: "CORP-AAPL", target: "CORP-AAPL-OPS-IE", type: "HAS_SUBSIDIARY", ownership_percentage: 100, confidence: 0.99, is_current: true, filing_reference: "10-K Ex.21", properties: { source: "SEC EDGAR" } },
  { id: "L-2", source: "CORP-AAPL-OPS-IE", target: "CORP-AAPL-SALES-IE", type: "HAS_SUBSIDIARY", ownership_percentage: 100, confidence: 0.98, is_current: true, filing_reference: "10-K Ex.21", properties: { source: "SEC EDGAR" } },
  { id: "L-3", source: "CORP-AAPL", target: "CORP-AAPL-JAPAN", type: "HAS_SUBSIDIARY", ownership_percentage: 100, confidence: 0.98, is_current: true, filing_reference: "10-K Ex.21", properties: { source: "SEC EDGAR" } },
  { id: "L-4", source: "CORP-TSMC", target: "CORP-AAPL", type: "SUPPLIER_TO", confidence: 0.96, is_current: true, filing_reference: "Supply Chain 10-K", properties: { source: "SEC EDGAR" } },
  { id: "L-5", source: "CORP-TSMC", target: "CORP-NVDA", type: "SUPPLIER_TO", confidence: 0.97, is_current: true, filing_reference: "Supply Chain 10-K", properties: { source: "SEC EDGAR" } },
  { id: "L-6", source: "PERSON-TIM-COOK", target: "CORP-AAPL", type: "OFFICER_AT", officer_title: "Chief Executive Officer", confidence: 0.99, is_current: true, filing_reference: "DEF 14A", properties: { source: "SEC DEF 14A" } },
  { id: "L-7", source: "PERSON-ARTHUR-LEVINSON", target: "CORP-AAPL", type: "DIRECTOR_OF", officer_title: "Chair of the Board", confidence: 0.99, is_current: true, filing_reference: "DEF 14A", properties: { source: "SEC DEF 14A" } },
  { id: "L-8", source: "CORP-BLK", target: "CORP-AAPL", type: "OWNS", ownership_percentage: 6.8, confidence: 0.97, is_current: true, filing_reference: "SEC 13F", properties: { source: "SEC 13F" } },
  { id: "L-9", source: "CORP-BLK", target: "CORP-MSFT", type: "OWNS", ownership_percentage: 7.2, confidence: 0.97, is_current: true, filing_reference: "SEC 13F", properties: { source: "SEC 13F" } },
  { id: "L-10", source: "CORP-BLK", target: "CORP-NVDA", type: "OWNS", ownership_percentage: 7.4, confidence: 0.96, is_current: true, filing_reference: "SEC 13F", properties: { source: "SEC 13F" } },
  { id: "L-11", source: "CORP-MSFT", target: "CORP-GITHUB", type: "HAS_SUBSIDIARY", ownership_percentage: 100, confidence: 0.99, is_current: true, filing_reference: "10-K Ex.21", properties: { source: "SEC EDGAR" } },
  { id: "L-12", source: "CORP-MSFT", target: "CORP-LINKEDIN", type: "HAS_SUBSIDIARY", ownership_percentage: 100, confidence: 0.99, is_current: true, filing_reference: "10-K Ex.21", properties: { source: "SEC EDGAR" } },
  { id: "L-13", source: "PERSON-SATYA-NADELLA", target: "CORP-MSFT", type: "OFFICER_AT", officer_title: "Chairman & CEO", confidence: 0.99, is_current: true, filing_reference: "DEF 14A", properties: { source: "SEC DEF 14A" } },
  { id: "L-14", source: "PERSON-LARRY-FINK", target: "CORP-BLK", type: "OFFICER_AT", officer_title: "Chairman & CEO", confidence: 0.99, is_current: true, filing_reference: "DEF 14A", properties: { source: "SEC DEF 14A" } },
  { id: "L-15", source: "CORP-RELIANCE", target: "CORP-JIO-FIN", type: "OWNS", ownership_percentage: 45.8, confidence: 0.95, is_current: true, filing_reference: "NSE Filing", properties: { source: "NSE / SEBI" } },
  { id: "L-16", source: "CORP-BLK", target: "CORP-JIO-FIN", type: "CO_PATENT_HOLDER", confidence: 0.92, is_current: true, filing_reference: "JFS-BLK JV", properties: { source: "SEBI Filing" } },
];

const ALL_RECORDS = [...DEMO_COMPANIES, ...DEMO_PEOPLE];
const RECORD_MAP = new Map(ALL_RECORDS.map((r) => [r.entity_id, r]));

function toGraphNode(record) {
  const category =
    record.entity_type === "Person"
      ? "Person"
      : record.entity_type === "Holding Company"
      ? "HoldingCompany"
      : record.entity_type === "Subsidiary"
      ? "Subsidiary"
      : "Company";
  return {
    id: record.entity_id,
    label: record.name,
    category,
    entity_type: record.entity_type,
    jurisdiction: record.jurisdiction,
    industry: record.industry,
    confidence: 0.98,
    risk_flags: record.risk_flags || [],
    attributes: record.attributes || {},
  };
}

export function searchDemoCompanies(query = "") {
  const q = query.trim().toLowerCase();
  if (!q) return DEMO_COMPANIES.slice(0, 8);
  return DEMO_COMPANIES.filter((c) =>
    [c.name, c.entity_id, c.jurisdiction, c.industry, ...(c.aliases || [])].some((v) =>
      String(v || "").toLowerCase().includes(q)
    )
  ).slice(0, 8);
}

export function getDemoCompanyNetwork(entityId, { depth = 1, relationshipType = "" } = {}) {
  const centerRecord = RECORD_MAP.get(entityId) || DEMO_COMPANIES[0];
  const centerId = centerRecord.entity_id;
  const maxDepth = Math.max(1, Math.min(3, Number(depth) || 1));

  const eligibleLinks = relationshipType
    ? DEMO_LINKS.filter((l) => l.type === relationshipType)
    : DEMO_LINKS;

  const visited = new Set([centerId]);
  let frontier = [centerId];

  for (let d = 0; d < maxDepth; d++) {
    const nextFrontier = [];
    for (const link of eligibleLinks) {
      if (frontier.includes(link.source) && !visited.has(link.target)) {
        visited.add(link.target);
        nextFrontier.push(link.target);
      }
      if (frontier.includes(link.target) && !visited.has(link.source)) {
        visited.add(link.source);
        nextFrontier.push(link.source);
      }
    }
    frontier = nextFrontier;
    if (!frontier.length) break;
  }

  const nodes = Array.from(visited)
    .map((id) => RECORD_MAP.get(id))
    .filter(Boolean)
    .map(toGraphNode);

  const links = eligibleLinks
    .filter((l) => visited.has(l.source) && visited.has(l.target))
    .map((l) => ({ ...l }));

  const jurisdictions = new Set(nodes.map((n) => n.jurisdiction).filter(Boolean)).size;
  const flagged_nodes = nodes.filter((n) => n.risk_flags?.length > 0).length;

  return {
    center: { entity_id: centerId, label: centerRecord.name },
    nodes,
    links,
    summary: { jurisdictions, flagged_nodes },
  };
}
