# Dashboard Intelligence Transformation — Implementation Checklist

Use this checklist to track progress from "dumb visualization" to "smart intelligence platform."

---

## ✅ PHASE 1: NODE INTELLIGENCE (Week 1-2)

### Risk Scoring Model
- [ ] Regulatory risk scorer
  - [ ] Query SEC database (EDGAR filings, investigations)
  - [ ] Query sanctions lists (OFAC, UN, FATF)
  - [ ] Score by jurisdiction risk tier
  - [ ] Detect active investigations, lawsuits
- [ ] Financial risk scorer
  - [ ] Pull revenue, net income, debt-to-equity
  - [ ] Detect YoY changes (revenue decline, rising debt)
  - [ ] Score based on financial health
- [ ] Counterparty risk scorer
  - [ ] Identify high-risk suppliers/partners
  - [ ] Detect sanctions proximity (path to sanctioned entity)
  - [ ] Flag unknown counterparties
- [ ] Transaction risk scorer
  - [ ] Detect volume spikes (>2 std devs from mean)
  - [ ] Detect circular flows (A→B→C→A)
  - [ ] Detect unusual timing (3am transfers between zones)
- [ ] Reputational risk scorer
  - [ ] Ingest news sentiment (NewsAPI, Bloomberg)
  - [ ] Count negative mentions (last 7d, 30d, 90d)
  - [ ] Score based on sentiment trend

### Model Integration
- [ ] Risk score model API endpoint (GET /api/entity/{id}/risk)
- [ ] Risk drivers breakdown (POST /api/entity/{id}/risk/explain)
- [ ] Cache scores in Redis (update hourly)
- [ ] Log all scoring inputs (audit trail)

### Testing
- [ ] Unit tests for each scorer (5+ test cases per module)
- [ ] Backtest on 100 known entities (vs. manual ground truth)
- [ ] Verify false positive rate <5%
- [ ] Verify confidence scores calibrate well (70-score should be ~70% likely to be high-risk)

**Deliverable**: Risk scores showing in graph node tooltips

---

## ✅ PHASE 2: EDGE INTELLIGENCE & VISUAL ENCODING (Week 3)

### Edge Properties
- [ ] Edge thickness by transaction volume
  - [ ] <$10M = 1px
  - [ ] $10M-$100M = 3px
  - [ ] $100M-$1B = 6px
  - [ ] >$1B = 10px
- [ ] Edge color by transaction type
  - [ ] Blue = Equity injection
  - [ ] Green = Revenue/Trade
  - [ ] Orange = Loan/Debt
  - [ ] Red = Flagged/Suspicious
  - [ ] Gray = Inactive (>30d no txn)
- [ ] Edge animation by recency
  - [ ] Fast pulse (1s) = txn in last 24h
  - [ ] Slow pulse (3s) = txn in last 7d
  - [ ] Static = older than 7d
  - [ ] Faded = no activity >30d
- [ ] Edge anomaly indicators
  - [ ] Red dashed = Circular transaction
  - [ ] Red double-arrow = Contradictory flows
  - [ ] Red X overlay = Sanctioned counterparty
  - [ ] Yellow warning = Unusual timing

### Graph Rendering
- [ ] D3.js or Vis.js integration
- [ ] SVG/WebGL graph with >10K nodes support
- [ ] Node size by transaction volume (90d)
- [ ] Node glow/border by risk level
- [ ] Node shape by entity type (circle, hexagon, triangle, diamond, square)
- [ ] Smooth zoom/pan with hardware acceleration

### Interactive Features
- [ ] Hover highlights incoming/outgoing edges
- [ ] Click selects node + ghosts unrelated edges (30% opacity)
- [ ] Double-click opens entity detail panel
- [ ] Right-click context menu (Inspect, Compare, Alert, Export)

### Tooltips (Rich Hover)
- [ ] Node hover shows:
  - Risk score + color
  - Volume (90d), transaction count
  - Last transaction date
  - Data freshness + sources
  - Verification status
  - Quick action buttons (Inspect, Compare, Alert)
- [ ] Edge hover shows:
  - Relationship type + amount total
  - Transaction count + frequency
  - Last transaction date + time
  - Anomaly flags (if any)
  - [View trace] button

