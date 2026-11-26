# CorpGraph: Tactical 2-Week Action Plan

**Current Phase**: Phase 2 → Phase 3 (Entity Resolution → REST API)  
**Timeline**: 2 weeks (Week 1: Sept 23-27, Week 2: Sept 30-Oct 4)  
**Success Outcome**: Working REST API with 500+ entities deduplicated in Neo4j

---

## WEEK 1: Entity Resolution Engine

### Focus
Implement fuzzy matching + entity deduplication with 95%+ test coverage.

### Monday-Wednesday (Days 1-3)

#### **Task 1.1: Set Up Project Structure** (2 hours)
```bash
# Create entity resolution package
mkdir -p corpgraph/entity_resolution/tests
touch corpgraph/entity_resolution/__init__.py
touch corpgraph/entity_resolution/normalizer.py
touch corpgraph/entity_resolution/matcher.py
touch corpgraph/entity_resolution/resolver.py
touch corpgraph/entity_resolution/tests/__init__.py
touch corpgraph/entity_resolution/tests/test_normalizer.py
touch corpgraph/entity_resolution/tests/test_matcher.py
touch corpgraph/entity_resolution/tests/test_resolver.py

# Add to requirements.txt
# - rapidfuzz==3.5.0  (fuzzy matching)
# - pytest-benchmark (performance testing)
```

**Acceptance**: Folder structure created, imports work, CI pipeline green

---

#### **Task 1.2: Implement Name Normalizer** (3 hours)
**File**: `corpgraph/entity_resolution/normalizer.py`

```python
# Key functions to implement:
# 1. normalize_company_name(name: str) -> str
#    - Strip corporate suffixes (15+ types)
#    - Lowercase
#    - Remove punctuation + extra spaces
# 2. extract_jurisdiction(address: str) -> str
# 3. extract_registration_number(value: str) -> str

# Test file: test_normalizer.py
# - 15+ test cases (edge cases: unicode, special chars, abbreviations)
# - Parameterized tests
# - 100% coverage
```

**Checklist**:
- [ ] Functions implemented with type hints
- [ ] Docstrings with examples
- [ ] 15+ test cases passing
- [ ] 100% code coverage
- [ ] ruff: OK
- [ ] mypy strict: OK

**Deliverable**: `entity_resolution/normalizer.py` + tests passing

---

#### **Task 1.3: Implement Fuzzy Matcher** (3 hours)
**File**: `corpgraph/entity_resolution/matcher.py`

```python
# Key functions to implement:
# 1. fuzzy_match(name1, name2, method="token_sort") -> float
#    - Use rapidfuzz (faster than fuzzywuzzy)
#    - Return confidence 0.0-1.0
# 2. calculate_match_confidence(company1, company2, weights=None) -> float
#    - Multi-field matching: name, jurisdiction, registration_id, incorporation_date
#    - Weighted scoring (40% name, 30% jurisdiction, 20% registration, 10% date)

# Test file: test_matcher.py
# - 10+ test cases (exact match, partial, typos, different companies)
# - Parameterized tests
# - Benchmark: <100ms for 1000 comparisons
# - 100% coverage
```

**Checklist**:
- [ ] Functions implemented with type hints
- [ ] rapidfuzz dependency added
- [ ] 10+ test cases passing
- [ ] Performance: <100ms for 1000 comparisons
- [ ] 100% code coverage
- [ ] ruff: OK
- [ ] mypy strict: OK

**Deliverable**: `entity_resolution/matcher.py` + tests passing + benchmarks

---

### Thursday-Friday (Days 4-5)

#### **Task 1.4: Implement Entity Resolver** (4 hours)
**File**: `corpgraph/entity_resolution/resolver.py`

```python
# Key components to implement:
# 1. resolve_entities(entities: List[Dict], threshold=0.85) -> Tuple
#    - Algorithm: pairwise matching → clustering → ID assignment
#    - Return: (deduplicated_entities, match_audit_trail)
# 2. assign_entity_ids(entities, clusters) -> List[Dict]
#    - Deterministic: sha256(jurisdiction + name)[:8]
#    - Idempotent (same input → same IDs)
# 3. EntityResolutionPipeline class
#    - Async batch processing (memory-efficient)
#    - get_resolution_report() → quality metrics

# Test file: test_resolver.py
# - 15+ test cases (small datasets, edge cases)
# - Performance: 10K entities in <30 seconds
# - Determinism test (same entities → same IDs)
# - Batch processing test
# - 100% coverage
```

**Checklist**:
- [ ] Resolver class implemented
- [ ] Clustering algorithm working
- [ ] ID assignment deterministic
- [ ] 15+ test cases passing
- [ ] Performance: 10K entities in <30 seconds
- [ ] 100% code coverage
- [ ] ruff: OK
- [ ] mypy strict: OK

