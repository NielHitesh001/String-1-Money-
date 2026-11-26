# CorpGraph: Detailed ChatGPT Astra Implementation Prompt

## SYSTEM CONTEXT
You are an expert software architect and full-stack developer specializing in:
- Knowledge graph databases (Neo4j, Memgraph)
- Entity resolution algorithms (fuzzy matching, deduplication)
- Web scraping and data pipeline automation
- Corporate intelligence systems
- Data normalization and schema design

---

## PROJECT MISSION
Build an **automated Open-Source Intelligence (OSINT) data pipeline** that:
1. **Extracts** corporate profiles, executive lists, and business registrations
2. **Disambiguates** entities across sources (fuzzy matching, deduplication)
3. **Maps relationships** in a knowledge graph (Company-to-Company, Person-to-Company, etc.)
4. **Queries networks** to discover hidden connections and beneficial owners

**NOT IN SCOPE**: Stock forecasting, sentiment analysis, social media tracking, unstructured news.

---

## CORE COMPONENTS TO BUILD

### 1. DATA INGESTION LAYER
**Objective**: Reliably fetch data from multiple OSINT sources

**Priority Sources**:
- SEC EDGAR (Form 10-K Exhibit 21 subsidiary lists, Form 13F holdings)
- OpenCorporates API (global business registrations)
- UK Companies House (registration data)
- Google Patents / USPTO (joint patent assignees)
- Wikidata / DBpedia (structured entity data)
- Domain WHOIS & DNS records
- Customs/Import-Export data

**Technical Requirements**:
- Modular Python scrapers (Scrapy, Playwright, httpx)
- Rate limiting (respect API quotas, robots.txt)
- Proxy rotation for resilience
- Structured JSON output schema
- Error handling & logging (structured logs, retry logic)
- Incremental ingestion (track last-updated timestamps)

**Deliverables**:
- `scrapers/sec_edgar_scraper.py` – Extract subsidiaries from 10-K filings
- `scrapers/opencorporates_scraper.py` – Pull company registration records
- `scrapers/patents_scraper.py` – Joint patent assignee relationships
- `scrapers/whois_scraper.py` – Domain ownership & registration data
- `config/scraper_config.yaml` – Centralized rate limits, endpoints, proxy settings
- `common/base_scraper.py` – Abstract base class for all scrapers
- `tests/test_scrapers.py` – Unit tests with mock API responses

---

### 2. ENTITY RESOLUTION ENGINE
**Objective**: Match and deduplicate entities across sources

**Key Challenges**:
- Same company: "Tesla, Inc." vs. "Tesla Motors" vs. "Tesla GmbH"
- Name variations: acronyms, punctuation, corporate suffixes
- Typos and encoding differences

**Algorithm Strategy**:
1. **Name Normalization**: Strip corporate indicators (Inc., LLC, Ltd., GmbH), convert to lowercase, remove punctuation
2. **String Distance Matching**: Jaro-Winkler similarity (threshold: 0.85+)
3. **Metadata Validation**: Cross-check by registration ID, tax ID, jurisdiction, registered address
4. **Clustering**: Group candidates above threshold, assign unique entity IDs

**Technical Requirements**:
- Use `fuzzywuzzy`, `rapidfuzz`, or `splink` libraries
- Support fuzzy matching on multiple fields (name, jurisdiction, registration number)
- Confidence scoring (0.0 - 1.0)
- Batch processing for large datasets
- Idempotent operations (running twice produces same results)

**Deliverables**:
- `entity_resolution/normalizer.py` – Name/text normalization functions
- `entity_resolution/matcher.py` – Core fuzzy matching logic
- `entity_resolution/resolver.py` – Multi-field entity resolution pipeline
- `entity_resolution/confidence_scorer.py` – Confidence scoring & thresholds
- `tests/test_entity_resolution.py` – Test matching accuracy on known datasets

---

### 3. GRAPH DATABASE LAYER
**Objective**: Store entities and relationships in queryable format

**Database Choice**: Neo4j or Memgraph (both support Cypher query language)

