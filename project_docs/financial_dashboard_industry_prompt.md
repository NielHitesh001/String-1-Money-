# Industry-Grade Financial Intelligence Dashboard Prompt

## PROBLEM ANALYSIS: Current State vs. Production

### What You Have Now:
- **Beautiful but dumb graph**: 27 nodes, 26 edges, no context
- **No actionable insights**: Which relationships matter? What's the risk? Where do I click first?
- **Dead right panel**: Shows company facts (which you can get from Wikipedia)
- **Graph metrics that lie**: "27 visible", "26 relations" — but who cares? Why should I care?
- **No workflow**: What am I supposed to DO with this? Stare at it?
- **Analyst says**: "Pretty, but I still have to manually check spreadsheets for actual decisions"

### Root Problem:
**The graph visualizes structure, not intelligence.**
- Shows WHAT (here are the relationships) but never WHY (this matters because...)
- No risk signals, no trend detection, no actionability
- Designed for looks, not for 6-hour analyst sessions

---

## TRANSFORMATION: Make It Intelligence, Not Just Visualization

### TIER 1: NODE INTELLIGENCE (Make each dot meaningful)

**Current issue**: All nodes are equal. A subsidiary of Apple looks same as a shell company in Mauritius.

**Production standard**: Every node tells a story on hover/click.

```
ON HOVER, show:
├─ Primary facts
│  ├─ Entity name + ticker (if public)
│  ├─ Risk score: 73/100 (color-coded)
│  ├─ Data freshness: "Updated 2h ago"
│  └─ Verification status: "✓ Verified via SEC" or "⚠️ Unverified"
│
├─ Key metrics (change in last 30d)
│  ├─ Transaction volume: +34% (red arrow = spike)
│  ├─ New connections: 3 (in yellow = watch)
│  ├─ Regulatory flags: 1 (AML watch, sanctions proximity)
│  └─ Board changes: 2 new directors
│
└─ Quick actions
   ├─ [Inspect] → Open full entity profile
   ├─ [Compare] → Side-by-side with another entity
   ├─ [Alert] → Get notified of changes
   └─ [Export] → Download entity data + links

VISUAL ENCODING:
├─ Node size = transaction volume (last 90d)
├─ Node glow = risk level
│  ├─ Red glow: 80+ (critical)
│  ├─ Orange glow: 60-79 (high)
│  ├─ Yellow glow: 40-59 (medium)
│  └─ Green glow: <40 (low)
├─ Node shape = entity type
│  ├─ Circle = Corporation
│  ├─ Hexagon = Financial Institution
│  ├─ Triangle = Service Provider
│  ├─ Diamond = Regulatory Body
│  └─ Square = Shell/Holding Company
└─ Node border = regulatory status
   ├─ Solid gold = listed/verified
   ├─ Dashed gray = unverified
   └─ Red X = flagged/sanctioned
```

**Key metric**: When analyst hovers over a node, they should immediately know: "Is this entity important? Is it risky? What changed?"

---

### TIER 2: EDGE INTELLIGENCE (Make connections tell stories)

**Current issue**: All edges look similar. A $10M transaction looks same as $500M.

**Production standard**: Edges encode transaction behavior, recency, and anomalies.

```
EDGE VISUAL ENCODING:
├─ Edge thickness = transaction volume (thicker = more $$$)
│  ├─ 1px: <$10M total
│  ├─ 3px: $10M-$100M
│  ├─ 6px: $100M-$1B
│  └─ 10px: >$1B
│
├─ Edge color = transaction type & direction
│  ├─ Blue: Equity injection (ownership)
│  ├─ Green: Revenue/Trade
│  ├─ Orange: Loan/Debt
│  ├─ Red: Suspicious/Flagged
│  └─ Gray: Inactive (no recent txn)
│
├─ Edge animation = recency
│  ├─ Fast pulse (1 sec): Transaction in last 24h
│  ├─ Slow pulse (3 sec): Transaction in last 7d
│  ├─ Static: Older than 7d
│  └─ Faded: No activity >30d
│
└─ Edge hover tooltip:
   ├─ Relationship type: "Equity injection"
   ├─ Total volume: "$300M (last 12 months)"
   ├─ Transaction count: "47 transfers"
   ├─ Frequency: "2x per month average"
   ├─ Last transaction: "Sept 25, 2026, 14:32 UTC"
   ├─ Anomaly flag: "↑ 156% volume spike vs 6-month avg"
   └─ [View trace] → See full transaction history

FRAUD DETECTION ON EDGES:
├─ Red dotted edge: Circular transactions (A→B→C→A)
├─ Red double-arrow: Contradictory flows (A→B AND B→A, same day)
├─ Red X overlay: Sanctioned counterparty match
└─ Yellow warning: Unusual timing (3am transfer between US/UK)
```

