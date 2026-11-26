# CorpGraph: Meta-Prompt for Strategic Redirection & Execution

## PURPOSE
This meta-prompt is a **one-time strategic directive** to reorient the CorpGraph project and establish a unified execution framework with ChatGPT Astra. It defines project philosophy, trade-offs, and decision-making principles.

---

## CORE PHILOSOPHY

### 1. **Focus Over Features**
- **Current State**: Document defines 100+ edge cases, unlimited data sources, perfect entity resolution
- **Redirection**: Focus on **working MVP in 4 weeks** with 80% confidence over perfect system in 12 weeks with 95% confidence
- **Principle**: Ship, measure, iterate. Perfection is the enemy of progress.

### 2. **Data Over Sophistication**
- **Current State**: Emphasis on fuzzy matching algorithms, confidence scoring, multi-field validation
- **Redirection**: Get **high-quality, deduplicated data in the graph first**. Complex algorithms are secondary.
- **Principle**: A simple matcher with real data beats a sophisticated matcher with zero data.

### 3. **Open-Source Over Proprietary**
- **Current State**: No mention of community, contributions, or ecosystem alignment
- **Redirection**: Build as **open-source from day one**. License: Apache 2.0 or GPL-3.0. Accept contributions.
- **Principle**: The community multiplies your leverage. A maintained open-source project attracts collaborators.

### 4. **Dependency on Standards, Not Home-Grown Solutions**
- **Current State**: Document implies building entity resolution "custom"
- **Redirection**: Use **proven libraries** (rapidfuzz, Wikidata dumps, SEC-Edgar Python libraries). Only build what doesn't exist.
- **Principle**: "Don't reinvent the wheel." Use existing tools; only customize where unique value is captured.

### 5. **Incremental Validation Over Perfect Planning**
- **Current State**: 8-week roadmap, many speculative components
- **Redirection**: **2-week sprints with working deliverables**. Demo to stakeholders every sprint.
- **Principle**: Real feedback beats theoretical planning. Validate assumptions early.

---

## STRATEGIC PIVOTS FROM ORIGINAL DOCUMENT

### PIVOT 1: Scope Boundaries (Stricter)

| Aspect | Original | **Redirected** |
|--------|----------|----------------|
| **Data Sources** | 10+ (SEC, OpenCorporates, Patents, WHOIS, Customs, etc.) | **3-4 high-quality sources** (SEC EDGAR, OpenCorporates, Wikidata, Google Patents) |
| **Entity Types** | Companies, Persons, Addresses, Assets | **Companies + Persons only** (for MVP) |
| **Relationships** | 12 relationship types | **5 core relationships**: HAS_SUBSIDIARY, PARENT_OF, DIRECTOR_OF, SUPPLIER_TO, CO_PATENT_HOLDER |
| **Confidence Scoring** | Complex multi-field validation | **Simple: 0.8+ = match, <0.8 = no match** |
| **Query Depth** | Unlimited | **Max 5 degrees** (practical limit: ~500 nodes per query) |
| **Time Horizon** | 8 weeks | **4 weeks MVP, 8 weeks production** |

**Rationale**: Narrower scope = faster delivery = earlier market feedback = better pivot decisions.

---

### PIVOT 2: Data Quality Over Quantity

**Original Assumption**: Scrape everything, deduplicate later, iterate.

**Redirected Approach**:
1. **Start with SEC EDGAR subsidiary data** (manually curated, highest quality)
2. **Add OpenCorporates** (verified registrations)
3. **Cross-reference with Wikidata** (Wikipedia-sourced, well-maintained)
4. **Manually verify top 100 nodes** to establish ground truth
5. **Then scale** to 100K+ entities

**Reasoning**: 
- SEC subsidiaries are **officially disclosed**, near-zero error rate
- Starting with 5K high-quality nodes > 50K low-quality nodes
- Establishes credibility ("These are verified company hierarchies")
- Entity resolution accuracy improves with better input data

