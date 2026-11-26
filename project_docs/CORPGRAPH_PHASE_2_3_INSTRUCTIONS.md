# CorpGraph: Phase 2-3 Instructions (Entity Resolution & REST API)

**Status**: Phase 1 ✅ Complete (SEC EDGAR scraper, schema, 83.74% test coverage)  
**Current Date**: 2026-09-23  
**Next Target**: Phase 2-3 complete by end of Week 2  
**Timeline**: 2 weeks to working MVP (entity resolution + REST API)

---

## Context: Where We Are

### Phase 1 Achievements
- ✅ SEC EDGAR 10-K Exhibit 21 scraper working
- ✅ Provenance-rich JSON data contract (deterministic entity IDs)
- ✅ Conservative subsidiary extraction (tables + text)
- ✅ Neo4j schema + atomic batch loader
- ✅ Docker Compose environment ready
- ✅ 22 tests, 83.74% coverage
- ✅ CI/CD pipeline (GitHub Actions: lint, type-check, tests)

### Phase 1 Verification
```
ruff:    ✅ passed
mypy:    ✅ passed (strict mode)
pytest:  ✅ 22 tests passed
coverage:✅ 83.74%
docker:  ✅ compose config valid
```

### What's Missing for MVP
- **Phase 2**: Entity Resolution (fuzzy matching, deduplication, confidence scoring)
- **Phase 3**: REST API (endpoints, query builder, caching layer)
- **Phase 4**: Web dashboard (React UI, graph visualization) — can defer to Week 3-4

---

## Phase 2: Entity Resolution Engine (Week 1)

### Objective
Deduplicate entities across sources (SEC + OpenCorporates) using fuzzy matching + metadata validation. **Target: 95%+ accuracy on test set**.

### Components to Build

#### **2.1: Name Normalizer** (`entity_resolution/normalizer.py`)

**Purpose**: Standardize company names for matching

**Functions**:
```python
def normalize_company_name(name: str) -> str:
    """
    Normalize company name for matching.
    
    Examples:
    - "Tesla, Inc." → "tesla"
    - "Apple Computer Company, Inc." → "apple computer company"
    - "SONY CORPORATION" → "sony corporation"
    """
    # Strip corporate suffixes (Inc., LLC, Ltd., GmbH, AG, S.A., Corp., Co., etc.)
    # Convert to lowercase
    # Remove punctuation (except spaces)
    # Strip extra whitespace
    pass

def extract_jurisdiction(address: str) -> str:
    """Extract state/country from address."""
    pass

def extract_registration_number(value: str) -> str:
    """Clean registration number (e.g., "CIK: 0000320193" → "320193")."""
    pass
```

**Test Cases**:
```python
@pytest.mark.parametrize("input_name,expected", [
    ("Tesla, Inc.", "tesla"),
    ("Apple Computer Company, Inc.", "apple computer company"),
    ("SONY CORPORATION", "sony corporation"),
    ("BMW AG", "bmw"),
    ("Nestlé S.A.", "nestle"),  # Handle unicode
    ("  Microsoft  Corp.  ", "microsoft"),
])
def test_normalize_company_name(input_name, expected):
    assert normalize_company_name(input_name) == expected
```

**Acceptance Criteria**:
- ✅ Handles 15+ corporate suffixes (Inc., LLC, Ltd., GmbH, etc.)
- ✅ Unicode support (Nestlé, Zürich, etc.)
- ✅ 95%+ accuracy on test cases
- ✅ Type hints + docstrings
- ✅ 100% test coverage

---

#### **2.2: Fuzzy Matcher** (`entity_resolution/matcher.py`)

**Purpose**: Calculate string similarity with confidence scoring