**Key metric**: Clicking an edge should explain: "What money/equity moved? When? Is it normal?"

---

### TIER 3: GRAPH AFFORDANCES (Make navigation actionable)

**Current issue**: Users don't know what to click. The graph is exploratory, not goal-directed.

**Production standard**: Clear workflows for common analyst tasks.

```
INTERACTION PATTERNS:

1️⃣ FOCUS MODE (Click a node)
   ├─ Highlight selected node in bold
   ├─ Ghost all unrelated nodes (30% opacity)
   ├─ Brighten incoming edges (suppliers, investors)
   ├─ Brighten outgoing edges (customers, investments)
   ├─ Show edge labels on demand (hover to see amounts)
   └─ Status: "Viewing Apple Inc. + 1-hop neighborhood"

2️⃣ TRACE MODE (Click an edge)
   ├─ Highlight the transaction sequence
   ├─ Show intermediate nodes in path
   ├─ Overlay timeline of transfers
   ├─ Flag any anomalies in chain
   └─ Breadcrumb: "BlackRock → Apple → Subsidiary → Mauritius Corp"

3️⃣ COMPARE MODE (Shift+click second node)
   ├─ Open split panel (left entity / right entity)
   ├─ Highlight differences in red
   ├─ Show common counterparties
   ├─ Compare risk scores side-by-side
   └─ Stat: "6 shared connections, 2 high-risk"

4️⃣ FILTER MODE (Use sidebar)
   ├─ Toggle edge types: [ ] Equity [ ] Trade [ ] Loans [ ] Other
   ├─ Risk threshold: [Low ————— High] (only show >60/100)
   ├─ Time range: [Last 90 days ▼]
   ├─ Entity type: [ ] Corporations [ ] Banks [ ] Regulators
   ├─ Geography: [Select jurisdictions…]
   ├─ Activity: [Only active in last 30d] [Toggle]
   └─ Result: "Showing 9 of 27 nodes (18 filtered out)"

5️⃣ DRILL-DOWN (Double-click node)
   ├─ Open entity detail modal
   ├─ Show: Ownership tree, transaction history, regulatory status, news
   ├─ Allow inline research (click related entity → update graph)
   └─ Keep graph in background (don't navigate away)

6️⃣ CONTEXT MENU (Right-click)
   ├─ [Inspect entity] → Profile
   ├─ [View all transactions] → List view
   ├─ [Flag for review] → Add to watchlist
   ├─ [Create alert] → Notify on changes
   ├─ [Export subgraph] → PNG/JSON
   ├─ [Find counterparties] → Show what else connects here
   └─ [Timeline view] → Animate network over time

7️⃣ KEYBOARD SHORTCUTS
   ├─ G = toggle fullscreen
   ├─ F = focus selected node
   ├─ C = compare mode
   ├─ T = timeline view
   ├─ / = search
   ├─ ← → = pan
   ├─ +/- = zoom
   ├─ Space = center on selected
   └─ ? = show help
```

---

### TIER 4: CONTEXT PANEL (Right side currently useless)

**Current issue**: Shows basic facts anyone can Google. No intelligence.

**Production standard**: Real-time risk intelligence for the selected entity.