**Deliverable**: `entity_resolution/resolver.py` + tests passing + performance verified

---

#### **Task 1.5: Integration Test** (2 hours)
**File**: `entity_resolution/tests/test_integration.py`

```python
# End-to-end test:
# 1. Load sample SEC data (10 companies)
# 2. Run normalizer → matcher → resolver
# 3. Verify deduplication accuracy (95%+)
# 4. Assign entity IDs
# 5. Check determinism

# Command to run:
# pytest entity_resolution/tests/test_integration.py -v
```

**Checklist**:
- [ ] Integration test passing
- [ ] Deduplication accuracy verified (95%+)
- [ ] IDs deterministic
- [ ] All tests passing
- [ ] GitHub Actions green

**Deliverable**: `test_integration.py` passing

---

#### **Task 1.6: GitHub PR + Documentation** (1 hour)

**Checklist**:
- [ ] Phase 2 code committed to new branch `feature/entity-resolution`
- [ ] GitHub PR created with description:
  ```
  ## Phase 2: Entity Resolution Engine
  
  - Normalizer: Standardize company names (15 suffixes, unicode)
  - Matcher: Fuzzy matching with confidence scoring (weighted multi-field)
  - Resolver: Clustering + deterministic entity ID assignment
  - Tests: 50+ cases, 100% coverage, performance benchmarks
  
  Acceptance:
  - ✅ 95%+ deduplication accuracy
  - ✅ 10K entities in <30 seconds
  - ✅ Deterministic ID assignment
  - ✅ All CI checks passing
  ```
- [ ] README updated with entity resolution section
- [ ] Example usage documented

**Deliverable**: GitHub PR ready for review

---

### Week 1 Success Criteria

By Friday, EOD:
```
✅ entity_resolution/normalizer.py (100% coverage, 15+ tests)
✅ entity_resolution/matcher.py (100% coverage, 10+ tests)
✅ entity_resolution/resolver.py (100% coverage, 15+ tests)
✅ Integration tests (end-to-end, 95%+ accuracy)
✅ GitHub PR opened (feature/entity-resolution)
✅ All CI checks passing (lint, type, tests)
✅ Code coverage: 95%+
```

**Metrics to Report**:
- Test count: 50+
- Code coverage: 95%+
- Performance: 10K entities in <30 seconds
- Deduplication accuracy: 95%+
- Lines of code: ~800-1000

---

## WEEK 2: REST API & Query Layer

### Focus
Expose graph queries via REST API with <500ms latency and full test coverage.

### Monday-Tuesday (Days 1-2)

#### **Task 2.1: Query Builder** (2 hours)
**File**: `corpgraph/api/query_builder.py`

```python
# SafeQueryBuilder class:
# 1. match_company_by_id(entity_id) → (query, params)
# 2. match_company_relationships(entity_id, rel_type, depth) → (query, params)
# 3. match_interlocking_directorates(person_id) → (query, params)
# 4. search_by_name(q, limit) → (query, params)
# 5. validate_query(query) → bool (injection prevention)

# Tests: 10+ cases (injection attempts, edge cases)
# 100% coverage
```

**Checklist**:
- [ ] SafeQueryBuilder implemented
- [ ] All 5 query methods working
- [ ] Injection prevention tested
- [ ] 10+ test cases passing
- [ ] 100% coverage
- [ ] ruff: OK
- [ ] mypy strict: OK

**Deliverable**: `api/query_builder.py` + tests passing

---

#### **Task 2.2: Neo4j Async Client** (2 hours)
**File**: `corpgraph/api/graph_client.py`

```python
# Neo4jClient class:
# 1. connect() → establish connection
# 2. close() → close connection
# 3. execute_query(query, params, timeout_ms) → List[Dict]
# 4. get_node_count(label) → int
# 5. health_check() → bool

# Features:
# - Connection pooling
# - Query timeouts (30s default)
# - Error handling + retries
# - Async/await support

# Tests: 15+ cases (connection, query execution, timeouts)
# Integration tests with running Neo4j
```

**Checklist**:
- [ ] Neo4jClient class implemented
- [ ] Async/await support
- [ ] Connection pooling working
- [ ] Timeouts functional
- [ ] 15+ test cases passing (with running Neo4j)
- [ ] 100% coverage
- [ ] ruff: OK
- [ ] mypy strict: OK

**Deliverable**: `api/graph_client.py` + tests passing + Neo4j running

---

#### **Task 2.3: FastAPI Endpoints** (3 hours)
**File**: `corpgraph/api/main.py`

