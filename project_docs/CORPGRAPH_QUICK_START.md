# CorpGraph: Quick Start for Phase 2-3

**Status**: Phase 1 ✅ Complete | Phase 2-3 🚀 Starting Now  
**Timeline**: 2 weeks  
**Success Outcome**: Working REST API + 500+ deduplicated entities

---

## TL;DR: What's Done, What's Next

### ✅ Phase 1 Complete (Sept 23)
- SEC EDGAR scraper (Exhibit 21 subsidiaries)
- Neo4j schema + batch loader
- 22 tests, 83.74% coverage
- GitHub Actions CI/CD
- Local development environment (docker-compose)

### 🚀 Phase 2-3 Next (Sept 23 - Oct 4)
- **Phase 2 (Week 1)**: Entity Resolution (fuzzy matching, deduplication)
- **Phase 3 (Week 2)**: REST API (query endpoints, caching, performance)

### 🎯 End Result
- 500-1000 deduplicated entities in Neo4j
- 5 REST endpoints (<500ms latency)
- Full test coverage (80%+)
- Ready for Phase 4 (React dashboard)

---

## How to Use These Instructions

### Option 1: Give Everything to Astra (Minimal Your Involvement)
```
1. Copy CORPGRAPH_PHASE_2_3_INSTRUCTIONS.md
2. Copy CORPGRAPH_TACTICAL_PLAN.md
3. Paste both into ChatGPT Astra message:

   "Based on these Phase 2-3 instructions, implement the Entity Resolution Engine
   and REST API layer for CorpGraph.
   
   Start with Phase 2.1-2.5 (entity resolution).
   Then Phase 3.1-3.5 (REST API).
   
   Follow the tactical plan's timeline (Week 1 = entity resolution, Week 2 = API).
   
   [PASTE BOTH INSTRUCTIONS HERE]"

4. Sit back. Astra codes, you test daily (~1 hour/day review)
```

### Option 2: Pair With Astra (Active Collaboration)
```
1. Day 1 (Monday morning):
   - Read CORPGRAPH_PHASE_2_3_INSTRUCTIONS.md
   - Open CORPGRAPH_TACTICAL_PLAN.md (Day 1 tasks)
   - Chat with Astra: "Let's build Phase 2. Start with normalizer.py"

2. Each day:
   - Astra codes (2-3 hours)
   - You review + test locally (30 min)
   - Feedback: "This works! One issue: X"
   - Astra iterates (30 min)

3. Friday: Demo week's work, plan next week
```

### Option 3: DIY (No Astra, You Code)
```
1. Follow CORPGRAPH_TACTICAL_PLAN.md day-by-day
2. For each task: Read spec, code, test, iterate
3. Your pace: Full-time = 2 weeks, Part-time = 4-6 weeks
```

---

## Key Files to Reference

| File | Purpose | Read When |
|------|---------|-----------|
| **CORPGRAPH_PHASE_2_3_INSTRUCTIONS.md** | Full technical spec (components, code examples, tests) | Starting Phase 2 or 3 |
| **CORPGRAPH_TACTICAL_PLAN.md** | Day-by-day task breakdown | Daily standup with Astra |
| **CORPGRAPH_META_PROMPT.md** | Strategic philosophy | Stuck on scope / decisions |
| **CORPGRAPH_ASTRA_PROMPT.md** | Original MVP spec (reference) | Understanding overall architecture |

---

## Daily 5-Minute Standup

**Format to share with Astra daily**:

```
## [Date] Standup

✅ Yesterday:
- [Task name]: [Status]
  Tests: X passing, Y failing | Coverage: Z%

🚧 Today:
- [Task name]: Target EOD

⚠️ Blockers:
- [Issue]: [Impact]

📊 Metrics:
- Tests: X passing
- Coverage: Y%
- Performance: Z ms

🔗 GitHub:
- Branch: feature/entity-resolution (or feature/rest-api)
- PRs: [link]
```

---

## Checkpoints: When to Pause & Review