**Functions**:
```python
def fuzzy_match(name1: str, name2: str, method: str = "token_sort") -> float:
    """
    Calculate fuzzy match score using RapidFuzz.
    
    Methods:
    - "token_sort": Sort tokens alphabetically, then compare
    - "token_set": Use set operations (best for substring matching)
    - "partial": Partial string matching
    
    Returns: Confidence score 0.0 - 1.0
    """
    pass

def calculate_match_confidence(
    company1: Dict,
    company2: Dict,
    weights: Dict[str, float] = None
) -> float:
    """
    Multi-field matching with confidence weighting.
    
    Fields:
    - name (40% weight): Fuzzy string match
    - jurisdiction (30% weight): Exact or close match
    - registration_id (20% weight): Exact match (highest confidence)
    - incorporation_date (10% weight): Year match
    
    Example:
    company1 = {
        "name": "Tesla, Inc.",
        "jurisdiction": "Delaware",
        "registration_num": "1318605",
        "incorporation_date": "2003-07-01"
    }
    company2 = {
        "name": "Tesla Motors",
        "jurisdiction": "Delaware",
        "registration_num": "1318605",
        "incorporation_date": "2003"
    }
    → Returns: 0.98 (very high confidence)
    """
    pass
```

**Test Cases**:
```python
@pytest.mark.parametrize("name1,name2,expected_min", [
    ("Tesla, Inc.", "Tesla Motors", 0.85),  # Same company, name variation
    ("Apple Inc.", "Apple Computer Inc.", 0.80),  # Partial names
    ("Sony Corporation", "SONY CORP", 0.90),  # Case/suffix variation
    ("Microsoft", "Microsloth", 0.60),  # Typo
    ("Google", "Amazon", 0.10),  # Different companies
])
def test_fuzzy_match(name1, name2, expected_min):
    score = fuzzy_match(name1, name2)
    assert score >= expected_min or score < 0.10  # High or very low

def test_multi_field_matching():
    company1 = {"name": "Tesla", "jurisdiction": "CA", "registration_num": "123"}
    company2 = {"name": "Tesla", "jurisdiction": "CA", "registration_num": "123"}
    assert calculate_match_confidence(company1, company2) >= 0.95

    company3 = {"name": "Tesla Motors", "jurisdiction": "CA", "registration_num": "123"}
    assert calculate_match_confidence(company1, company3) >= 0.80
```

**Dependencies**:
```python
# Use RapidFuzz (faster than fuzzywuzzy)
from rapidfuzz import fuzz
```

**Acceptance Criteria**:
- ✅ Jaro-Winkler similarity scoring
- ✅ Multi-field weighted matching
- ✅ Threshold calibration (0.85+ = likely match)
- ✅ 95%+ accuracy on test pairs
- ✅ Sub-100ms latency for single match
- ✅ Type hints + docstrings
- ✅ 100% test coverage

---

#### **2.3: Entity Resolver** (`entity_resolution/resolver.py`)

**Purpose**: Orchestrate matching, clustering, and ID assignment

**Functions**:
```python
def resolve_entities(
    entities: List[Dict],
    threshold: float = 0.85,
    verbose: bool = False
) -> Tuple[List[Dict], List[Tuple[int, int, float]]]:
    """
    Deduplicate entities using fuzzy matching + clustering.
    
    Algorithm:
    1. For each entity pair, calculate confidence
    2. Build match graph (edges = confidence > threshold)
    3. Find connected components (clusters)
    4. Pick representative from each cluster
    5. Assign unique entity IDs
    
    Returns:
    - List of deduplicated entities (with entity_id)
    - List of (cluster_id, original_idx, confidence) for audit trail
    
    Example:
    entities = [
        {"name": "Tesla, Inc.", "source": "sec", ...},
        {"name": "Tesla Motors", "source": "opencorp", ...},
        {"name": "Apple Inc.", "source": "sec", ...},
    ]
    resolved, matches = resolve_entities(entities, threshold=0.85)
    # resolved[0] = {entity_id: "ent_abc123", ...}  (merged Tesla)
    # resolved[1] = {entity_id: "ent_xyz789", ...}  (Apple)
    # matches[0] = (0, 1, 0.92)  (Tesla matches at 92%)
    """
    pass

def assign_entity_ids(
    entities: List[Dict],
    clusters: List[List[int]]
) -> List[Dict]:
    """
    Assign deterministic entity IDs based on cluster membership.
    
    ID format: "ent_" + sha256(jurisdiction + normalized_name)[:8]
    
    Ensures:
    - Idempotent (same entities → same IDs)
    - Deterministic (reproducible across runs)
    - Unique (no collisions)
    """
    pass

class EntityResolutionPipeline:
    """Stateful pipeline for batch entity resolution."""
    
    def __init__(self, threshold: float = 0.85):
        self.threshold = threshold
        self.normalizer = NameNormalizer()
        self.matcher = FuzzyMatcher()
    
    async def resolve_batch(
        self,
        entities: List[Dict],
        batch_size: int = 1000
    ) -> AsyncIterator[Dict]:
        """
        Resolve entities in batches (memory-efficient for large datasets).
        
        Usage:
        async for resolved_entity in pipeline.resolve_batch(entities):
            await db.insert_entity(resolved_entity)
        """
        pass
    
    def get_resolution_report(self) -> Dict:
        """
        Return statistics on resolution quality.
        
        {
            "total_entities": 5000,
            "unique_entities": 4800,
            "deduplication_rate": 0.04,
            "average_confidence": 0.92,
            "matches_by_threshold": {
                0.90: 200,
                0.85: 350,
                0.80: 500,
            }
        }
        """
        pass
```