---

### PIVOT 3: User-Centric MVP vs. Engineer-Centric Architecture

**Original Focus**: Perfect system architecture, 5-layer stack, comprehensive schema.

**Redirected Focus**: 
1. **Week 1-2**: Get data + graph working (command-line CRUD)
2. **Week 3**: Simple REST API (curl-able)
3. **Week 4**: Minimal web UI (search + network explorer)
4. **Week 5+**: Polish, features, documentation

**Why**: Users don't care about architecture. They care: *"Can I find company relationships?"*

---

### PIVOT 4: Entity Resolution: Simple First, Sophisticated Later

**Original**: Implement Jaro-Winkler + Levenshtein + metadata validation in week 2.

**Redirected**:
- **Phase 1 (Week 1)**: Exact match + fuzzy string distance (rapidfuzz)
- **Phase 2 (Week 3)**: Add registration ID + jurisdiction cross-check
- **Phase 3 (Week 6)**: Probabilistic matching (if needed after seeing real data)
- **Phase 4 (Week 8+)**: Machine learning (if data volume justifies)

**Reasoning**: Overfitting to an unknown problem. Start simple, evolve based on errors observed.

---

### PIVOT 5: Open-Source Sustainability Model

**Original**: No mention of community, governance, sustainability.

**Redirected**:
1. **From day one**: GitHub with CONTRIBUTING.md, issue templates, roadmap
2. **Community-first**: Issues labeled `good-first-issue`, detailed PR guidelines
3. **Sustainable maintenance**: Monthly release notes, changelog, backward compatibility policy
4. **Monetization-optional**: Data-as-a-service layer (optional) after MVP is proven
5. **Governance**: BDFL (Benevolent Dictator for Life) model initially, move to steering committee at 50+ contributors

**Reasoning**: Open-source projects survive because communities maintain them. Design for contribution from the start.

---

## REDIRECTED TECHNICAL ROADMAP

### **WEEK 1: Data Foundation**
- [ ] Set up Git repo with CI/CD (GitHub Actions)
- [ ] Provision Neo4j (Docker)
- [ ] Build SEC EDGAR scraper (manually curated 100 companies, focus on Exhibit 21)
- [ ] Parse & normalize subsidiary data to JSON
- [ ] Ingest into Neo4j (~500 nodes, 1000+ relationships)
- [ ] Verify no duplicates (manual spot-check of top 20)
- **Deliverable**: `python -m scrapers.sec_edgar` produces clean graph data
- **Success**: 500 nodes in Neo4j, all verified by hand

---

### **WEEK 2: Entity Resolution + Scale**
- [ ] Add OpenCorporates scraper (registration IDs for same companies)
- [ ] Build simple fuzzy matcher (rapidfuzz wrapper)
- [ ] Implement entity ID assignment (deduplicate across sources)
- [ ] Manual verification of deduplication (spot-check 50 matches)
- [ ] Scale to 2-3K nodes (iterate on matcher accuracy)
- **Deliverable**: `python -m entity_resolution.resolve` produces deduplicated JSON
- **Success**: 95%+ deduplication accuracy on sample dataset

---

### **WEEK 3: Graph Querying + REST API**
- [ ] Implement core Cypher queries (direct relationships, N-degree networks)
- [ ] Wrap queries in FastAPI endpoints (GET /api/company/{id}, etc.)
- [ ] Add caching layer (Redis)
- [ ] Write OpenAPI docs (auto-generated)
- [ ] Write 50+ integration tests (query correctness)
- **Deliverable**: `uvicorn api.main:app --reload` starts API server
- **Success**: All endpoints return results in <500ms, 80%+ test coverage

---

### **WEEK 4: Dashboard + MVP Launch**
- [ ] React frontend (scaffolded with Vite)
- [ ] Cytoscape.js graph visualization
- [ ] Search interface (company name/registration)
- [ ] Network explorer (depth selector, relationship filters)
- [ ] Responsive design
- [ ] Deploy Docker image to DockerHub
- **Deliverable**: `docker-compose up && open http://localhost:3000`
- **Success**: Dashboard loads in <2 seconds, graph renders smoothly