**Schema Design**:
```
NODE: Company
  Properties: name, legal_name, registration_num, jurisdiction, 
              incorporation_date, status, entity_id (unique)

NODE: Person
  Properties: name, role, company_affiliation, entity_id

NODE: Address
  Properties: address_line, city, country, postal_code

RELATIONSHIP: HAS_SUBSIDIARY
  Properties: confidence, source, last_updated

RELATIONSHIP: PARENT_OF
  Properties: confidence, ownership_pct, source

RELATIONSHIP: DIRECTOR_OF, OFFICER_AT, FOUNDER_OF
  Properties: title, start_date, end_date, source

RELATIONSHIP: SUPPLIER_TO, VENDOR_OF
  Properties: product_category, contract_date, source

RELATIONSHIP: SHARES_ADDRESS_WITH, SHARES_WHOIS_WITH
  Properties: confidence, common_registrant, source

RELATIONSHIP: CO_PATENT_HOLDER
  Properties: patent_id, filing_date, source
```

**Technical Requirements**:
- Docker-compose setup (Neo4j/Memgraph instance)
- Connection pooling (efficient database access)
- Batch insertion API (insert 10K+ nodes efficiently)
- Index creation on frequently queried fields (entity_id, registration_num, jurisdiction)
- Transaction management (rollback on errors)

**Deliverables**:
- `graph_db/schema_definition.cypher` – Schema creation queries
- `graph_db/db_client.py` – Database connection & querying wrapper
- `graph_db/bulk_loader.py` – Batch insertion logic (10K+ nodes/sec)
- `docker-compose.yml` – Neo4j/Memgraph container setup
- `tests/test_graph_operations.py` – CRUD operations on graph

---

### 4. QUERYING & NETWORK ANALYSIS
**Objective**: Expose relationship discovery APIs

**Key Query Patterns**:

**A. Direct Relationships**
```cypher
MATCH (c:Company {entity_id: "ABC123"})
-[r:HAS_SUBSIDIARY]->(sub:Company)
RETURN sub.name, r.confidence, r.source
```

**B. N-Degree Network Discovery**
```cypher
MATCH path = (start:Company {entity_id: "ABC123"})
-[*1..3]-(related)
RETURN related, length(path), relationships(path)
```

**C. Hidden Ownership Paths (Ultimate Beneficial Owner)**
```cypher
MATCH path = (ultimate:Person)
-[:OFFICER_AT|DIRECTOR_OF|BENEFICIAL_OWNER*]->(target:Company)
WHERE target.entity_id = "ABC123"
RETURN path, length(path)
ORDER BY length(path) ASC
```

**D. Interlocking Directorates**
```cypher
MATCH (p:Person)
-[:DIRECTOR_OF|OFFICER_AT]->(c1:Company),
(p)-[:DIRECTOR_OF|OFFICER_AT]->(c2:Company)
WHERE c1 != c2
RETURN p.name, [c1.name, c2.name], COUNT(*) as shared_positions
```

**Technical Requirements**:
- REST API endpoints (FastAPI / Flask)
- Query validation (prevent Cypher injection)
- Configurable result limits (prevent expensive queries)
- Caching layer (Redis) for repeated queries
- Query profiling & monitoring

**Deliverables**:
- `api/query_builder.py` – Safe query construction
- `api/graph_endpoints.py` – FastAPI endpoints for all query types
- `api/cache_layer.py` – Redis caching
- `tests/test_queries.py` – Validate query correctness & performance

---

### 5. VISUALIZATION & DASHBOARD
**Objective**: Expose graph data to end users

**Technology Stack**:
- **Frontend**: React.js + D3.js or Cytoscape.js for graph visualization
- **Backend**: FastAPI serving graph data
- **Dashboard Features**:
  - Interactive node/relationship explorer
  - Search by company name or registration number
  - Drill-down into N-degree networks
  - Filter by relationship type, date range, jurisdiction
  - Export network as JSON/CSV/image

**Deliverables**:
- `frontend/src/components/GraphVisualizer.jsx` – Interactive graph rendering
- `frontend/src/pages/SearchPage.jsx` – Company/person search interface
- `frontend/src/pages/NetworkPage.jsx` – N-degree network explorer
- `frontend/src/utils/graphHelpers.js` – Force-directed layout, filtering
- `static/styles.css` – Responsive dashboard styling

---

## IMPLEMENTATION ROADMAP