**Test Cases**:
```python
@pytest.mark.asyncio
async def test_resolve_entities():
    entities = [
        {"name": "Tesla, Inc.", "source": "sec"},
        {"name": "Tesla Motors", "source": "opencorp"},
        {"name": "Apple Inc.", "source": "sec"},
    ]
    resolved, matches = resolve_entities(entities, threshold=0.85)
    
    # Tesla entities should be merged
    assert len(resolved) == 2
    assert resolved[0]["entity_id"].startswith("ent_")
    # Match confidence should be high
    assert matches[0][2] >= 0.85

def test_entity_id_determinism():
    """Ensure same entities produce same IDs across runs."""
    entity = {"name": "Tesla, Inc.", "jurisdiction": "Delaware"}
    id1 = assign_entity_id(entity)
    id2 = assign_entity_id(entity)
    assert id1 == id2

@pytest.mark.asyncio
async def test_resolve_batch_large_dataset():
    """Test with 10K entities (performance benchmark)."""
    entities = [
        {"name": f"Company {i}", "jurisdiction": "CA"}
        for i in range(10000)
    ]
    pipeline = EntityResolutionPipeline(threshold=0.85)
    resolved = []
    
    start = time.time()
    async for entity in pipeline.resolve_batch(entities, batch_size=1000):
        resolved.append(entity)
    elapsed = time.time() - start
    
    # Should process 10K entities in < 30 seconds
    assert elapsed < 30
    assert len(resolved) >= 9500  # Allow some deduplication
```

**Acceptance Criteria**:
- ✅ Clustering algorithm (union-find or similar)
- ✅ Deterministic entity ID assignment
- ✅ Batch processing (async, memory-efficient)
- ✅ Resolution report generation
- ✅ 10K entities in <30 seconds
- ✅ Type hints + docstrings
- ✅ 100% test coverage
- ✅ Integration tests with real SEC data

---

### Phase 2 Deliverables

**Files to Create**:
```
entity_resolution/
├── __init__.py
├── normalizer.py          # Name normalization
├── matcher.py             # Fuzzy matching
├── resolver.py            # Entity resolution pipeline
├── confidence.py          # Confidence scoring (optional)
└── tests/
    ├── test_normalizer.py
    ├── test_matcher.py
    ├── test_resolver.py
    └── fixtures/
        ├── sample_entities.json
        └── known_duplicates.json
```

**Success Criteria (End of Week 1)**:
- ✅ All 3 modules implemented (normalizer, matcher, resolver)
- ✅ 50+ test cases, 95%+ code coverage
- ✅ Type hints + docstrings
- ✅ Performance: 10K entities in <30 seconds
- ✅ Manual verification: 95%+ match accuracy on test set
- ✅ ruff + mypy + pytest all passing
- ✅ GitHub PR opened with entity resolution code

---

## Phase 3: REST API & Query Layer (Week 2)

### Objective
Expose graph queries via REST API. **Target: 5 endpoints, <500ms latency for depth-1 queries**.

### Components to Build