---

### **WEEKS 5-8: Production Hardening**
- [ ] Scale to 10K+ entities (add Wikidata, Google Patents)
- [ ] Performance optimization (query caching, index tuning)
- [ ] Monitoring & alerting (Prometheus + Grafana)
- [ ] User onboarding (tutorial, sample queries)
- [ ] Security (input validation, rate limiting, CORS)
- [ ] Documentation (setup guide, API reference, troubleshooting)
- [ ] Community engagement (discussion forum, contribute guide)

---

## REDIRECTION: DECISION-MAKING FRAMEWORK

### Question: *Should we build feature X?*

Apply this filter:

1. **Is it required for MVP?** (Search, network explorer, direct relationships)
   - YES → Build immediately
   - NO → Go to step 2

2. **Will it take >1 week?**
   - YES → Defer to post-MVP
   - NO → Go to step 3

3. **Does it improve user experience by >10%?**
   - YES → Build
   - NO → Defer

**Example Application**:
- **Multi-language support**: NO (out of scope) → DEFER
- **Advanced entity resolution**: Partial (fuzzy matching is required) → BUILD (simple version)
- **Export to CSV**: NO (<10% impact) → DEFER
- **Search autocomplete**: Partial (improves UX) → BUILD (if time permits in week 4)
- **Sentiment analysis**: NO (explicitly out of scope) → DEFER

---

## REDIRECTION: RISK MANAGEMENT

### **Critical Risks**

| Risk | Impact | Mitigation |
|------|--------|-----------|
| Entity resolution accuracy is poor | 🔴 High | Start with high-quality sources (SEC), manual verification on first 100 nodes, conservative matching (only 0.9+ confident) |
| Neo4j performance on large graphs | 🔴 High | Load test weekly (1K, 10K, 100K nodes), add query timeouts & limits, profile slow queries early |
| Data sources change/break | 🟡 Medium | Keep scraper code modular, version API responses, maintain alternative data sources |
| Team abandons project | 🔴 High | Open-source from day 1, detailed documentation, low bus factor (no single person holds knowledge) |
| Scope creep (adding 20 features) | 🟡 Medium | Strict MVP boundaries, weekly standups with stakeholders, "no" is a complete answer |

### **Mitigation Playbook**
1. **Weekly demos** to stakeholders (even if unfinished)
2. **Sprint retrospectives** (what went wrong? How do we adapt?)
3. **Automated monitoring** (uptime, query latency, error rates)
4. **Community feedback channels** (GitHub Issues, Discord, mail list)

---

## REDIRECTION: MEASUREMENT & SUCCESS

### **4-Week MVP Success Criteria**
- ✅ 100+ GitHub stars (community interest)
- ✅ 3K+ entities in graph (credible data volume)
- ✅ <500ms query latency (feels fast)
- ✅ 10+ reported bugs (means people are using it)
- ✅ 3+ pull requests from community (proof of contribution culture)

### **8-Week Production Success Criteria**
- ✅ 10K+ entities in graph
- ✅ <100ms query latency (optimized)
- ✅ 500+ GitHub stars
- ✅ Documentation: setup, API, contribution guide complete
- ✅ CI/CD: All tests passing, automated deployment
- ✅ Monitoring: Error rates, query performance, uptime visible
- ✅ 10+ active community contributors

### **Long-Term Vision (3-6 months)**
- 🎯 100K+ entities (comprehensive corporate landscape)
- 🎯 Integration with other OSINT tools (use as data backend for investigative platforms)
- 🎯 Commercial data layer (premium: real-time M&A data, executive networks)
- 🎯 Research papers (publish findings on network topology, corporate concentration)

---

## REDIRECTION: TOOLING & ENVIRONMENT

### **Recommended Tools for Astra**