### **PHASE 1: Foundation & Data Pipeline (Weeks 1-2)**
**Goal**: Prove data collection & ingestion works

**Tasks**:
1. Set up Git repository with folder structure:
   ```
   corpgraph/
   ├── scrapers/
   ├── entity_resolution/
   ├── graph_db/
   ├── api/
   ├── frontend/
   ├── tests/
   ├── config/
   ├── docker-compose.yml
   ├── requirements.txt
   └── README.md
   ```

2. Provision Neo4j instance (Docker):
   ```bash
   docker-compose up -d
   ```

3. Build SEC EDGAR scraper:
   - Fetch Form 10-K filings for Fortune 500 companies
   - Extract subsidiary lists from Exhibit 21
   - Normalize output to JSON schema
   - Test with 5 companies first, log results

4. Build OpenCorporates scraper:
   - Query API for sample companies
   - Extract registration metadata
   - Test pagination & rate limiting

5. Create standardized JSON schema:
   ```json
   {
     "entity_type": "company",
     "entity_id": "auto-generated",
     "source": "sec_edgar",
     "data": {
       "legal_name": "Tesla, Inc.",
       "registration_num": "1318605",
       "jurisdiction": "Delaware",
       "incorporation_date": "2003-07-01",
       "status": "active"
     }
   }
   ```

**Acceptance Criteria**:
- ✅ 2+ scrapers working, logging to structured logs
- ✅ 100+ records ingested into Neo4j
- ✅ Data validation: 95%+ valid JSON

---

### **PHASE 2: Entity Resolution & Graph Ingestion (Weeks 3-4)**
**Goal**: Deduplicate entities, ingest into graph

**Tasks**:
1. Implement name normalizer:
   ```python
   normalize("Tesla, Inc.") → "tesla"
   normalize("Tesla GmbH") → "tesla"
   ```

2. Build fuzzy matcher with confidence scoring:
   - Test on known duplicates (Tesla Inc. / Tesla Motors)
   - Calibrate Jaro-Winkler threshold (0.85+)
   - Validate by registration ID when available

3. Implement entity resolution pipeline:
   - Take raw JSON records
   - Normalize all fields
   - Cluster similar entities
   - Assign unique entity IDs
   - Output clean graph-ready JSON

4. Bulk load into Neo4j:
   - Create Cypher schema from `schema_definition.cypher`
   - Ingest deduplicated records
   - Create indexes for fast lookup

5. Add relationship mappings:
   - Parse subsidiary lists → CREATE HAS_SUBSIDIARY edges
   - Parse executive data → CREATE DIRECTOR_OF edges
   - Patent data → CREATE CO_PATENT_HOLDER edges

**Acceptance Criteria**:
- ✅ Deduplication accuracy: 90%+ (test on known duplicates)
- ✅ 500+ nodes in graph with relationships
- ✅ Query latency < 200ms for single node lookup

---

### **PHASE 3: Network Querying & API (Weeks 5-6)**
**Goal**: Expose query capabilities via REST API

**Tasks**:
1. Implement Cypher query builder (safe, injectable-proof)
2. Create FastAPI endpoints:
   - `GET /api/company/{entity_id}` – Get company details
   - `GET /api/company/{entity_id}/relationships` – Direct relationships
   - `GET /api/network/{entity_id}?depth=3` – N-degree network
   - `GET /api/search?q=Tesla` – Full-text search
   - `GET /api/interlocks?person_id=X` – Interlocking directorates

3. Add caching (Redis):
   - Cache frequent queries (search, network depth 1-2)
   - 1-hour TTL for entity data, 24-hour for relationships

4. Add query validation & limits:
   - Max depth: 5 degrees
   - Max result set: 1000 nodes
   - Timeout: 30 seconds

5. Write API documentation (OpenAPI/Swagger)

**Acceptance Criteria**:
- ✅ All 5+ endpoints functional & tested
- ✅ Query latency < 500ms for depth-3 network (100 nodes)
- ✅ API documentation complete

---

### **PHASE 4: Visualization & Dashboard (Weeks 7-8)**
**Goal**: User-facing interface for graph exploration

