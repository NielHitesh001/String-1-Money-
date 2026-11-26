# Technical Implementation: From Visualization to Intelligence Platform

## ARCHITECTURE OVERVIEW

```
┌─────────────────────────────────────────────────────────┐
│  FRONTEND LAYER (React + D3.js/Vis.js)                  │
│  ├─ Graph Canvas (SVG/WebGL)                            │
│  ├─ Entity Intelligence Panel (Real-time updates)       │
│  ├─ Search + Filter Engine                             │
│  └─ Timeline Slider                                     │
└────────────┬─────────────────────────────────────────────┘
             │
┌────────────▼─────────────────────────────────────────────┐
│  API GATEWAY / BFF (Node.js/Python)                      │
│  ├─ Graph query builder (Cypher DSL)                    │
│  ├─ NLP parser (entity → structured query)              │
│  ├─ Risk score aggregator                               │
│  ├─ Search indexer (Elasticsearch)                      │
│  └─ Real-time alerts (WebSocket)                        │
└────────────┬─────────────────────────────────────────────┘
             │
┌────────────▼─────────────────────────────────────────────┐
│  DATA LAYER                                              │
│  ├─ Graph DB: Neo4j (entity + relationships)            │
│  ├─ Time-Series: ClickHouse (transactions + metrics)    │
│  ├─ Search: Elasticsearch (full-text + facets)          │
│  ├─ Cache: Redis (hot data, risk scores)                │
│  └─ Blob: S3 (exports, audit logs)                      │
└─────────────────────────────────────────────────────────┘
```

---

## DATA MODEL: The Intelligence Schema

### Node Properties (Neo4j)

```cypher
// Core node type
(:Entity {
  id: "AAPL",
  type: "Corporation",                    // {Corporation, Bank, Fund, Shell, Regulator}
  name: "Apple Inc.",
  ticker: "AAPL",
  jurisdiction: "US",
  industry: ["technology", "consumer_electronics"],
  
  // Risk scoring
  risk_score: 73,                         // 0-100
  risk_drivers: {
    regulatory: 25,                       // Points contributed
    financial: -10,
    counterparty: 15,
    transaction: 20,
    reputational: -5
  },
  risk_last_updated: "2026-09-27T14:32Z",
  risk_confidence: 0.87,                  // How sure are we?
  
  // Data quality
  verification_sources: ["SEC", "Bloomberg", "CIQ"],
  verification_count: 3,
  data_freshness: "2026-09-27T14:32Z",
  
  // Metadata
  created_at: "2024-01-15T10:00Z",
  updated_at: "2026-09-27T14:32Z",
  last_transaction: "2026-09-27T12:15Z",
  transaction_count_90d: 487,
  transaction_volume_90d: 34200000000      // USD
})

// Linked intelligence
(:Entity)-[:HAS_ALERT {
  type: "HIGH_RISK",                      // {HIGH_RISK, UNUSUAL_ACTIVITY, BOARD_CHANGE, SANCTIONS}
  severity: "critical",                   // {info, warning, critical}
  message: "CFO changed, unknown background",
  created_at: "2026-09-27T14:00Z",
  expires_at: "2026-10-04T14:00Z"
}]-(:Alert)

(:Entity)-[:HAS_EXECUTIVE {
  title: "CEO",
  tenure_years: 13,
  is_new: false,
  background: "Operations specialist",
  previous_companies: ["Compaq", "Dixons", "Intelligent Electronics"]
}]-(:Person)
```

### Edge Properties (Relationships)