#### **3.1: Query Builder** (`api/query_builder.py`)

**Purpose**: Safely construct Cypher queries (prevent injection)

**Functions**:
```python
class SafeQueryBuilder:
    """Build parameterized Cypher queries."""
    
    def match_company_by_id(self, entity_id: str) -> Tuple[str, Dict]:
        """
        Build query: MATCH (c:Company {entity_id: $id}) RETURN c
        
        Returns: (query_string, parameters)
        """
        pass
    
    def match_company_relationships(
        self,
        entity_id: str,
        relationship_type: str = None,
        depth: int = 1
    ) -> Tuple[str, Dict]:
        """
        Build query for N-degree network.
        
        MATCH path = (start:Company {entity_id: $id})
        -[*1..$depth]-(related)
        WHERE type(r) IN $types OR $types IS NULL
        RETURN related, length(path)
        """
        pass
    
    def match_interlocking_directorates(
        self,
        person_id: str
    ) -> Tuple[str, Dict]:
        """
        Find shared directors across companies.
        
        MATCH (p:Person {entity_id: $id})
        -[:DIRECTOR_OF|OFFICER_AT]->(c:Company)
        RETURN c, COUNT(*) as shared_positions
        """
        pass
    
    def validate_query(self, query: str) -> bool:
        """Validate Cypher syntax (prevent injection)."""
        pass

# Example usage:
builder = SafeQueryBuilder()
query, params = builder.match_company_by_id("ent_abc123")
# query = "MATCH (c:Company {entity_id: $id}) RETURN c"
# params = {"id": "ent_abc123"}
```

**Test Cases**:
```python
def test_match_company_by_id():
    builder = SafeQueryBuilder()
    query, params = builder.match_company_by_id("ent_abc123")
    
    assert "entity_id" in query
    assert params["id"] == "ent_abc123"
    # Ensure no injection possible
    assert ";" not in query
    assert "DROP" not in query.upper()

def test_injection_prevention():
    """Verify malicious input is escaped."""
    builder = SafeQueryBuilder()
    malicious = 'ent_abc"; DROP TABLE Company; //'
    query, params = builder.match_company_by_id(malicious)
    
    # Should be safely parameterized
    assert params["id"] == malicious  # Value is safe in params
    # Query should not contain direct insertion
    assert malicious not in query
```

**Acceptance Criteria**:
- ✅ Parameterized queries (no string injection)
- ✅ Query validation
- ✅ Type hints + docstrings
- ✅ 100% test coverage
- ✅ Support 5+ query types

---

#### **3.2: Graph Database Client** (`api/graph_client.py`)

**Purpose**: Async Neo4j connection + query execution

**Functions**:
```python
class Neo4jClient:
    """Async Neo4j wrapper."""
    
    def __init__(self, uri: str, auth: Tuple[str, str]):
        self.driver = None
    
    async def connect(self):
        """Establish connection to Neo4j."""
        pass
    
    async def close(self):
        """Close connection."""
        pass
    
    async def execute_query(
        self,
        query: str,
        params: Dict = None,
        timeout_ms: int = 30000
    ) -> List[Dict]:
        """
        Execute query with timeout.
        
        Args:
        - query: Cypher query string
        - params: Query parameters
        - timeout_ms: Query timeout (default 30s)
        
        Returns: List of result dictionaries
        """
        pass
    
    async def get_node_count(self, label: str) -> int:
        """Count nodes by label."""
        pass
    
    async def health_check(self) -> bool:
        """Verify connection is alive."""
        pass

# Usage:
client = Neo4jClient("bolt://localhost:7687", ("neo4j", "password"))
await client.connect()
results = await client.execute_query(query, params)
await client.close()
```