```python
# FastAPI app with 5 endpoints:
# 1. GET /health → {"status": "healthy"}
# 2. GET /api/stats → {"companies": int, "people": int}
# 3. GET /api/company/{entity_id} → CompanyResponse
# 4. GET /api/search?q=...&limit=... → List[CompanyResponse]
# 5. GET /api/company/{entity_id}/relationships?depth=...&rel_type=... → NetworkResponse

# Pydantic models:
# - CompanyResponse
# - NetworkResponse
# - ErrorResponse

# Tests: 15+ cases (success, 404, validation errors, performance)
```

**Checklist**:
- [ ] FastAPI app created
- [ ] 5 endpoints implemented
- [ ] Pydantic response models
- [ ] Input validation (query parameters)
- [ ] Error handling (400, 404, 500)
- [ ] 15+ test cases passing
- [ ] OpenAPI docs at /docs
- [ ] 100% coverage
- [ ] ruff: OK
- [ ] mypy strict: OK

**Deliverable**: `api/main.py` + Pydantic models + tests passing + docs

---

### Wednesday (Day 3)

#### **Task 2.4: Query Performance Optimization** (3 hours)

**Performance Target**: <500ms for depth-1 network queries

```bash
# 1. Create indexes on frequently queried fields
# Cypher:
CREATE INDEX idx_company_entity_id FOR (c:Company) ON (c.entity_id);
CREATE INDEX idx_company_registration FOR (c:Company) ON (c.registration_num);

# 2. Profile slow queries
# EXPLAIN profile_query

# 3. Add query limits + timeouts
# - Max depth: 5 degrees
# - Max result set: 1000 nodes
# - Query timeout: 30 seconds

# 4. Benchmark 3 query types
# - Company by ID: <100ms
# - Search (20 results): <200ms
# - Network (depth-1, 100 nodes): <500ms
```

**Checklist**:
- [ ] Indexes created on Neo4j
- [ ] Query profiles reviewed
- [ ] Performance benchmarks run
- [ ] All queries <500ms for target dataset
- [ ] Limits + timeouts enforced
- [ ] Monitoring/logging in place

**Deliverable**: Optimized queries + performance report

---

#### **Task 2.5: Caching Layer** (2 hours)
**File**: `corpgraph/api/cache.py`

```python
# CacheLayer class (Redis):
# 1. connect() → establish Redis connection
# 2. get(key) → Optional[str]
# 3. set(key, value, ttl_seconds) → None
# 4. invalidate(key) → None

# Usage in endpoints:
# - Cache company details (1 hour TTL)
# - Cache search results (15 min TTL)
# - Cache network queries (30 min TTL)

# Tests: 10+ cases (get, set, TTL, invalidation)
# Integration with Redis
```

**Checklist**:
- [ ] CacheLayer class implemented
- [ ] Redis connection working
- [ ] TTL support functional
- [ ] Cache invalidation working
- [ ] 10+ test cases passing
- [ ] Integration with endpoints
- [ ] 100% coverage
- [ ] ruff: OK
- [ ] mypy strict: OK

**Deliverable**: `api/cache.py` + Redis integration + tests passing

---

### Thursday (Day 4)

#### **Task 2.6: Integration Test + End-to-End Flow** (3 hours)

```bash
# Full pipeline:
# 1. Start services: docker-compose up -d
# 2. Load test data: python -m scrapers.sec_edgar --test-mode --num-companies 50
# 3. Run entity resolution: python -m entity_resolution.resolver
# 4. Load into Neo4j: python -m graph_db.bulk_loader
# 5. Start API: uvicorn api.main:app --reload
# 6. Test endpoints: curl http://localhost:8000/health, etc.

# Acceptance:
# - 500+ entities in Neo4j
# - All endpoints responding
# - Query latency <500ms
# - Search latency <200ms
# - Health check passing
```

**Checklist**:
- [ ] Docker services running
- [ ] Test data loaded (50+ companies)
- [ ] Entity resolution complete
- [ ] Graph loaded into Neo4j
- [ ] API server started
- [ ] All endpoints tested + working
- [ ] Performance verified
- [ ] No errors in logs

**Deliverable**: Full pipeline working end-to-end

---

#### **Task 2.7: Documentation + README** (1 hour)

**Update README.md** with:

```markdown
## Phase 2-3: Entity Resolution & REST API

### Running the Full Pipeline

```bash
# 1. Start Neo4j + Redis
docker-compose up -d

# 2. Load test data
python -m scrapers.sec_edgar --test-mode --num-companies 100

# 3. Run entity resolution
python -m entity_resolution.resolver \
  --input data/companies.json \
  --output data/resolved.json

# 4. Load into graph
python -m graph_db.bulk_loader --input data/resolved.json

# 5. Start API server
uvicorn api.main:app --reload