```
REDESIGNED ENTITY INTELLIGENCE PANEL:

┌─────────────────────────────────────────┐
│ ENTITY INTELLIGENCE: APPLE INC.         │
├─────────────────────────────────────────┤
│
│ RISK PROFILE
│ ████████░░░░░ 73/100 (HIGH)
│ Updated 2 hours ago from SEC, NewsAPI, Blockchain
│
│ RISK DRIVERS (Click to expand)
│ ├─ Regulatory: US DOJ antitrust investigation (+25pts)
│ ├─ Financial: Revenue ↓ 8% YoY (-10pts)
│ ├─ Counterparty: 3 suppliers in high-risk jurisdictions (+15pts)
│ ├─ Transaction: $2.3B outflow to Cayman Islands entity (⚠️ +20pts)
│ └─ Reputational: #TechLayoffs mentions ↑ 45% vs avg (-5pts)
│
│ OWNERSHIP TREE
│ Apple Inc.
│ ├─ 51% BlackRock Iridian
│ ├─ 8% Vanguard
│ ├─ 3% State Street
│ └─ 38% Other / Retail
│ [Expand] to show 3 layers deep
│
│ BOARD & KEY PEOPLE
│ ├─ CEO: Tim Cook (tenure: 13y)
│ ├─ CFO: Kevan Parekh (tenure: new, joined Sept 2024) ⚠️
│ ├─ 7 board members
│ └─ [View full org chart]
│
│ RECENT SIGNALS (Last 7 days)
│ ├─ ⚠️ SEC filing: 10-Q (3 days ago)
│ ├─ 📰 News: "Apple faces China tariffs" (2 days ago)
│ ├─ 💰 Transaction: $500M to subsidiary in Ireland (yesterday)
│ ├─ 👥 Executive change: CFO hired (1 day ago)
│ └─ 🚨 Alert: High-risk entity added as supplier (6 hours ago)
│
│ CONNECTIONS
│ ├─ Suppliers: 1,247 (312 flagged)
│ ├─ Partners: 89 (2 high-risk)
│ ├─ Investors: 12 (all major: Berkshire, etc.)
│ ├─ Regulators: 8 (SEC, DOJ, FTC, etc.)
│ └─ Competitors: 23 (Microsoft, Google, Samsung)
│
│ TRANSACTIONS (Last 90 days)
│ Volume: $34.2B (↑23% vs prior period)
│ [View ledger] [Export CSV]
│
│ ALERTS & ACTIONS
│ ├─ [⭐] Watch for 30 days
│ ├─ [🔔] Notify on board changes
│ ├─ [📊] Compare with Microsoft
│ ├─ [📈] Add to dashboard widget
│ └─ [📧] Share with team
│
└─────────────────────────────────────────┘
```

**Key metric**: Analyst should need <5 seconds to decide: "This is a buy-risk / sell-opportunity / monitor-flag"

---

### TIER 5: ANALYTICS WIDGETS (Above the graph)

**Current issue**: Header shows market data unrelated to company network. Cluttered.

**Production standard**: KPIs that summarize the network insight.

```
DASHBOARD KPI ROW (Replace market data):

┌──────────────┬──────────────┬──────────────┬──────────────┐
│ HIGH-RISK    │ NEW FLOWS    │ UNUSUAL      │ VERIFIED     │
│ ENTITIES     │ (7d)         │ PATTERNS     │ STATUS       │
│              │              │              │              │
│     4        │     12       │      2       │    78%       │
│ ↑ 1 new      │ ↑ 8 vs avg   │ ↑ 1 flagged  │ ↓ 2% alerts  │
│              │              │              │              │
│ [View list]  │ [View detail]│ [Investigate]│ [Audit log]  │
└──────────────┴──────────────┴──────────────┴──────────────┘

EXPLANATION:
- HIGH-RISK ENTITIES: Count of nodes with risk >70/100, delta from yesterday
- NEW FLOWS: Transactions in last 7 days, flagged if anomalous
- UNUSUAL PATTERNS: Circular flows, sanctioned counterparties, timing anomalies
- VERIFIED STATUS: % of entities with verified data sources, % with open alerts
```

---

### TIER 6: SEARCH & DISCOVERY (Currently missing)

**Current issue**: No way to ask questions. Graph is static.

**Production standard**: Natural language + structured search.

```
SEARCH BAR EXAMPLES (with autocomplete):

✓ "Show me all subsidiaries of Apple"
  → Filters graph to direct children, highlights in yellow

✓ "Find circular transactions in last 30 days"
  → Red dotted edges appear, highlights A→B→C→A paths

✓ "High-risk suppliers to tech companies"
  → Filters to nodes: [Entity type=Supplier] [Industry=Tech] [Risk>70]

✓ "Compare Apple vs Microsoft by jurisdiction exposure"
  → Opens split panel, shows geo distribution

✓ "What changed in the Apple network in the last 7 days?"
  → Highlights new edges (green), removed edges (red), changed risk scores (animated)

✓ "Alert me when any Apple subsidiary moves >$100M"
  → Creates rule, shows active in UI

✓ "Show me all entities connected to this transaction"
  → Clicks edge, traces path, shows all participating entities

BACKEND SUPPORT:
├─ Graph query DSL (Cypher/Gremlin-like)
├─ NLP parser → structured query
├─ Query templates for common analyst questions
└─ Save searches for reuse
```