**Tasks**:
1. Set up React frontend (Vite + TypeScript)
2. Integrate Cytoscape.js for force-directed graph rendering
3. Build components:
   - **SearchBar**: Find company by name/registration number
   - **GraphVisualizer**: Render nodes/edges, drag-to-pan, zoom
   - **NodeDetails**: Show entity metadata (address, executives, etc.)
   - **NetworkExplorer**: Depth selector, relationship filters
   - **Export**: Download network as JSON/PNG

4. Add interaction:
   - Click node → Show details
   - Hover edge → Show relationship details
   - Filter by relationship type / date range

5. Responsive design (mobile-friendly)

**Acceptance Criteria**:
- ✅ Dashboard loads in < 2 seconds
- ✅ Graph renders smoothly for 100-500 nodes
- ✅ Mobile responsive (1024px breakpoint)

---

## CODE QUALITY STANDARDS

### Testing
- **Unit tests**: 80%+ code coverage
- **Integration tests**: Scrapers → Graph ingestion pipeline
- **Load tests**: 1000 concurrent requests, query performance
- **Test frameworks**: pytest, pytest-asyncio for async scrapers

### Performance Benchmarks
- **Scraping**: 100+ records/min (with rate limiting)
- **Entity resolution**: 10K records/min
- **Graph insertion**: 5K nodes/sec
- **Query latency**: <500ms for 3-degree network (100 nodes)

### Documentation
- **Code comments**: Complex algorithms, edge cases
- **API docs**: Swagger/OpenAPI for all endpoints
- **Setup guide**: Docker, environment variables, API keys
- **Architecture guide**: Data flow diagrams, schema design

### CI/CD
- GitHub Actions: Run tests on every PR
- Black/isort for code formatting
- Pre-commit hooks: Linting, type checking (mypy)
- Release process: Semantic versioning, changelog

---

## TECHNOLOGY STACK (FINAL)

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| **Scraping** | Scrapy + httpx + Playwright | Robust, async, handles JS |
| **DB** | Neo4j or Memgraph | Purpose-built for graphs |
| **Backend** | FastAPI + Python 3.10+ | Fast, modern, strong typing |
| **Frontend** | React.js + Cytoscape.js | Smooth graph interaction |
| **Caching** | Redis | High-speed query cache |
| **Testing** | pytest + pytest-asyncio | Comprehensive, async support |
| **Containerization** | Docker + Docker Compose | Reproducible environments |
| **CI/CD** | GitHub Actions | Built-in, free for open-source |

---

## SUCCESS METRICS

✅ **MVP (4 weeks)**:
- 5+ data sources integrated
- 5K+ entities deduplicated
- 3 query types (direct, N-degree, beneficial owner)
- REST API functional

✅ **Production (8 weeks)**:
- 100K+ entities in graph
- Sub-second query latency (cached)
- Dashboard with search & network explorer
- 80%+ test coverage
- Full documentation

---

## INTEGRATION WITH GITHUB REPO

**Repository Structure**:
```bash
git clone https://github.com/NielHitesh001/String-1-Money-.git
cd corpgraph/

# Create virtual environment
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Run tests
pytest tests/ -v

# Start services
docker-compose up -d

# Run data pipeline
python -m scrapers.main

# Start API server
uvicorn api.main:app --reload

# Start frontend dev server
cd frontend && npm run dev
```

---

## NEXT ACTIONS FOR ASTRA

1. **Generate project scaffold** with all folder structures and base files
2. **Implement Phase 1 scrapers** (SEC EDGAR + OpenCorporates)
3. **Build entity resolution engine** with test cases
4. **Set up Neo4j schema** and bulk loader
5. **Create FastAPI endpoints** with Swagger docs
6. **Develop React dashboard** with graph visualization
7. **Write comprehensive tests** for all modules
8. **Deploy to production** (Docker, cloud-ready)

---

## CRITICAL NOTES FOR ASTRA

- **Use type hints everywhere**: `def fuzzy_match(name1: str, name2: str) -> float:`
- **Async by default**: Use `asyncio` for I/O-bound scrapers, rate limiting
- **Fail gracefully**: Retry logic, exponential backoff, structured logging
- **Think in batches**: Don't process 1 record at a time; batch 1000+ for DB inserts
- **Test edge cases**: Empty strings, non-Latin characters, malformed JSON
- **Production-ready**: Monitoring, alerting, health checks, graceful degradation