# 6. Test endpoints
curl http://localhost:8000/health
curl "http://localhost:8000/api/search?q=Tesla"
```

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /health | Health check |
| GET | /api/stats | Graph statistics |
| GET | /api/search | Search companies |
| GET | /api/company/{id} | Company details |
| GET | /api/company/{id}/relationships | Network query |

### Performance Benchmarks

- Search: <200ms
- Company lookup: <100ms
- Network (depth-1): <500ms
- Deduplication: 10K entities in <30s
```

**Checklist**:
- [ ] README updated with API section
- [ ] All commands tested + working
- [ ] Examples added
- [ ] Performance documented

**Deliverable**: Updated README with API docs

---

### Friday (Day 5)

#### **Task 2.8: GitHub PR + Review** (1 hour)

**Checklist**:
- [ ] Phase 3 code committed to `feature/rest-api`
- [ ] GitHub PR created with description:
  ```
  ## Phase 3: REST API & Query Layer
  
  - Query builder: Safe Cypher construction (no injection)
  - Neo4j client: Async, connection pooling, timeouts
  - FastAPI endpoints: 5 endpoints (health, stats, search, company, network)
  - Caching: Redis integration (1-hour TTL)
  - Performance: <500ms query latency verified
  - Tests: 50+ cases, 100% coverage
  
  Acceptance:
  - ✅ All endpoints working
  - ✅ <500ms latency (depth-1 networks)
  - ✅ 100% test coverage
  - ✅ OpenAPI docs complete
  - ✅ All CI checks passing
  ```
- [ ] Code review completed
- [ ] Ready to merge

**Deliverable**: Phase 3 PR ready for merge

---

#### **Task 2.9: Final Verification** (1 hour)

```bash
# Run full test suite
pytest tests/ -v --cov=corpgraph --cov-report=html

# Check coverage
# Expected: 80%+ across both phases

# Run CI pipeline
# GitHub Actions: lint, type-check, tests

# Manual testing
# - Start API server
# - Test all 5 endpoints
# - Verify latency <500ms
# - Check OpenAPI docs
```

**Checklist**:
- [ ] All tests passing (lint, type, unit, integration)
- [ ] Code coverage: 80%+
- [ ] GitHub Actions: green
- [ ] API server: running
- [ ] Endpoints: all working
- [ ] Docs: complete

**Deliverable**: Full Phase 2-3 complete, ready for Phase 4

---

## Week 2 Success Criteria

By Friday, EOD:
```
✅ api/query_builder.py (100% coverage, 10+ tests)
✅ api/graph_client.py (100% coverage, 15+ tests)
✅ api/main.py (100% coverage, 15+ tests)
✅ api/cache.py (100% coverage, 10+ tests)
✅ End-to-end integration (500+ entities, all endpoints working)
✅ Performance verified (<500ms queries)
✅ GitHub PR opened (feature/rest-api)
✅ All CI checks passing (lint, type, tests)
✅ Code coverage: 80%+
```

**Metrics to Report**:
- API endpoints: 5
- Test count: 50+
- Code coverage: 80%+
- Query latency: <500ms
- Search latency: <200ms
- Entities loaded: 500-1000
- Lines of code: ~1200-1500

---

## Daily Standup Template (Share with Astra)

**Format**: Each day, provide update like this:

```
## Day X Status

✅ Completed:
- Task description
- Test coverage: X%
- Blockers: None

🚧 In Progress:
- Task description
- Est. completion: EOD

⚠️ Blockers:
- Issue description
- Impact: On query performance / critical path
- Help needed: [specific question]

📊 Metrics:
- Tests written: X
- Coverage: Y%
- Performance: Z ms

Plan for Tomorrow:
- Task 1
- Task 2
```

---

## Escalation Criteria

**Immediate escalation if**:
1. Any test fails and can't be fixed in <1 hour
2. Query latency >1 second (need investigation)
3. Code coverage drops below 80%
4. Neo4j errors (connection, query syntax)
5. Dependency conflicts

**For Astra escalation, ask**:
- Rerun the last task with more detail
- Simplify the component (defer non-essential features)
- Add logging to debug the issue
- Suggest alternative approach

---

## Final Checklist: Before Phase 4

**Phase 2-3 Complete?**
- [ ] Entity resolution: 95%+ accuracy
- [ ] 500+ entities deduplicated in Neo4j
- [ ] REST API: 5 endpoints working
- [ ] Performance: <500ms for queries
- [ ] Tests: 80%+ coverage
- [ ] CI: All checks passing
- [ ] Docs: API reference complete
- [ ] GitHub: PRs merged

**If all checked**: Ready for Phase 4 (React dashboard)

---

**Timeline**: 2 weeks  
**Effort**: 40-50 hours (Astra coding) + 5-10 hours (you testing/feedback)  
**Outcome**: Working REST API with 500+ deduplicated entities  
**Success Criteria**: All Phase 1-3 complete, ready to demo to stakeholders