| Tool | Purpose | Alternative |
|------|---------|-------------|
| **Poetry** | Dependency management | pip + requirements.txt |
| **pytest** | Testing framework | unittest |
| **GitHub Actions** | CI/CD | GitLab CI, CircleCI |
| **Docker** | Containerization | Kubernetes (overkill for MVP) |
| **Neo4j Aura** | Managed database | Self-hosted Neo4j, Memgraph |
| **Sentry** | Error tracking | CloudWatch, ELK |
| **Vercel** | Frontend deployment | Netlify, GitHub Pages |

### **Development Environment Setup** (Single Command)
```bash
git clone https://github.com/NielHitesh001/corpgraph.git
cd corpgraph
docker-compose up -d
python -m venv venv && source venv/bin/activate
pip install -e ".[dev]"
pytest tests/
# Done — all services running locally
```

---

## REDIRECTION: COMMUNICATION STRATEGY

### **Stakeholders & Messages**

1. **Engineering Team**: 
   - *"We're shipping a working MVP in 4 weeks. We're using proven libraries (rapidfuzz, Neo4j), not reinventing."*
   
2. **Data/Compliance Teams**:
   - *"Data sources are all public, no web scraping of non-public data. SEC filings, OpenCorporates, Wikipedia."*
   
3. **Business/Leadership**:
   - *"MVP: Corporate relationship discovery tool. Use case: Due diligence, supply chain mapping, competitor intelligence."*
   
4. **Community**:
   - *"Open-source OSINT knowledge graph. Built by the community, for the community. Contribute!"*

---

## REDIRECTION: ROLL-OUT CHECKLIST

- [ ] **Create GitHub repository** (public, Apache 2.0 license)
- [ ] **Write README.md** with project overview, quick start, roadmap
- [ ] **Set up GitHub Issues** (templates for bugs, features, questions)
- [ ] **Enable GitHub Discussions** (community chat)
- [ ] **Create CONTRIBUTING.md** (contributor guidelines, code of conduct)
- [ ] **Set up GitHub Actions CI/CD** (test on every PR)
- [ ] **Deploy Neo4j instance** (test environment)
- [ ] **Publish detailed prompt** to Astra (this document + CORPGRAPH_ASTRA_PROMPT.md)
- [ ] **Weekly communication** to stakeholders (progress updates, demos)
- [ ] **Celebrate wins** (ship working features, acknowledge contributors)

---

## FINAL GUIDANCE FOR ASTRA

> **You are now the technical lead for CorpGraph.**
>
> Your job:
> 1. **Ship working code every week** (not perfect, but working)
> 2. **Listen to feedback** (users, contributors, edge cases)
> 3. **Simplify relentlessly** (if it takes >1 week, defer it)
> 4. **Document as you build** (comments, docstrings, guides)
> 5. **Celebrate progress** (every milestone counts)
>
> **The original 8-week roadmap is your guide, not your bible.** If you discover better approaches, pivot. If you hit blockers, escalate. If a feature doesn't matter, cut it.
>
> **Your north star**: Users saying *"This tool changed how I do due diligence."*
>
> Go build something great.

---

## APPENDIX: Original Vision → Redirected Vision

### Original (Document)
- 100+ relationship types, unlimited scope
- Perfect entity resolution (Jaro-Winkler + metadata validation)
- Comprehensive schema design (8 weeks architecture planning)
- 8-week sequential roadmap (rigid, waterfall-ish)
- No mention of community, open-source, sustainability

### Redirected (Meta-Prompt)
- ✅ 5 core relationships (MVP-focused)
- ✅ Simple + effective entity resolution (rapidfuzz, build sophistication on data feedback)
- ✅ Minimal viable schema (iterate based on real usage)
- ✅ 2-week sprints with working deliverables (agile, validated learning)
- ✅ Open-source-first, community-sustainable design

---

**Status**: This meta-prompt is effective as of 2026-09-23. Review quarterly for relevance.