### End of Day 2 (Tuesday)
**Phase 2.1-2.2 should be done**:
- [ ] Normalizer implemented + 15 tests passing
- [ ] Matcher implemented + 10 tests passing
- [ ] Can run: `pytest entity_resolution/ -v`

**If not on track**: Adjust scope (reduce test cases?) or ask Astra for help

---

### End of Day 3 (Wednesday)
**Phase 2.3 should be done**:
- [ ] Resolver implemented + 15 tests passing
- [ ] Integration test passing (end-to-end)
- [ ] Can run: `python -m entity_resolution.resolver --test-mode`

**If not on track**: Are tests too complex? Can we simplify?

---

### End of Week 1 (Friday)
**All Phase 2 should be done**:
- [ ] 50+ tests passing
- [ ] 95%+ code coverage
- [ ] 10K entities resolved in <30 seconds
- [ ] GitHub PR opened (feature/entity-resolution)

**If not on track**: Did Week 2 start late? Push Phase 3 by 1 day?

---

### End of Week 2 (Friday)
**All Phase 3 should be done**:
- [ ] 5 REST endpoints working
- [ ] <500ms query latency verified
- [ ] 50+ tests passing
- [ ] 80%+ code coverage
- [ ] GitHub PR opened (feature/rest-api)
- [ ] README updated
- [ ] Ready for Phase 4 demo

**If not on track**: Critical blocker? Need to defer phase 4 (dashboard) by 1 week?

---

## Common Issues & Fixes

### Issue: Tests failing, high variance in latency
**Cause**: Entity resolution threshold too aggressive (matching non-duplicates)  
**Fix**: Lower threshold from 0.85 → 0.80, then validate manually on 20 samples

### Issue: Query latency >1 second
**Cause**: Missing Neo4j indexes or Cartesian product in query  
**Fix**: Add indexes, profile query with EXPLAIN, rewrite Cypher

### Issue: Code coverage drops below 80%
**Cause**: Edge cases not tested (null values, unicode, malformed data)  
**Fix**: Add parameterized tests for common edge cases

### Issue: Neo4j connection fails
**Cause**: Docker container not running or wrong credentials  
**Fix**: `docker-compose up -d` and check `.env` file has correct password

### Issue: Astra over-engineers solution
**Cause**: Implementing "perfect" rather than MVP-minimum  
**Fix**: Ask Astra: "Simplify. This needs to ship in 2 weeks. Drop non-essential features."

---

## Commands You'll Use Daily

```bash
# Test entity resolution
pytest entity_resolution/ -v --cov=entity_resolution

# Test API
pytest api/ -v --cov=api

# Run full test suite
pytest tests/ -v --cov=corpgraph --cov-report=html

# Start Neo4j + Redis
docker-compose up -d

# Test SEC scraper (test mode, no real API calls)
python -m scrapers.sec_edgar --test-mode --num-companies 10

# Run entity resolution
python -m entity_resolution.resolver \
  --input data/companies.json \
  --output data/resolved.json

# Load into graph
python -m graph_db.bulk_loader --input data/resolved.json

# Start API server
uvicorn api.main:app --reload

# Test endpoints
curl http://localhost:8000/health
curl http://localhost:8000/api/stats
```

---

## Success Looks Like

### End of Week 1
```
$ pytest entity_resolution/ -v
================================ 50 passed in 2.34s ================================

$ python -m entity_resolution.resolver --test-mode
Resolving 10,000 entities...
✅ Complete in 18.5 seconds
Deduplication rate: 4.2% (425 duplicates found)
Average confidence: 0.93
```

### End of Week 2
```
$ pytest api/ -v
================================ 50 passed in 3.12s ================================

$ curl http://localhost:8000/health
{"status": "healthy"}

$ curl http://localhost:8000/api/stats
{"companies": 850, "people": 1200, "timestamp": "2026-09-30..."}

$ curl "http://localhost:8000/api/search?q=Tesla&limit=5"
[{"entity_id": "ent_abc123", "name": "Tesla, Inc.", ...}]

$ curl "http://localhost:8000/api/company/ent_abc123/relationships?depth=1"
{"center": {...}, "related": [...], "depth": 1, "total_nodes": 45}
```