**Test Cases**:
```python
@pytest.mark.asyncio
async def test_neo4j_client_connection():
    """Test connection to Neo4j (requires running instance)."""
    client = Neo4jClient(NEO4J_URI, ("neo4j", "password"))
    await client.connect()
    assert await client.health_check()
    await client.close()

@pytest.mark.asyncio
async def test_execute_query():
    """Test query execution."""
    client = Neo4jClient(NEO4J_URI, ("neo4j", "password"))
    await client.connect()
    
    query = "MATCH (c:Company) RETURN COUNT(*) as count"
    results = await client.execute_query(query)
    
    assert len(results) == 1
    assert "count" in results[0]
    assert results[0]["count"] >= 0
    
    await client.close()

@pytest.mark.asyncio
async def test_query_timeout():
    """Verify timeout works."""
    client = Neo4jClient(NEO4J_URI, ("neo4j", "password"))
    await client.connect()
    
    # Very slow query
    slow_query = "MATCH (c1:Company), (c2:Company), (c3:Company) RETURN COUNT(*)"
    
    with pytest.raises(TimeoutError):
        await client.execute_query(slow_query, timeout_ms=100)
    
    await client.close()
```

**Acceptance Criteria**:
- ✅ Async/await support
- ✅ Connection pooling
- ✅ Query timeout handling
- ✅ Error handling + retries
- ✅ Health check endpoint
- ✅ Type hints + docstrings
- ✅ Integration tests with Neo4j

---

#### **3.3: FastAPI Endpoints** (`api/main.py`)

**Purpose**: Expose graph queries via REST

**Endpoints**:
```python
from fastapi import FastAPI, HTTPException, Query
from pydantic import BaseModel

app = FastAPI(title="CorpGraph API", version="0.1.0")

class CompanyResponse(BaseModel):
    entity_id: str
    name: str
    jurisdiction: str
    registration_num: str
    sources: List[str]

class NetworkResponse(BaseModel):
    center: CompanyResponse
    related: List[Dict]  # Related companies
    depth: int
    total_nodes: int
    total_relationships: int

# Endpoint 1: Get company by ID
@app.get("/api/company/{entity_id}", response_model=CompanyResponse)
async def get_company(entity_id: str):
    """
    Get company details by entity ID.
    
    Example: GET /api/company/ent_abc123
    """
    builder = SafeQueryBuilder()
    query, params = builder.match_company_by_id(entity_id)
    results = await db_client.execute_query(query, params)
    
    if not results:
        raise HTTPException(status_code=404, detail="Company not found")
    
    return CompanyResponse(**results[0])

# Endpoint 2: Search companies
@app.get("/api/search", response_model=List[CompanyResponse])
async def search_companies(
    q: str = Query(..., min_length=2, max_length=100),
    limit: int = Query(10, ge=1, le=100)
):
    """
    Full-text search companies by name.
    
    Example: GET /api/search?q=Tesla&limit=5
    """
    builder = SafeQueryBuilder()
    query, params = builder.search_by_name(q, limit)
    results = await db_client.execute_query(query, params)
    return [CompanyResponse(**r) for r in results]

# Endpoint 3: Get company relationships
@app.get("/api/company/{entity_id}/relationships", response_model=NetworkResponse)
async def get_relationships(
    entity_id: str,
    depth: int = Query(1, ge=1, le=5),
    relationship_type: str = Query(None)
):
    """
    Get company relationships (N-degree network).
    
    Example: GET /api/company/ent_abc123/relationships?depth=2&relationship_type=HAS_SUBSIDIARY
    """
    builder = SafeQueryBuilder()
    query, params = builder.match_company_relationships(
        entity_id, relationship_type, depth
    )
    results = await db_client.execute_query(query, params)
    
    if not results:
        raise HTTPException(status_code=404, detail="Company not found")
    
    # Transform results into NetworkResponse
    center = results[0]["center"]
    related = [r for r in results[1:]]
    
    return NetworkResponse(
        center=CompanyResponse(**center),
        related=related,
        depth=depth,
        total_nodes=len(related) + 1,
        total_relationships=sum(1 for r in related if "rel" in r),
    )

# Endpoint 4: Health check
@app.get("/health")
async def health_check():
    """Health check endpoint."""
    is_healthy = await db_client.health_check()
    if not is_healthy:
        raise HTTPException(status_code=503, detail="Database unavailable")
    return {"status": "healthy"}

# Endpoint 5: Statistics
@app.get("/api/stats")
async def get_stats():
    """Get graph statistics."""
    company_count = await db_client.get_node_count("Company")
    person_count = await db_client.get_node_count("Person")
    
    return {
        "companies": company_count,
        "people": person_count,
        "timestamp": datetime.utcnow().isoformat(),
    }
```