---

### TIER 7: TIME DIMENSION (Currently static)

**Current issue**: Shows a snapshot. No historical context. Is this network stable or changing?

**Production standard**: Show how the network evolves.

```
TIMELINE CONTROLS (Below graph):

[●────────────────────────●] Sept 2024 to Sept 2026
                          now

Features:
├─ Play button → Animate 24 months in 30 seconds
├─ Nodes fade in/out as relationships form
├─ Edge thickness changes show transaction volume over time
├─ Hover dates show snapshot at that point
├─ Flag key moments: "IPO", "Acquisition", "Sanctions added", "Leadership change"

QUESTIONS IT ANSWERS:
├─ When did Apple acquire that company?
├─ Did risk score change after that news event?
├─ When did this subsidiary become active?
├─ How did the board composition change?
└─ What triggered the transaction spike last month?
```

---

## IMPLEMENTATION CHECKLIST: From Dumb Graph to Smart Platform

### PHASE 1: NODE & EDGE INTELLIGENCE (Week 1-2)
- [ ] Add risk scoring model to every node (+ explain drivers)
- [ ] Encode edge properties: thickness, color, animation
- [ ] Rich hover tooltips for both
- [ ] Visual feedback on hover (highlight incoming/outgoing)

### PHASE 2: INTERACTION & FILTERING (Week 3)
- [ ] Focus mode (click node → highlight neighborhood)
- [ ] Trace mode (click edge → show path)
- [ ] Filter sidebar (entity type, risk range, time, geography)
- [ ] Fullscreen toggle, zoom/pan, keyboard shortcuts

### PHASE 3: ENTITY INTELLIGENCE PANEL (Week 4)
- [ ] Replace current right panel with real intelligence
- [ ] Add risk driver breakdown (why is score 73?)
- [ ] Recent signals feed (news, filings, transactions, personnel)
- [ ] Quick actions (watchlist, alerts, export, compare)

### PHASE 4: SEARCH & DISCOVERY (Week 5)
- [ ] Search bar with autocomplete
- [ ] Predefined queries (common analyst workflows)
- [ ] NLP parser for natural language
- [ ] Save search templates

### PHASE 5: ANALYTICS KPIs (Week 6)
- [ ] Replace market data header with network intelligence
- [ ] Show health metrics (high-risk count, new flows, anomalies, verified %)
- [ ] Quick navigation to lists (click KPI → see entities)

### PHASE 6: TIME DIMENSION (Week 7)
- [ ] Timeline slider (24-month historical view)
- [ ] Animate network evolution
- [ ] Key events overlay (IPO, acquisition, sanctions)
- [ ] Snapshot comparison tool

### PHASE 7: TESTING & REFINEMENT (Week 8)
- [ ] Usability testing with real analysts
- [ ] Performance optimization (graph with 10K+ nodes)
- [ ] Accessibility audit (WCAG 2.1 AA)
- [ ] Documentation & training

---

## METRICS: How to Know It's Working

### Analyst Productivity:
- Time to decision (before: 15 min to analyze one entity, after: <2 min)
- Queries per session (before: manual search, after: 10+ natural language queries)
- Alerts acted on (before: 10% of alerts reviewed, after: 80%+)

### Data Quality:
- Verification rate (% entities with 2+ data sources)
- Freshness (% updated in last 24h)
- False positive rate on anomaly detection

### Platform Health:
- Graph query latency (<200ms for filter/search)
- Time to first insight (<5 sec after opening entity)
- Adoption rate (% of analysts using search vs. manual scroll)

---

## The Difference:

| Aspect | Current (Dumb) | Production (Smart) |
|--------|---|---|
| **Node click** | Shows Wikipedia-like facts | Explains risk + recent changes + next action |
| **Edge meaning** | Pretty line | Tells story of relationship: volume, recency, anomalies |
| **Graph use case** | "Show me the structure" | "Find high-risk entities, trace suspicious flows, predict next move" |
| **Analysis time** | 15-30 min per entity | 2-5 min with alerts |
| **Actionability** | Zero (then open Excel) | 90% of decisions made in dashboard |
| **ROI** | Looks cool in pitch deck | Saves analyst 20 hours/week |

---

## One-Liner:
**Transform the graph from "here's what connects to what" to "here's what you should care about and why."**