```cypher
// Equity relationship
(:Entity)-[:OWNS_EQUITY {
  ownership_percent: 51.2,
  acquisition_date: "2020-03-15",
  valuation: 2500000000,
  direct_or_indirect: "direct",
  
  // Temporal data
  event_history: [
    {date: "2020-03-15", type: "acquisition", amount: 2500000000},
    {date: "2022-01-20", type: "stake_increase", amount: 300000000},
    {date: "2024-06-10", type: "dividend", amount: 150000000}
  ],
  
  // Risk/anomaly
  is_flagged: false,
  flag_reason: null,
  transaction_frequency: "2 per month"
}]->(Subsidiary)

// Transaction relationship
(:Entity)-[:TRANSACTED_WITH {
  direction: "outbound",                  // {inbound, outbound, bidirectional}
  type: "payment",                        // {payment, transfer, dividend, loan}
  amount_total: 500000000,
  amount_recent: 45000000,
  amount_recent_date: "2026-09-27T12:15Z",
  transaction_count: 34,
  frequency: "daily",
  is_anomaly: true,                       // Volume spike detected
  anomaly_zscore: 3.2,                    // # of std devs from mean
  anomaly_message: "156% above 6-month average"
}]->(Entity)
```

### Time-Series Data (ClickHouse)

```sql
-- Transaction fact table
CREATE TABLE transactions (
  timestamp DateTime,
  source_entity_id String,
  destination_entity_id String,
  transaction_type Enum8('payment', 'transfer', 'dividend', 'loan'),
  amount Decimal64(2),
  currency String,
  route Array(String),                  -- Path through intermediaries
  
  -- Risk tagging
  is_circular_flow UInt8,                -- Detected loop?
  counterparties_flagged Array(String),  -- Sanctioned/high-risk participants
  is_anomalous UInt8,                    -- Unusual for this pair/time?
  
  -- Source data
  source String,                         -- 'SWIFT', 'blockchain', 'proprietary', 'news'
  confidence_score Float32,              -- 0-1
  
  -- Audit
  ingestion_timestamp DateTime,
  data_version String
)
ENGINE = MergeTree()
ORDER BY (timestamp, source_entity_id, destination_entity_id)
PARTITION BY toYYYYMM(timestamp)

-- Entity metric time-series
CREATE TABLE entity_metrics_timeseries (
  timestamp DateTime,
  entity_id String,
  
  -- Aggregates (updated hourly)
  transaction_volume_24h Decimal64(2),
  transaction_volume_7d Decimal64(2),
  transaction_volume_30d Decimal64(2),
  transaction_count_24h UInt32,
  
  -- Risk trend
  risk_score Float32,
  risk_score_prev_day Float32,
  risk_score_prev_week Float32,
  
  -- Activity
  is_active UInt8,                       -- Txn in last 7d?
  days_since_last_txn UInt16,
  
  -- News/events
  mentions_sentiment String,             -- {positive, neutral, negative}
  mentions_count_24h UInt16
)
ENGINE = MergeTree()
ORDER BY (timestamp, entity_id)
PARTITION BY toYYYYMM(timestamp)
```

---

## FRONTEND: The Intelligence View

### Component 1: Graph Canvas with Intelligence