**Test Cases**:
```python
@pytest.mark.asyncio
async def test_get_company():
    """Test GET /api/company/{entity_id}"""
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.get("/api/company/ent_abc123")
        
        assert response.status_code in [200, 404]
        if response.status_code == 200:
            data = response.json()
            assert "entity_id" in data
            assert "name" in data

@pytest.mark.asyncio
async def test_search_companies():
    """Test GET /api/search"""
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.get("/api/search?q=Tesla&limit=5")
        
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) <= 5

@pytest.mark.asyncio
async def test_health_check():
    """Test GET /health"""
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.get("/health")
        
        assert response.status_code == 200
        assert response.json()["status"] == "healthy"

@pytest.mark.asyncio
async def test_invalid_entity_id():
    """Test 404 for non-existent company."""
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.get("/api/company/invalid_id")
        
        assert response.status_code == 404
```

**Acceptance Criteria**:
- ✅ 5+ endpoints (company details, search, relationships, health, stats)
- ✅ Input validation (Pydantic models)
- ✅ Error handling (HTTP 400, 404, 500)
- ✅ Type hints + docstrings
- ✅ OpenAPI documentation (auto-generated)
- ✅ Query latency <500ms for depth-1 queries
- ✅ 100% test coverage
- ✅ Integration tests with Neo4j

---

#### **3.4: Caching Layer** (`api/cache.py`)

**Purpose**: Cache frequent queries (Redis)

**Functions**:
```python
class CacheLayer:
    """Redis caching wrapper."""
    
    def __init__(self, redis_url: str = "redis://localhost:6379"):
        self.redis = None
    
    async def connect(self):
        """Connect to Redis."""
        pass
    
    async def get(self, key: str) -> Optional[str]:
        """Get cached value."""
        pass
    
    async def set(
        self,
        key: str,
        value: str,
        ttl_seconds: int = 3600
    ):
        """Set cached value with TTL."""
        pass
    
    async def invalidate(self, key: str):
        """Remove from cache."""
        pass

# Usage in API:
@app.get("/api/company/{entity_id}")
async def get_company(entity_id: str):
    cache_key = f"company:{entity_id}"
    
    # Try cache first
    cached = await cache.get(cache_key)
    if cached:
        return json.loads(cached)
    
    # Query database
    results = await db_client.execute_query(...)
    
    # Cache for 1 hour
    await cache.set(cache_key, json.dumps(results), ttl_seconds=3600)
    
    return results
```

**Acceptance Criteria**:
- ✅ Redis connection pooling
- ✅ TTL support
- ✅ Cache invalidation
- ✅ Type hints + docstrings
- ✅ Integration tests with Redis

---

### Phase 3 Deliverables

**Files to Create**:
```
api/
├── __init__.py
├── main.py                # FastAPI app + endpoints
├── query_builder.py       # Safe query construction
├── graph_client.py        # Neo4j async client
├── cache.py               # Redis caching
├── models.py              # Pydantic response models
├── config.py              # Configuration (env vars)
└── tests/
    ├── test_query_builder.py
    ├── test_graph_client.py
    ├── test_endpoints.py
    ├── test_cache.py
    └── fixtures/
        └── sample_queries.json
```

**Success Criteria (End of Week 2)**:
- ✅ 5+ REST endpoints implemented
- ✅ OpenAPI documentation complete
- ✅ Query latency <500ms (depth-1 networks)
- ✅ 50+ test cases, 95%+ code coverage
- ✅ Caching layer functional (Redis)
- ✅ ruff + mypy + pytest all passing
- ✅ GitHub PR opened with API code
- ✅ README updated with API examples

---

## End-to-End Integration (Week 2, Friday)

### Testing the Full Pipeline