**Deliverable**: Graph renders with intelligent visual encoding + rich tooltips

---

## ✅ PHASE 3: ENTITY INTELLIGENCE PANEL (Week 4)

### Risk Card
- [ ] Risk score display (gauge 0-100, color-coded)
- [ ] Risk drivers breakdown (expandable details)
  - [ ] Show each driver: name, points, explanation, confidence, sources
  - [ ] Highlight top 3 drivers
  - [ ] Show how score was computed (50 baseline + sum of drivers)

### Recent Signals Section
- [ ] Display 7 recent events:
  - [ ] SEC filings (date, type)
  - [ ] News mentions (date, sentiment)
  - [ ] Transaction alerts (date, amount, flag)
  - [ ] Executive changes (date, name, previous role)
  - [ ] Regulatory alerts (date, type)
  - [ ] Supplier/partner changes
  - [ ] Risk score changes
- [ ] Each signal has icon, timestamp, detail, click-through link

### Ownership Tree
- [ ] Show top shareholders/investors
- [ ] Show ownership %
- [ ] [Expand] to show 3 layers deep
- [ ] Color-code by ownership threshold (>50%, >10%, <10%)

### Board & Key People
- [ ] List CEO, CFO, main executives (with tenure)
- [ ] Flag recent changes (⚠️ icon for <6 months)
- [ ] Show previous companies (for background context)
- [ ] [View full org chart] link

### Connections Summary
- [ ] Count of suppliers, partners, investors, regulators, competitors
- [ ] [View full list] links for each category
- [ ] Flag counts (e.g., "312 suppliers, 47 flagged")

### Quick Actions
- [ ] [⭐ Watchlist] — Add/remove from watchlist
- [ ] [🔔 Alerts] — Set up monitoring for changes
- [ ] [⇄ Compare] — Open comparison modal with another entity
- [ ] [📊 Export] — Download entity data + links
- [ ] [📈 Add to dashboard] — Pin to personal widget

### Technical
- [ ] API endpoint: GET /api/entity/{id}/intelligence
- [ ] Real-time updates via WebSocket
- [ ] Caching with 5-minute TTL
- [ ] Responsive layout (desktop, tablet, mobile)

**Deliverable**: Right panel shows rich entity intelligence + risk drivers

---

## ✅ PHASE 4: FILTERING & INTERACTION (Week 5)

### Filter Sidebar
- [ ] Entity Type filter (checkboxes)
  - [ ] Corporations, Banks, Funds, Regulators, Shell companies
- [ ] Risk Score filter (range slider)
  - [ ] Show count of entities at each risk level
- [ ] Time Range (dropdown)
  - [ ] Last 7 days, Last 30 days, Last 90 days, All time
- [ ] Jurisdiction (multi-select dropdown)
  - [ ] Searchable list of countries
  - [ ] Show flags next to country names
- [ ] Activity (checkboxes)
  - [ ] Only active in last 7d
  - [ ] Only with alerts
- [ ] Transaction Volume (range slider)
  - [ ] $0M-$10M, $10M-$100M, $100M-$1B, >$1B
- [ ] Data Quality (range slider)
  - [ ] Show "% verified" for each entity

### Filter Results Display
- [ ] Show: "Showing X of Y nodes (Z filtered out)"
- [ ] Show filter badge pills (blue bg, close button)
- [ ] [Clear all] button to reset
- [ ] Results update in real-time as filters change

### Interaction Modes
- [ ] **Focus Mode** (click node)
  - [ ] Highlight selected node in bold
  - [ ] Ghost unrelated nodes (30% opacity)
  - [ ] Brighten incoming/outgoing edges
  - [ ] Show 1-hop neighborhood only
- [ ] **Trace Mode** (click edge)
  - [ ] Highlight transaction path
  - [ ] Show intermediate nodes
  - [ ] Display breadcrumb: "Source → A → B → Destination"
  - [ ] List all steps with amounts
- [ ] **Compare Mode** (Shift+click second node)
  - [ ] Open split panel
  - [ ] Show entity A on left, B on right
  - [ ] Highlight differences in red
  - [ ] Show common counterparties
  - [ ] Compare risk scores