```typescript
// Graph.tsx
import * as d3 from 'd3';
import { useQuery } from '@tanstack/react-query';

interface Node {
  id: string;
  name: string;
  risk_score: number;
  risk_drivers: Record<string, number>;
  type: string;
  transaction_volume_90d: number;
  is_flagged: boolean;
  data_freshness: string;
}

interface Edge {
  source: string;
  target: string;
  type: 'owns_equity' | 'transacted_with' | 'has_executive';
  amount_total: number;
  is_anomalous: boolean;
  transaction_count: number;
  last_transaction: string;
}

export function Graph() {
  const { data: graphData } = useQuery({
    queryKey: ['graph', selectedEntity],
    queryFn: () => fetchGraphWithIntelligence(selectedEntity)
  });

  const svg = d3.select('svg');
  const simulation = d3.forceSimulation(graphData.nodes)
    .force('link', d3.forceLink(graphData.edges).id(d => d.id))
    .force('charge', d3.forceManyBody().strength(-300))
    .force('center', d3.forceCenter(width / 2, height / 2));

  // NODES: Encode intelligence
  const nodeElements = svg.selectAll('circle.node')
    .data(graphData.nodes, d => d.id)
    .enter()
    .append('circle')
    .attr('class', 'node')
    .attr('r', d => Math.sqrt(d.transaction_volume_90d / 1000000))  // Size by volume
    .style('fill', d => getRiskColor(d.risk_score))                  // Color by risk
    .style('stroke', d => d.is_flagged ? '#E24B4A' : '#999')         // Outline if flagged
    .style('stroke-width', d => d.is_flagged ? 3 : 1)
    .on('mouseenter', (e, d) => showNodeTooltip(d))
    .on('mouseleave', () => hideNodeTooltip())
    .on('click', (e, d) => selectNode(d));

  // EDGES: Encode relationship intelligence
  const edgeElements = svg.selectAll('line.edge')
    .data(graphData.edges)
    .enter()
    .append('line')
    .attr('class', 'edge')
    .style('stroke-width', d => getEdgeThickness(d.amount_total))   // Thickness = volume
    .style('stroke', d => getEdgeColor(d.type))                      // Color = type
    .style('stroke-dasharray', d => d.is_anomalous ? '5,5' : '0')   // Dashed if anomalous
    .on('mouseenter', (e, d) => showEdgeTooltip(d))
    .on('mouseleave', () => hideEdgeTooltip())
    .on('click', (e, d) => traceTransaction(d));

  // ANIMATION: Recency pulse
  edgeElements.append('animate')
    .attr('attributeName', 'opacity')
    .attr('values', d => {
      const daysSince = daysSinceLastTx(d.last_transaction);
      return daysSince < 1 ? '1;0.5;1' : daysSince < 7 ? '0.8;0.4;0.8' : '0.5';
    })
    .attr('dur', d => {
      const daysSince = daysSinceLastTx(d.last_transaction);
      return daysSince < 1 ? '1s' : daysSince < 7 ? '3s' : 'none';
    })
    .attr('repeatCount', 'indefinite');

  // TOOLTIP: Rich hover information
  function showNodeTooltip(node: Node) {
    const tooltip = document.createElement('div');
    tooltip.className = 'entity-tooltip';
    tooltip.innerHTML = `
      <div class="entity-name">${node.name}</div>
      <div class="risk-score" style="color: ${getRiskColor(node.risk_score)}">
        Risk: ${node.risk_score}/100
      </div>
      <div class="metrics">
        <div>Volume (90d): $${(node.transaction_volume_90d / 1000000000).toFixed(1)}B</div>
        <div>Updated: ${formatTimeAgo(node.data_freshness)}</div>
        <div>Verification: ${node.verification_count} sources</div>
      </div>
      <div class="risk-drivers">
        <strong>Risk drivers:</strong>
        ${Object.entries(node.risk_drivers)
          .map(([k, v]) => `<div>${k}: ${v > 0 ? '+' : ''}${v}</div>`)
          .join('')}
      </div>
      <div class="actions">
        <button onclick="inspectEntity('${node.id}')">Inspect</button>
        <button onclick="compareEntity('${node.id}')">Compare</button>
      </div>
    `;
    document.body.appendChild(tooltip);
  }
}

// Risk color scale
function getRiskColor(score: number): string {
  if (score >= 80) return '#E24B4A';      // Red: Critical
  if (score >= 60) return '#F0997B';      // Orange: High
  if (score >= 40) return '#FEF08A';      // Yellow: Medium
  return '#6ee7b7';                       // Teal: Low
}

// Edge thickness by transaction volume
function getEdgeThickness(volume: number): string {
  if (volume > 1000000000) return '10px';  // >$1B
  if (volume > 100000000) return '6px';    // $100M-$1B
  if (volume > 10000000) return '3px';     // $10M-$100M
  return '1px';                            // <$10M
}

// Edge color by transaction type
function getEdgeColor(type: string): string {
  const colors: Record<string, string> = {
    owns_equity: '#3b82f6',      // Blue: Equity
    transacted_with: '#10b981',  // Green: Trade
    has_loan: '#f97316'          // Orange: Debt
  };
  return colors[type] || '#999';
}
```

### Component 2: Entity Intelligence Panel