```bash
# 1. Start services
docker-compose up -d

# 2. Seed database with test data
python -m scrapers.sec_edgar --test-mode --num-companies 10

# 3. Run entity resolution
python -m entity_resolution.resolver --input data/companies.json --output data/resolved.json

# 4. Load into Neo4j
python -m graph_db.bulk_loader --input data/resolved.json

# 5. Start API server
uvicorn api.main:app --reload --host 0.0.0.0 --port 8000

# 6. Test endpoints
curl http://localhost:8000/health
curl http://localhost:8000/api/stats
curl "http://localhost:8000/api/search?q=Tesla&limit=5"
curl "http://localhost:8000/api/company/ent_abc123"
curl "http://localhost:8000/api/company/ent_abc123/relationships?depth=2"

# 7. View API docs
open http://localhost:8000/docs  # Swagger UI
```

### Demo Metrics

By end of Week 2, you should have:
- ✅ 500-1000 deduplicated entities in Neo4j
- ✅ REST API serving 5+ endpoints
- ✅ Search latency: <100ms
- ✅ Network queries (depth-1): <500ms
- ✅ 80%+ overall code coverage
- ✅ Full GitHub Actions CI/CD pipeline

---

## Checkpoint: Readiness for Phase 4 (Dashboard)

### Before Moving to Phase 4, Verify:

**✅ Checklist**:
- [ ] Phase 2: Entity resolution complete + 50+ tests
- [ ] Phase 3: REST API complete + 50+ tests
- [ ] All GitHub Actions checks passing (lint, type, tests)
- [ ] Neo4j populated with 500+ entities
- [ ] API latency verified (<500ms for queries)
- [ ] Redis caching working
- [ ] Code coverage: 80%+
- [ ] README: Setup guide complete
- [ ] GitHub Issues: No blockers

**If all ✅**: Ready for Phase 4 (React dashboard + graph visualization)

---

## Success Metrics Summary

| Metric | Target | Week 1 (Phase 2) | Week 2 (Phase 3) |
|--------|--------|------------------|------------------|
| **Code Coverage** | 80%+ | 95%+ | 80%+ |
| **Test Count** | 50+ | 25+ | 25+ |
| **Entities** | 1K+ | 500+ | 1K+ |
| **Query Latency** | <500ms | N/A | <500ms |
| **API Endpoints** | 5+ | N/A | 5 |
| **GitHub Actions** | ✅ pass | ✅ pass | ✅ pass |

---

## Next Escalation Points

If you hit blockers:

1. **Entity resolution accuracy <90%**: Adjust threshold (0.85 → 0.80 or 0.90) or revisit name normalization
2. **Query latency >500ms**: Add Neo4j indexes, profile slow queries, enable caching
3. **Test coverage <80%**: Add edge case tests (special characters, null values, large datasets)
4. **API errors**: Check Neo4j connection, verify Cypher syntax, add request logging

---

## Commands for Astra (Ready to Copy-Paste)

### To Start Phase 2:
```
"Based on the Phase 2 instructions, implement the Entity Resolution Engine:

1. Create entity_resolution/normalizer.py (3 functions, 15 test cases)
2. Create entity_resolution/matcher.py (2 functions, 10 test cases)
3. Create entity_resolution/resolver.py (3 functions + class, 15 test cases)

Acceptance criteria:
- Type hints on all functions
- Docstrings with examples
- Parameterized tests
- 100% test coverage
- <30 seconds for 10K entities

Output: Full code, tests, and integration with existing Phase 1 scrapers."
```

### To Start Phase 3:
```
"Based on the Phase 3 instructions, implement the REST API:

1. Create api/query_builder.py (4 functions, 10 test cases)
2. Create api/graph_client.py (class with 5 methods, 15 test cases)
3. Create api/main.py (5 FastAPI endpoints, 15 test cases)
4. Create api/cache.py (class with 4 methods, 10 test cases)

Acceptance criteria:
- All endpoints tested
- <500ms query latency
- Caching working
- OpenAPI docs auto-generated
- 100% test coverage

Output: Full code, tests, and integration tests."
```

---

**Status**: Ready to proceed with Phase 2-3 implementation  
**Estimated Timeline**: 2 weeks to working REST API  
**Success Condition**: MVP complete (Phase 1-3), ready for Phase 4 dashboard