### Keyboard Shortcuts
- [ ] G = Toggle fullscreen
- [ ] F = Focus selected node
- [ ] C = Compare mode
- [ ] T = Timeline view
- [ ] / = Focus search
- [ ] ← → = Pan
- [ ] +/- = Zoom
- [ ] Space = Center on selected
- [ ] Esc = Deselect / close modal
- [ ] ? = Show help overlay

**Deliverable**: Filter sidebar + focus/trace/compare modes working

---

## ✅ PHASE 5: SEARCH & DISCOVERY (Week 6)

### Search Box
- [ ] Global search (Cmd+K / Ctrl+K)
- [ ] Autocomplete with entity suggestions
- [ ] Show recent searches (localStorage)
- [ ] Keyboard navigation (↑↓ select, Enter go)

### Query Types
- [ ] **Entity search**: "Apple", "JPMorgan", "APPL"
  - [ ] Exact match + fuzzy match
  - [ ] Rank by market cap + recent activity
- [ ] **Transaction search**: "2026-09-28 JPM", "$500M"
  - [ ] Filter transactions by date, amount, entity
- [ ] **Relationship queries**:
  - [ ] "Show Apple subsidiaries"
  - [ ] "Find circular transactions in last 30 days"
  - [ ] "High-risk suppliers to tech companies"
  - [ ] "Compare Apple vs Microsoft by jurisdiction"

### NLP Parser
- [ ] Convert natural language → structured query
- [ ] Handle 10+ common query templates
- [ ] Fallback to keyword search if parse fails
- [ ] Log queries for analytics

### Query Templates
- [ ] "Show all subsidiaries of [Company]"
- [ ] "Find circular transactions in last [timeframe]"
- [ ] "High-risk [counterparty type] to [industry]"
- [ ] "Compare [Entity A] vs [Entity B] by [dimension]"
- [ ] "What changed in [Company]'s network this [timeframe]?"
- [ ] "Alert me when [Entity] transacts >$[amount]"
- [ ] "Show me all entities connected to [Entity] within [N] hops"

### Results Display
- [ ] Show results as they arrive (streaming)
- [ ] Group by type (Entities / Transactions / Alerts / Relationships)
- [ ] Show result count: "Found 234 matches"
- [ ] Click result → Navigate to entity / highlight on graph

### Saved Searches
- [ ] [Save this search] button (creates reusable query)
- [ ] Access from sidebar (Recent searches section)
- [ ] Edit/delete saved searches

**Deliverable**: Search bar with NLP + query templates working

---

## ✅ PHASE 6: ANALYTICS DASHBOARD (Week 7)

### KPI Row (Replace market data header)
Replace the current market data ticker with network intelligence KPIs:

- [ ] **High-Risk Entities**
  - [ ] Count of nodes with risk >70/100
  - [ ] Delta from yesterday (↑1 new)
  - [ ] [View list] button
- [ ] **New Flows (7d)**
  - [ ] Count of transactions in last 7d
  - [ ] Delta vs 7d average
  - [ ] [View detail] button
- [ ] **Unusual Patterns**
  - [ ] Count of flagged anomalies (circular, timing, volume)
  - [ ] [Investigate] button
- [ ] **Verified Status**
  - [ ] % of entities with 2+ verified sources
  - [ ] Count of open alerts
  - [ ] [Audit log] button

### Time Series Charts
- [ ] **Risk Score Distribution** (histogram)
  - [ ] Show bins: <40 (low), 40-60 (medium), 60-80 (high), 80+ (critical)
  - [ ] Update as user filters
- [ ] **Transaction Volume Over Time** (line chart)
  - [ ] Last 90 days, rolling average
  - [ ] Flag spikes/dips
- [ ] **Entity Activity Heatmap** (matrix)
  - [ ] Rows = entities, cols = days (last 30)
  - [ ] Color = activity level (green=active, gray=quiet)

### Alerts Panel
- [ ] List of active alerts (last 24h, last 7d, all)
- [ ] Each alert: severity badge, entity, type, timestamp, [Dismiss], [Investigate], [Escalate]
- [ ] Sort by severity, time, entity name