---

## Next Steps: Right Now

### Step 1: Choose Your Approach (5 min)
- [ ] Option 1: Give everything to Astra (minimal your time)
- [ ] Option 2: Pair with Astra (active collaboration)
- [ ] Option 3: DIY (you code, use spec as guide)

### Step 2: Prepare Your Environment (10 min)
```bash
# Make sure Phase 1 is working
cd corpgraph/
docker-compose up -d
pytest tests/ -v  # Should pass 22 tests

# Create feature branches
git checkout -b feature/entity-resolution

# Optional: Seed some test data
python -m scrapers.sec_edgar --test-mode --num-companies 20
```

### Step 3: Start Implementation (Now)
- **If Option 1/2**: Copy Phase 2 instructions → Give to Astra
- **If Option 3**: Read Phase 2.1 spec → Start coding normalizer.py

---

## When You're Stuck

### Technical blockers → Astra
```
"I'm seeing [error]. Can you debug? 

Here's what I tried: [steps]
Here's the error: [log output]
Can you suggest next steps?"
```

### Scope/timeline questions → Meta-prompt
Read CORPGRAPH_META_PROMPT.md (philosophy section)

### Specific code examples → Spec
Read CORPGRAPH_PHASE_2_3_INSTRUCTIONS.md (find the component)

### Daily planning → Tactical plan
Read CORPGRAPH_TACTICAL_PLAN.md (find today's date)

---

## Celebrate Wins

- **Normalizer done** (Day 1): ✅ Foundation set
- **Matcher done** (Day 2): ✅ Core algorithm working
- **Resolver done** (Day 3): ✅ Can deduplicate entities
- **First 500 entities loaded** (Day 4): ✅ Real data in graph
- **API server running** (Day 5): ✅ Endpoints working
- **Query latency <500ms** (Day 8): ✅ Performance target hit
- **Phase 2-3 complete** (Day 10): ✅ MVP almost ready

---

## FAQ

**Q: Can I skip Phase 2 (entity resolution)?**  
A: No. If you don't deduplicate, graph queries will return duplicates. Must do.

**Q: How many tests do I really need?**  
A: 80%+ coverage minimum. For Phase 2-3: 100+ tests across both phases.

**Q: What if latency >500ms?**  
A: Add Neo4j indexes, profile queries, reduce result set size, enable caching.

**Q: Can I start Phase 4 (dashboard) early?**  
A: No. API must be working first. Dashboard just visualizes what API returns.

**Q: How do I measure success?**  
A: By metrics: entities deduplicated, query latency, test coverage, endpoint responses.

**Q: What if I'm behind schedule?**  
A: Reduce scope (e.g., 3 endpoints instead of 5 in Week 2). Ship MVP first, polish later.

---

## Your Role (Next 2 Weeks)

1. **Daily** (15-30 min): Review Astra's code, test locally, provide feedback
2. **Every 2-3 days** (1 hour): Verify performance, run full test suite, check coverage
3. **Friday** (1 hour): Demo week's work, plan next week
4. **Blockers** (ad-hoc): Escalate issues, help debug, adjust scope if needed

**Total time: 5-10 hours/week** (very manageable)

---

## Go Time 🚀

**You have**:
- ✅ Phase 1 working (SEC scraper + schema)
- ✅ Technical spec (PHASE_2_3_INSTRUCTIONS)
- ✅ Day-by-day plan (TACTICAL_PLAN)
- ✅ Astra ready to code

**Missing**:
- ❓ 30 min to read this guide
- ❓ 1 hour to give Astra Phase 2-3 instructions
- ❓ 5-10 hours over 2 weeks to test + iterate

**Next action**:
1. Pick your approach (Option 1/2/3)
2. Give Astra Phase 2 instructions
3. Start standup tomorrow

---

**You've got this.** Phase 1 already proved the architecture works. Now it's just scaling + testing.

**2 weeks to working REST API with 500+ deduplicated entities. Go.** 🎯