```typescript
// EntityPanel.tsx
interface RiskDriver {
  name: string;
  points: number;
  explanation: string;
}

export function EntityPanel({ entity }: { entity: Node }) {
  const { data: intelligence } = useQuery({
    queryKey: ['entity-intelligence', entity.id],
    queryFn: () => fetchEntityIntelligence(entity.id)
  });

  if (!intelligence) return null;

  return (
    <div className="entity-panel">
      <h1>{intelligence.name}</h1>

      {/* RISK SCORE CARD */}
      <div className="risk-card">
        <div className="score" style={{color: getRiskColor(intelligence.risk_score)}}>
          {intelligence.risk_score}/100
        </div>
        <div className="progress-bar">
          <div 
            className="fill" 
            style={{
              width: `${intelligence.risk_score}%`,
              background: getRiskColor(intelligence.risk_score)
            }}
          />
        </div>

        {/* RISK DRIVERS: The WHY behind the score */}
        <details>
          <summary>Risk drivers</summary>
          <div className="drivers">
            {intelligence.risk_drivers.map((driver: RiskDriver) => (
              <div key={driver.name} className="driver">
                <div className="name">{driver.name}</div>
                <div className="points" style={{color: driver.points > 0 ? '#E24B4A' : '#10b981'}}>
                  {driver.points > 0 ? '+' : ''}{driver.points}
                </div>
                <div className="explanation">{driver.explanation}</div>
              </div>
            ))}
          </div>
        </details>
      </div>

      {/* RECENT SIGNALS */}
      <div className="signals-section">
        <h3>Recent signals (7 days)</h3>
        {intelligence.recent_signals.map((signal: Signal) => (
          <div key={signal.id} className={`signal signal-${signal.type}`}>
            <div className="icon">{getSignalIcon(signal.type)}</div>
            <div className="content">
              <div className="title">{signal.title}</div>
              <div className="detail">{signal.detail}</div>
              <div className="time">{formatTimeAgo(signal.timestamp)}</div>
            </div>
          </div>
        ))}
      </div>

      {/* QUICK ACTIONS */}
      <div className="actions">
        <button onClick={() => addToWatchlist(entity.id)}>★ Watchlist</button>
        <button onClick={() => setAlerts(entity.id)}>🔔 Alerts</button>
        <button onClick={() => compareWith(entity.id)}>⇄ Compare</button>
        <button onClick={() => exportData(entity.id)}>↓ Export</button>
      </div>
    </div>
  );
}
```

---

## BACKEND: Risk Scoring & Intelligence

### Risk Score Model (Python/FastAPI)