**Deliverable**: KPI row + time-series charts visible on dashboard

---

## ✅ PHASE 7: TIMELINE VIEW (Week 8)

### Timeline Slider
- [ ] Date range: Sept 2024 → Sept 2026 (or user-configurable)
- [ ] Play button → Animate 24 months in 30 seconds
- [ ] Pause/resume controls
- [ ] Speed controls (0.5x, 1x, 2x, 4x)
- [ ] Scrubber to jump to specific date

### Timeline Visualization
- [ ] Nodes fade in/out as relationships form/dissolve
- [ ] Edge thickness changes show transaction volume over time
- [ ] Hover dates to see snapshot at that point
- [ ] Flag key moments (IPO, Acquisition, Sanctions added, Leadership change)

### Event Markers
- [ ] Display events on timeline:
  - [ ] IPO dates
  - [ ] M&A transactions
  - [ ] Regulatory actions
  - [ ] Board changes
  - [ ] Risk score changes (>10 point swing)
- [ ] Color-code events (blue=acquisition, red=regulatory, etc.)

### Snapshot Comparison
- [ ] Select two dates → Compare network at those times
- [ ] Show: Which nodes existed then? Which relationships?
- [ ] Highlight changes (new edges in green, removed in red)

### Temporal Metrics
- [ ] Show metrics at selected date:
  - [ ] Network size (node count)
  - [ ] Edge count
  - [ ] Average risk score
  - [ ] Transaction volume
  - [ ] Active entities count

**Deliverable**: Timeline slider working, network animates over time

---

## ✅ PHASE 8: TESTING & OPTIMIZATION (Week 9)

### Performance Testing
- [ ] Graph rendering <500ms for 10K nodes ✓
- [ ] Risk score computation <200ms per entity ✓
- [ ] Search results <500ms for 1M entities ✓
- [ ] WebSocket updates <100ms latency ✓
- [ ] Page load time <3 seconds ✓

### Data Quality Testing
- [ ] Risk score model backtest (vs. known entities)
  - [ ] Apple (should be low-risk): <30/100 ✓
  - [ ] Shell company (should be high-risk): >70/100 ✓
  - [ ] Sanctioned entity: =100/100 ✓
- [ ] False positive rate <5% for anomalies ✓
- [ ] Confidence calibration (70-score ≈ 70% likely) ✓

### Usability Testing
- [ ] New analyst can find high-risk entity in <2 min ✓
- [ ] Analyst can trace suspicious transaction in <1 min ✓
- [ ] 90%+ understand risk drivers on first hover ✓
- [ ] 80%+ prefer dashboard to spreadsheets ✓

### Accessibility Audit
- [ ] WCAG 2.1 AA compliance ✓
- [ ] All interactive elements keyboard-accessible ✓
- [ ] Screen reader support (alt text, aria labels) ✓
- [ ] Color contrast >4.5:1 for text ✓

### Security Audit
- [ ] All data encrypted in transit (TLS) ✓
- [ ] Role-based access control (analyst vs compliance vs exec) ✓
- [ ] Audit logging of all queries ✓
- [ ] No PII in logs or exports ✓

### Documentation
- [ ] API documentation (OpenAPI/Swagger) ✓
- [ ] Component library (Storybook) ✓
- [ ] Risk model explanation ✓
- [ ] User guide (search, filters, alerts) ✓

**Deliverable**: All systems tested, production-ready

---

## ✅ POST-LAUNCH

### Week 1: Monitor & Stabilize
- [ ] Daily: Check system health, review alerts
- [ ] Track: Time-to-decision, alert review rate, analyst feedback
- [ ] Fix: Any critical bugs same-day
- [ ] Measure: Baseline metrics (before vs. after)

### Week 2-4: Gather Feedback
- [ ] Analyst interviews (1-on-1, 15 min each)
- [ ] Usage analytics (which features used most?)
- [ ] Performance monitoring (latency, errors)
- [ ] Plan Q2 features based on feedback

### Ongoing
- [ ] Update risk model quarterly (regulatory changes, new data sources)
- [ ] Expand anomaly detection (new patterns learned)
- [ ] Scale infrastructure (as entity count grows)
- [ ] Quarterly: Review metrics, report to stakeholders

