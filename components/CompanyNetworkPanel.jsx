import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { forceCollide } from "d3-force";
import ForceGraph2D from "react-force-graph-2d";
import { DEMO_COMPANIES, getDemoCompanyNetwork, searchDemoCompanies } from "../data/corpGraphDemo.js";

const API_ROOT = "/corpgraph/api";
const CORPGRAPH_TARGET = import.meta.env.VITE_CORPGRAPH_URL || "http://127.0.0.1:8080";
const nodeColors = {
  Company: "#43d7ad",
  HoldingCompany: "#39bdf8",
  Subsidiary: "#8b78ff",
  Person: "#f4b34c",
};
const linkColors = {
  HAS_SUBSIDIARY: "#7166d9",
  OFFICER_AT: "#d99c3f",
  OWNS: "#43d7ad",
  DIRECTOR_OF: "#e06d8b",
  SUPPLIER_TO: "#39bdf8",
  CO_PATENT_HOLDER: "#b58cff",
};

const readable = (value) => String(value || "—").replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());

export default function CompanyNetworkPanel({ onAudit }) {
  const stageRef = useRef(null);
  const graphRef = useRef(null);
  const onAuditRef = useRef(onAudit);
  const centerIdRef = useRef(null);
  const hasAutoOpenedRef = useRef(false);
  const [dimensions, setDimensions] = useState({ width: 1000, height: 650 });
  const [query, setQuery] = useState("Apple");
  const [results, setResults] = useState([]);
  const [network, setNetwork] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedLink, setSelectedLink] = useState(null);
  const [depth, setDepth] = useState(1);
  const [relationship, setRelationship] = useState("");
  const [riskOnly, setRiskOnly] = useState(false);
  const [loading, setLoading] = useState(false);
  const [dataMode, setDataMode] = useState("live"); // "live" | "demo"
  const [statusNote, setStatusNote] = useState("");
  const [error, setError] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [masterOpen, setMasterOpen] = useState(false);
  const [masterLoading, setMasterLoading] = useState(false);
  const [masterCompanies, setMasterCompanies] = useState([]);
  const [masterFilter, setMasterFilter] = useState("");
  const [hoveredId, setHoveredId] = useState(null);

  useEffect(() => {
    onAuditRef.current = onAudit;
  }, [onAudit]);

  useEffect(() => {
    if (!stageRef.current) return undefined;
    const resize = () => {
      const rect = stageRef.current?.getBoundingClientRect();
      if (rect) setDimensions({ width: Math.max(rect.width, 480), height: Math.max(rect.height, 420) });
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(stageRef.current);
    return () => observer.disconnect();
  }, []);

  const openCompany = useCallback(async (entityId) => {
    setLoading(true);
    setError("");
    try {
      const suffix = relationship ? `&relationship_type=${encodeURIComponent(relationship)}` : "";
      const response = await fetch(`${API_ROOT}/company/${encodeURIComponent(entityId)}/relationships?depth=${depth}&limit=150${suffix}`);
      if (!response.ok) {
        if (response.status === 404 || response.status >= 500) {
          throw new Error(`CorpGraph API not running at ${CORPGRAPH_TARGET} (HTTP ${response.status})`);
        }
        throw new Error(`Company graph unavailable (${response.status})`);
      }
      const payload = await response.json();
      setNetwork(payload);
      setDataMode("live");
      setStatusNote("");
      setError("");
      centerIdRef.current = payload.center?.entity_id || entityId;
      setSelectedId(entityId);
      setSelectedLink(null);
      onAuditRef.current?.(`opened corporate network ${entityId}`);
      setTimeout(() => graphRef.current?.zoomToFit(450, 75), 120);
    } catch (reason) {
      const demoPayload = getDemoCompanyNetwork(entityId, { depth, relationshipType: relationship });
      setNetwork(demoPayload);
      setDataMode("demo");
      setError("");
      setStatusNote(reason instanceof Error ? reason.message : `CorpGraph offline (${CORPGRAPH_TARGET})`);
      centerIdRef.current = demoPayload.center.entity_id;
      setSelectedId(demoPayload.center.entity_id);
      setSelectedLink(null);
      setTimeout(() => graphRef.current?.zoomToFit(450, 75), 120);
    } finally {
      setLoading(false);
    }
  }, [depth, relationship]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      if (query.trim().length < 2) return setResults([]);
      try {
        const response = await fetch(`${API_ROOT}/search?q=${encodeURIComponent(query.trim())}&limit=8`, { signal: controller.signal });
        if (!response.ok) {
          if (response.status === 404 || response.status >= 500) {
            throw new Error(`CorpGraph API not running at ${CORPGRAPH_TARGET} (HTTP ${response.status})`);
          }
          throw new Error(`Search unavailable (${response.status})`);
        }
        const payload = await response.json();
        setResults(payload);
        setDataMode("live");
        setStatusNote("");
        setError("");
        if (!hasAutoOpenedRef.current && payload[0]) {
          hasAutoOpenedRef.current = true;
          openCompany(payload[0].entity_id);
        }
      } catch (reason) {
        if (reason?.name !== "AbortError") {
          const demoResults = searchDemoCompanies(query);
          setResults(demoResults);
          setDataMode("demo");
          setError("");
          const message = reason instanceof Error ? reason.message : "Search unavailable";
          setStatusNote(message.includes("CorpGraph API") ? message : `CorpGraph offline at ${CORPGRAPH_TARGET}`);
          if (!hasAutoOpenedRef.current && demoResults[0]) {
            hasAutoOpenedRef.current = true;
            openCompany(demoResults[0].entity_id);
          }
        }
      }
    }, 220);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, openCompany]);

  useEffect(() => {
    if (centerIdRef.current) openCompany(centerIdRef.current);
  }, [depth, relationship]);

  const openMaster = useCallback(async () => {
    setMasterOpen(true);
    if (masterCompanies.length) return;
    setMasterLoading(true);
    try {
      const response = await fetch(`${API_ROOT}/companies?limit=1000`);
      if (!response.ok) {
        if (response.status === 404 || response.status >= 500) {
          throw new Error(`CorpGraph API not running at ${CORPGRAPH_TARGET} (HTTP ${response.status})`);
        }
        throw new Error(`Security master unavailable (${response.status})`);
      }
      setMasterCompanies(await response.json());
    } catch (reason) {
      setMasterCompanies(DEMO_COMPANIES);
      setDataMode("demo");
      setError("");
      setStatusNote(reason instanceof Error ? reason.message : `CorpGraph offline at ${CORPGRAPH_TARGET}`);
    } finally {
      setMasterLoading(false);
    }
  }, [masterCompanies.length]);

  const graphData = useMemo(() => {
    if (!network) return { nodes: [], links: [] };
    const visibleNodes = riskOnly ? network.nodes.filter((node) => node.risk_flags?.length || node.id === network.center.entity_id) : network.nodes;
    const visibleIds = new Set(visibleNodes.map((node) => node.id));
    const centerId = network.center.entity_id;
    const adjacency = new Map(visibleNodes.map((node) => [node.id, []]));
    network.links.forEach((link) => {
      if (adjacency.has(link.source) && adjacency.has(link.target)) {
        adjacency.get(link.source).push(link.target);
        adjacency.get(link.target).push(link.source);
      }
    });
    const levels = new Map([[centerId, 0]]);
    const queue = [centerId];
    while (queue.length) {
      const current = queue.shift();
      (adjacency.get(current) || []).forEach((next) => {
        if (!levels.has(next)) { levels.set(next, levels.get(current) + 1); queue.push(next); }
      });
    }
    const rings = new Map();
    visibleNodes.forEach((node) => {
      const level = levels.get(node.id) || 1;
      if (!rings.has(level)) rings.set(level, []);
      rings.get(level).push(node);
    });
    const positioned = [];
    [...rings.entries()].sort(([a], [b]) => a - b).forEach(([level, nodes]) => {
      nodes.sort((a, b) => `${a.category}:${a.label}`.localeCompare(`${b.category}:${b.label}`));
      nodes.forEach((node, index) => {
        if (level === 0) positioned.push({ ...node, fx: 0, fy: 0 });
        else {
          const radius = 215 + (level - 1) * 175 + Math.max(0, nodes.length - 12) * 5;
          const angle = (Math.PI * 2 * index) / nodes.length - Math.PI / 2;
          positioned.push({ ...node, fx: Math.cos(angle) * radius, fy: Math.sin(angle) * radius });
        }
      });
    });
    return {
      nodes: positioned,
      links: network.links.filter((link) => visibleIds.has(link.source) && visibleIds.has(link.target)).map((link) => ({ ...link })),
    };
  }, [network, riskOnly]);

  useEffect(() => {
    const graph = graphRef.current;
    if (!graph) return;
    graph.d3Force("charge")?.strength(-80);
    graph.d3Force("link")?.distance(150);
    graph.d3Force("collision", forceCollide(36));
    graph.d3ReheatSimulation();
  }, [graphData]);

  const selectedNode = graphData.nodes.find((node) => node.id === selectedId) || graphData.nodes[0];
  const summary = network?.summary;
  const filteredMaster = useMemo(() => {
    const needle = masterFilter.trim().toLowerCase();
    if (!needle) return masterCompanies;
    return masterCompanies.filter((company) => [company.name, company.entity_id, company.jurisdiction, company.entity_type, ...(company.aliases || [])].some((value) => String(value || "").toLowerCase().includes(needle)));
  }, [masterCompanies, masterFilter]);

  const selectCompany = (company) => {
    setQuery(company.name);
    setResults([]);
    setMasterOpen(false);
    openCompany(company.entity_id);
  };

  return (
    <section className="company-network-workspace">
      <header className="company-network-toolbar">
        <div className="company-search-block">
          <span className="eyebrow">PUBLIC CORPORATE GRAPH</span>
          <div className="company-search-row"><label><span>⌕</span><input aria-label="Search public companies" value={query} onFocus={() => setSearchFocused(true)} onBlur={() => setSearchFocused(false)} onChange={(event) => setQuery(event.target.value)} placeholder="Company, alias, LEI" /></label><button onClick={openMaster}>MASTER ▾</button></div>
          {results.length > 0 && searchFocused && (
            <div className="company-search-results">
              {results.map((company) => <button key={company.entity_id} onMouseDown={(event) => event.preventDefault()} onClick={() => selectCompany(company)}><strong>{company.name}</strong><span>{company.jurisdiction || "Undisclosed"} · {company.entity_type || "Company"}</span></button>)}
            </div>
          )}
        </div>
        <div className="company-network-kpis">
          <span><small>VISIBLE</small><b>{graphData.nodes.length}</b></span>
          <span><small>RELATIONS</small><b>{graphData.links.length}</b></span>
          <span><small>JURISDICTIONS</small><b>{summary?.jurisdictions ?? 0}</b></span>
          <span className={summary?.flagged_nodes ? "warn" : ""}><small>FLAGS</small><b>{summary?.flagged_nodes ?? 0}</b></span>
        </div>
        <div className="company-network-controls">
          <label>DEPTH<select value={depth} onChange={(event) => setDepth(Number(event.target.value))}><option>1</option><option>2</option><option>3</option></select></label>
          <label>RELATION<select value={relationship} onChange={(event) => setRelationship(event.target.value)}><option value="">All</option><option value="HAS_SUBSIDIARY">Subsidiaries</option><option value="OFFICER_AT">Officers</option><option value="OWNS">Ownership</option><option value="DIRECTOR_OF">Directors</option></select></label>
          <button className={riskOnly ? "active" : ""} onClick={() => setRiskOnly((value) => !value)}>⚑ Risk</button>
          <button onClick={() => graphRef.current?.zoomToFit(500, 70)}>Fit</button>
        </div>
      </header>

      <div className="company-network-body">
        <div ref={stageRef} className="company-network-stage">
          {loading && <div className="company-network-loading">QUERYING CORPORATE GRAPH…</div>}
          {!network && error && (
            <div className="company-network-error" role="status">
              <strong>{error}</strong>
              <div style={{ marginTop: "4px", opacity: 0.85 }}>
                Start the CorpGraph service with <code>npm run dev:corpgraph</code> (or set <code>VITE_CORPGRAPH_URL</code>).
              </div>
            </div>
          )}
          {network && dataMode === "demo" && (
            <div
              className="company-network-status-pill"
              role="status"
              title={statusNote || `CorpGraph API offline at ${CORPGRAPH_TARGET}. Start with npm run dev:corpgraph.`}
            >
              <span className="status-dot-amber" />
              <span>DEMO SEED · CorpGraph offline ({CORPGRAPH_TARGET.replace(/^https?:\/\//, "")})</span>
            </div>
          )}
          <ForceGraph2D
            ref={graphRef}
            width={dimensions.width}
            height={dimensions.height}
            graphData={graphData}
            backgroundColor="#020404"
            cooldownTicks={100}
            d3AlphaDecay={0.055}
            d3VelocityDecay={0.55}
            linkColor={(link) => {
              const sId = link.source?.id || link.source;
              const tId = link.target?.id || link.target;
              if (selectedLink?.id === link.id) return "#ffffff";
              if (selectedId && (sId === selectedId || tId === selectedId)) return linkColors[link.type] || "#64dcb1";
              return linkColors[link.type] || "rgba(90,130,120,.55)";
            }}
            linkWidth={(link) => {
              const sId = link.source?.id || link.source;
              const tId = link.target?.id || link.target;
              if (selectedLink?.id === link.id) return 3;
              if (selectedId && (sId === selectedId || tId === selectedId)) return 2;
              return 1.25;
            }}
            linkDirectionalParticles={(link) => {
              const sId = link.source?.id || link.source;
              const tId = link.target?.id || link.target;
              return selectedLink?.id === link.id || (selectedId && (sId === selectedId || tId === selectedId)) ? 2 : 0;
            }}
            linkDirectionalParticleWidth={2.2}
            linkDirectionalParticleSpeed={0.005}
            linkDirectionalArrowLength={4.5}
            linkDirectionalArrowRelPos={0.86}
            onNodeClick={(node) => { setSelectedId(node.id); setSelectedLink(null); }}
            onNodeHover={(node) => setHoveredId(node?.id || null)}
            onLinkClick={(link) => { setSelectedLink(link); setSelectedId(null); }}
            nodePointerAreaPaint={(node, color, context) => { context.fillStyle = color; context.beginPath(); context.arc(node.x, node.y, 18, 0, Math.PI * 2); context.fill(); }}
            nodeCanvasObject={(node, context, scale) => {
              const selected = node.id === selectedId;
              const center = node.id === network?.center?.entity_id;
              const hovered = node.id === hoveredId;
              const radius = center ? 11.5 : node.category === "Person" ? 6.5 : 7.5;
              const nodeColor = nodeColors[node.category] || "#43d7ad";

              if (selected || center || hovered) {
                context.beginPath();
                context.arc(node.x, node.y, radius + 6, 0, Math.PI * 2);
                context.fillStyle = center ? "rgba(67,215,173,.16)" : "rgba(57,189,248,.16)";
                context.fill();
              }

              context.beginPath();
              context.arc(node.x, node.y, radius, 0, Math.PI * 2);
              context.fillStyle = nodeColor;
              context.fill();
              context.lineWidth = selected || center ? 2.2 : 1.2;
              context.strokeStyle = selected ? "#ffffff" : "#07100d";
              context.stroke();

              // Always render clean pill labels for focal + visible nodes when zoomed reasonably
              if (scale > 0.55 || selected || center || hovered) {
                const rawLabel = node.label || node.id;
                const label = rawLabel.length > 22 ? `${rawLabel.slice(0, 20)}…` : rawLabel;
                const fontSize = Math.max((center ? 11 : 9.5) / Math.max(scale, 0.75), 8);
                context.font = `${selected || center ? 600 : 500} ${fontSize}px "DM Mono", monospace`;
                const textW = context.measureText(label).width;
                const padX = 5 / Math.max(scale, 0.8);
                const boxH = fontSize + 4 / Math.max(scale, 0.8);
                const labelY = node.y + radius + 5 / Math.max(scale, 0.8);

                context.fillStyle = "rgba(4, 8, 7, 0.84)";
                context.fillRect(node.x - textW / 2 - padX, labelY - 1, textW + padX * 2, boxH);
                context.textAlign = "center";
                context.textBaseline = "top";
                context.fillStyle = selected || center ? "#f3fbf8" : "#b8ccc5";
                context.fillText(label, node.x, labelY + 1);
              }
            }}
          />
          {hoveredId && <div className="company-hover-readout">{graphData.nodes.find((node) => node.id === hoveredId)?.label}</div>}
          <div className="company-network-legend">{Object.entries(nodeColors).map(([type, color]) => <span key={type}><i style={{ background: color }} />{readable(type)}</span>)}<em>Click node or edge to inspect</em></div>
        </div>

        <aside className="company-network-inspector">
          {selectedLink ? <LinkInspector link={selectedLink} /> : selectedNode ? <NodeInspector node={selectedNode} network={network} onOpen={openCompany} /> : <p>Select a company or relationship.</p>}
        </aside>
      </div>
      {masterOpen && <div className="company-master-backdrop" onMouseDown={() => setMasterOpen(false)}><section className="company-master" onMouseDown={(event) => event.stopPropagation()}><header><div><span className="eyebrow">WM &lt;EQUITY&gt; SECURITY MASTER</span><h2>Global Company Directory</h2></div><b>{masterLoading ? "LOADING" : `${filteredMaster.length} / ${masterCompanies.length}`}</b><button aria-label="Close company master" onClick={() => setMasterOpen(false)}>×</button></header><div className="company-master-filter"><span>⌕</span><input autoFocus value={masterFilter} onChange={(event) => setMasterFilter(event.target.value)} placeholder="FILTER BY COMPANY, IDENTIFIER, JURISDICTION OR TYPE" /></div><div className="company-master-table"><div className="company-master-row company-master-head"><span>NAME</span><span>IDENTIFIER</span><span>JURISDICTION</span><span>TYPE</span><span>SOURCE</span></div>{filteredMaster.map((company) => <button className="company-master-row" key={company.entity_id} onClick={() => selectCompany(company)}><strong>{company.name}</strong><code>{company.entity_id}</code><span>{company.jurisdiction || "—"}</span><span>{company.entity_type || "Company"}</span><span>{company.sources?.join(", ") || "—"}</span></button>)}</div></section></div>}
    </section>
  );
}

function NodeInspector({ node, network, onOpen }) {
  const attributes = node.attributes || {};
  const connections = network?.links.filter((link) => link.source === node.id || link.target === node.id).length || 0;
  return <><div className="company-inspector-heading"><span className="eyebrow">ENTITY INTELLIGENCE</span><i style={{ background: nodeColors[node.category] }} /> <small>{readable(node.category)}</small><h2>{node.label}</h2><p>{attributes.description || "Public corporate record"}</p></div>{node.risk_flags?.length > 0 && <div className="company-risk-flags">{node.risk_flags.map((flag) => <span key={flag}>⚑ {readable(flag)}</span>)}</div>}<dl className="company-facts"><Fact label="Connections" value={connections} /><Fact label="Entity type" value={node.entity_type} /><Fact label="Jurisdiction" value={node.jurisdiction} /><Fact label="Industry" value={node.industry} /><Fact label="Headquarters" value={attributes.headquarters} /><Fact label="Incorporated" value={attributes.incorporation_date} /><Fact label="LEI" value={attributes.lei} /><Fact label="Employees" value={attributes.employee_count?.toLocaleString()} /><Fact label="Confidence" value={node.confidence ? `${(node.confidence * 100).toFixed(0)}%` : null} /><Fact label="Source" value={attributes.source} /></dl>{node.category !== "Person" && <button className="company-open-network" onClick={() => onOpen(node.id)}>Re-center company network →</button>}{attributes.source_url && <a className="company-source-link" href={attributes.source_url} target="_blank" rel="noreferrer">Open source record ↗</a>}</>;
}

function LinkInspector({ link }) {
  return <><div className="company-inspector-heading"><span className="eyebrow">RELATIONSHIP INTELLIGENCE</span><h2>{readable(link.type)}</h2><p>{link.source} → {link.target}</p></div><dl className="company-facts"><Fact label="Officer title" value={link.officer_title} /><Fact label="Ownership" value={link.ownership_percentage ? `${link.ownership_percentage}%` : null} /><Fact label="Confidence" value={link.confidence ? `${(link.confidence * 100).toFixed(0)}%` : null} /><Fact label="Current" value={link.is_current ? "Yes" : "No"} /><Fact label="Filing" value={link.filing_reference} /><Fact label="Source" value={link.properties?.source} /></dl></>;
}

function Fact({ label, value }) {
  return value !== null && value !== undefined && value !== "" ? <div><dt>{label}</dt><dd>{String(value)}</dd></div> : null;
}