```python
# risk_scorer.py
from dataclasses import dataclass
from enum import Enum

@dataclass
class RiskDriver:
    category: str           # 'regulatory', 'financial', 'counterparty', etc.
    points: int            # Contribution to score
    explanation: str       # Human-readable reason
    confidence: float      # 0-1 how sure are we?
    sources: List[str]     # Data provenance

class RiskScorer:
    """
    Compute risk_score (0-100) from multiple drivers.
    Score breakdown: Regulatory +25, Financial -10, Counterparty +15, etc.
    """
    
    def __init__(self, db, cache):
        self.db = db
        self.cache = cache
    
    def score_entity(self, entity_id: str) -> dict:
        # Check cache (updated hourly)
        cached = self.cache.get(f"risk_score:{entity_id}")
        if cached and not self.is_stale(cached):
            return cached
        
        entity = self.db.query_entity(entity_id)
        drivers = []
        
        # DRIVER 1: Regulatory Risk
        regulatory_drivers = self._score_regulatory(entity)
        drivers.extend(regulatory_drivers)
        
        # DRIVER 2: Financial Risk
        financial_drivers = self._score_financial(entity)
        drivers.extend(financial_drivers)
        
        # DRIVER 3: Counterparty Risk
        counterparty_drivers = self._score_counterparty(entity)
        drivers.extend(counterparty_drivers)
        
        # DRIVER 4: Transaction Risk
        transaction_drivers = self._score_transactions(entity)
        drivers.extend(transaction_drivers)
        
        # DRIVER 5: Reputational Risk (news sentiment)
        reputational_drivers = self._score_reputation(entity)
        drivers.extend(reputational_drivers)
        
        # Compute composite score
        total_points = sum(d.points for d in drivers)
        risk_score = max(0, min(100, 50 + total_points))  # 50 is neutral baseline
        
        result = {
            'entity_id': entity_id,
            'risk_score': risk_score,
            'drivers': drivers,
            'confidence': sum(d.confidence for d in drivers) / len(drivers),
            'timestamp': datetime.now().isoformat()
        }
        
        # Cache for 1 hour
        self.cache.set(f"risk_score:{entity_id}", result, ex=3600)
        return result
    
    def _score_regulatory(self, entity) -> List[RiskDriver]:
        drivers = []
        
        # Check if entity is under investigation
        investigations = self.db.query_regulatory_investigations(entity['id'])
        if investigations:
            drivers.append(RiskDriver(
                category='regulatory',
                points=min(25, 10 + 5 * len(investigations)),
                explanation=f"Active investigations: {', '.join(inv['type'] for inv in investigations)}",
                confidence=0.95,
                sources=['SEC', 'DOJ', 'FTC']
            ))
        
        # Check if entity is in sanctions list
        if self.db.is_sanctioned(entity['id']):
            drivers.append(RiskDriver(
                category='regulatory',
                points=50,
                explanation="Entity on sanctions list (OFAC/UN)",
                confidence=1.0,
                sources=['OFAC', 'UN']
            ))
        
        # Jurisdiction risk
        jurisdiction_risk = {
            'CN': 10,  # China
            'RU': 15,  # Russia
            'IR': 15,  # Iran
            'KP': 20,  # North Korea
            'MU': 5,   # Mauritius (tax haven, moderate risk)
        }
        if entity['jurisdiction'] in jurisdiction_risk:
            drivers.append(RiskDriver(
                category='regulatory',
                points=jurisdiction_risk[entity['jurisdiction']],
                explanation=f"High-risk jurisdiction: {entity['jurisdiction']}",
                confidence=0.9,
                sources=['FATF', 'Treasury']
            ))
        
        return drivers
    
    def _score_financial(self, entity) -> List[RiskDriver]:
        drivers = []
        
        # Revenue decline
        financials = self.db.query_financials(entity['id'], years=2)
        if len(financials) >= 2:
            revenue_change = (financials[-1]['revenue'] - financials[-2]['revenue']) / financials[-2]['revenue']
            if revenue_change < -0.1:  # >10% decline
                drivers.append(RiskDriver(
                    category='financial',
                    points=int(revenue_change * -50),  # -10% → -5 points
                    explanation=f"Revenue down {revenue_change*100:.1f}% YoY",
                    confidence=0.95,
                    sources=['SEC 10-K', 'Bloomberg']
                ))
        
        # Debt-to-equity
        debt_to_equity = self.db.query_debt_to_equity(entity['id'])
        if debt_to_equity and debt_to_equity > 2.0:
            drivers.append(RiskDriver(
                category='financial',
                points=10,
                explanation=f"High leverage ratio: {debt_to_equity:.1f}",
                confidence=0.85,
                sources=['Balance Sheet']
            ))
        
        return drivers
    
    def _score_counterparty(self, entity) -> List[RiskDriver]:
        drivers = []
        
        # Get all connected entities
        suppliers = self.db.query_suppliers(entity['id'])
        high_risk_suppliers = [s for s in suppliers if s['risk_score'] > 70]
        
        if high_risk_suppliers:
            drivers.append(RiskDriver(
                category='counterparty',
                points=min(15, len(high_risk_suppliers) * 3),
                explanation=f"{len(high_risk_suppliers)} high-risk suppliers/partners",
                confidence=0.8,
                sources=['Supplier analysis']
            ))
        
        # Sanction proximity (counterparty is connected to sanctioned entity)
        if self._has_path_to_sanctioned(entity['id'], max_depth=3):
            drivers.append(RiskDriver(
                category='counterparty',
                points=20,
                explanation="Connected to sanctioned entities within 3 hops",
                confidence=0.9,
                sources=['Network analysis']
            ))
        
        return drivers
    
    def _score_transactions(self, entity) -> List[RiskDriver]:
        drivers = []
        
        # Detect anomalies (volume spike, circular flows, unusual timing)
        txn_stats = self.db.query_transaction_stats(entity['id'], window='90d')
        baseline_stats = self.db.query_transaction_stats(entity['id'], window='180d', offset='90d')
        
        if txn_stats['volume'] > baseline_stats['volume'] * 1.5:
            zscore = (txn_stats['volume'] - baseline_stats['volume']) / baseline_stats['std_dev']
            if zscore > 2.0:  # >2 std devs
                drivers.append(RiskDriver(
                    category='transaction',
                    points=min(20, int(zscore * 5)),
                    explanation=f"Transaction volume spike: {(txn_stats['volume']/baseline_stats['volume']-1)*100:.0f}% above 6-month avg",
                    confidence=0.85,
                    sources=['Transaction ledger']
                ))
        
        # Circular transactions (A→B→C→A)
        circular_flows = self.db.detect_circular_flows(entity['id'])
        if circular_flows:
            drivers.append(RiskDriver(
                category='transaction',
                points=15,
                explanation=f"Circular transaction patterns detected ({len(circular_flows)} cycles)",
                confidence=0.8,
                sources=['Transaction analysis']
            ))
        
        return drivers
    
    def _score_reputation(self, entity) -> List[RiskDriver]:
        drivers = []
        
        # News sentiment (query NewsAPI, Bloomberg, Reuters)
        news = self.db.query_news(entity['id'], days=7)
        if news:
            sentiment_scores = [n.get('sentiment', 0) for n in news]
            avg_sentiment = sum(sentiment_scores) / len(sentiment_scores)  # -1 to 1
            
            if avg_sentiment < -0.3:  # Negative
                drivers.append(RiskDriver(
                    category='reputational',
                    points=int(avg_sentiment * -20),  # -0.3 → -6 points
                    explanation=f"Negative news sentiment: {len(news)} mentions (7d)",
                    confidence=0.7,
                    sources=['NewsAPI', 'Bloomberg']
                ))
        
        return drivers
    
    def _has_path_to_sanctioned(self, entity_id: str, max_depth: int) -> bool:
        """BFS to sanctioned entity within max_depth hops"""
        queue = [(entity_id, 0)]
        visited = set()
        
        while queue:
            current_id, depth = queue.pop(0)
            if current_id in visited or depth > max_depth:
                continue
            
            visited.add(current_id)
            
            if self.db.is_sanctioned(current_id):
                return True
            
            # Add neighbors
            for neighbor in self.db.query_neighbors(current_id):
                if neighbor['id'] not in visited:
                    queue.append((neighbor['id'], depth + 1))
        
        return False
```