---

## SUCCESS METRICS

| Metric | Before | Target | Status |
|--------|--------|--------|--------|
| Time-to-decision per entity | 15-30 min | 2-5 min | ○ |
| Alert review rate | 10% | 80%+ | ○ |
| Analysis in dashboard | 0% | 90%+ | ○ |
| Analyst satisfaction | "Pretty" | "Can't live without" | ○ |
| False positive rate (anomalies) | Unknown | <5% | ○ |
| Graph rendering latency | N/A | <500ms @ 10K nodes | ○ |
| Search latency | N/A | <500ms @ 1M entities | ○ |

---

## Files to Create/Update

**Frontend:**
- [ ] `src/components/Graph.tsx` — Graph canvas with D3/Vis
- [ ] `src/components/EntityPanel.tsx` — Right-side intelligence panel
- [ ] `src/components/FilterSidebar.tsx` — Filter controls
- [ ] `src/components/SearchBox.tsx` — Global search
- [ ] `src/components/TimelineSlider.tsx` — Timeline control
- [ ] `src/hooks/useGraph.ts` — Graph state management
- [ ] `src/styles/dashboard.css` — Styling system

**Backend (Python FastAPI):**
- [ ] `risk_scorer.py` — Risk scoring model
- [ ] `entity_service.py` — Entity queries + enrichment
- [ ] `transaction_service.py` — Transaction analysis
- [ ] `anomaly_detector.py` — Circular flows, volume spikes, etc.
- [ ] `search_service.py` — NLP + search
- [ ] `routes/entity.py` — /api/entity endpoints
- [ ] `routes/graph.py` — /api/graph endpoints
- [ ] `routes/search.py` — /api/search endpoints

**Data:**
- [ ] `migrations/001_risk_scores.sql` — Add risk_score table
- [ ] `migrations/002_alerts.sql` — Add alerts table
- [ ] `migrations/003_audit_log.sql` — Add audit logging

**Tests:**
- [ ] `tests/test_risk_scorer.py` — Unit tests for risk model
- [ ] `tests/test_anomaly_detector.py` — Anomaly detection tests
- [ ] `tests/test_integration.py` — End-to-end tests

---

## Questions for the Team

1. **Data sources**: Where do you pull entity data? (SEC EDGAR, Crunchbase, Bloomberg, proprietary)
2. **Risk factors**: What factors matter most to compliance? (Regulatory flags, AML watch lists, transaction anomalies, board changes)
3. **Anomalies**: Which patterns should we detect? (Circular flows, sanctions proximity, volume spikes, timing anomalies)
4. **Analyst workflow**: What's the #1 task they spend most time on? (Usually: "Is this entity high-risk?")
5. **Success metric**: What would make analysts say "I use this every day"?

---

## Timeline

**Week 1-2**: Risk model + data enrichment
**Week 3**: Graph visual encoding + tooltips
**Week 4**: Entity intelligence panel
**Week 5**: Filtering + focus/trace/compare modes
**Week 6**: Search + NLP
**Week 7**: Analytics KPIs + timeline
**Week 8**: Testing + optimization
**Launch**: Production deployment + analyst training

**Total**: 8 weeks from "dumb graph" to "smart platform"

---

## Estimation (Person-Hours)

| Phase | Frontend | Backend | Testing | Total |
|-------|----------|---------|---------|-------|
| 1 | 0 | 120 | 20 | 140 |
| 2 | 80 | 20 | 20 | 120 |
| 3 | 40 | 20 | 10 | 70 |
| 4 | 60 | 40 | 15 | 115 |
| 5 | 80 | 60 | 20 | 160 |
| 6 | 60 | 100 | 20 | 180 |
| 7 | 40 | 40 | 20 | 100 |
| 8 | 20 | 20 | 60 | 100 |
| **Total** | **380** | **400** | **185** | **965** |

**Team size**: 3-4 engineers (2 full-stack, 1 backend specialist, 1 QA)
**Timeline**: 8 weeks (2 weeks per phase with 4-person team, parallel work)

---

## Done! 🚀

Once all checkboxes are checked, you have a production-grade financial intelligence platform.