---

## PRODUCTION CHECKLIST

### Data Quality
- [ ] Risk score model tested on 10K+ entities
- [ ] Backtest against known M&A, scandals, frauds
- [ ] <5% false positive rate on anomaly detection
- [ ] Update cycle: hourly for risk scores, real-time for transactions

### Performance
- [ ] Graph rendering: <500ms for 10K nodes
- [ ] Risk score computation: <200ms per entity
- [ ] Search: <500ms for 1M entities
- [ ] WebSocket updates: <100ms latency

### Security & Privacy
- [ ] All data encrypted in transit (TLS) and at rest
- [ ] Role-based access (analyst vs. compliance vs. exec)
- [ ] Audit logging of all queries and exports
- [ ] Anonymization for PII (SSN, passport, etc.)

### UX Testing
- [ ] Analyst can find high-risk entity in <2 min
- [ ] Can trace suspicious transaction in <1 min
- [ ] 90%+ understand risk drivers on first hover
- [ ] 80%+ prefer to using dashboard vs. spreadsheets

---

## The Real Competitive Advantage

**Not the graph itself.** The graph is beautiful but it's just pixels.

**The advantage is:**
1. **Risk models that actually work** (not just pretty color coding)
2. **Real-time anomaly detection** (circular flows, sanctions proximity, volume spikes)
3. **Explainability** (why is this entity high-risk? Show me the drivers.)
4. **Actionability** (what do I do with this? Click alert → investigate → escalate)
5. **Speed** (analyst makes decisions in minutes, not hours)

This transforms the tool from **"cool visualization"** to **"I can't do my job without it."**
