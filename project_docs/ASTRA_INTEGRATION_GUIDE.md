# ChatGPT Astra Integration Guide: CorpGraph

## Quick Start: 3 Steps to Activate Astra on CorpGraph

### STEP 1: Prepare the Prompts
You have two files:
1. **CORPGRAPH_META_PROMPT.md** - Strategic direction, redirection, philosophy
2. **CORPGRAPH_ASTRA_PROMPT.md** - Technical implementation, detailed specs

### STEP 2: Feed to ChatGPT Astra

**Method A: Direct Copy-Paste** (Simple)
```
1. Open ChatGPT Astra interface
2. In a new conversation, paste the full contents of CORPGRAPH_META_PROMPT.md
3. Follow up with: "Based on this meta-prompt, here's the technical specification..."
4. Paste CORPGRAPH_ASTRA_PROMPT.md
5. Ask: "Begin implementation. Start with Phase 1 scaffold and SEC EDGAR scraper."
```

**Method B: Structured System Prompt** (Recommended for Persistence)
```
Create a "CorpGraph" custom instruction in Astra:

System Prompt:
---
You are Claude, specialized as the technical lead for CorpGraph project.

[PASTE FULL CORPGRAPH_META_PROMPT.md HERE]

[PASTE FULL CORPGRAPH_ASTRA_PROMPT.md HERE]

Your role:
- Implement CorpGraph following the roadmap and redirection principles
- Make architectural decisions aligned with the meta-prompt philosophy
- Ship working code incrementally (not perfect code)
- Prioritize MVP over features
- Document as you build
- Suggest architectural pivots based on implementation challenges

When implementing:
1. Always refer to the roadmap (Weeks 1-4 for MVP, Weeks 5-8 for production)
2. Follow the decision-making framework for feature prioritization
3. Use the risk mitigation playbook when facing blockers
4. Communicate progress aligned with success metrics

Begin with: "What aspect of Phase 1 should we tackle first?"
---
```

### STEP 3: Execute with Astra

**Initial Kickoff**:
```
You: "Astra, you're now the technical lead for CorpGraph. 
     Based on the meta-prompt and detailed specification provided,
     here's what I need:

     1. Generate the complete project scaffold (folder structure, base files)
     2. Write Phase 1 implementation (SEC EDGAR scraper)
     3. Create the Neo4j schema definition
     4. Set up GitHub Actions CI/CD template
     
     Start with the scaffold and SEC EDGAR scraper. 
     I'll test locally and give you feedback."
```

**Weekly Workflow with Astra**:
```
Week N Monday:
1. "Show me this week's sprint plan (based on roadmap)"
2. Astra generates task breakdown
3. You: "Approved. Let's start with Task 1."
4. Astra writes code, tests, documentation
5. You test locally: git clone, pip install, pytest, docker-compose up
6. Feedback: "This works! One issue: [description]. Can you fix?"
7. Astra: iterates based on feedback
8. End of week: "Here's what shipped this week: [summary]"
```

---

## Critical Prompting Techniques for Astra

### Technique 1: Set the Context
Before each major task:
```
"Remember, we're building CorpGraph. Our MVP philosophy is:
- Simple over sophisticated
- Working code over perfect code  
- User feedback over speculation
- This week: We're implementing [X]

Given this context, here's what I need..."
```

### Technique 2: Request Modular, Testable Code
```
"I need [module]. 

Requirements:
- Type hints on every function
- Unit tests (pytest) with 80%+ coverage
- Docstrings explaining algorithm/logic
- No external dependencies beyond [list]
- Async where I/O is involved

Output: [filename.py] with inline comments for complex sections."
```

### Technique 3: Validate Before Scaling
```
"Before we scale to 10K records, I want to validate the entity resolver.

Please:
1. Create 5 test cases (edge cases: typos, special chars, corporate suffixes)
2. Show the matcher output for each (confidence score + reasoning)
3. Suggest a threshold (0.80? 0.85? 0.90?)
4. Identify risks if threshold is too low

Once I validate these 5 by hand, we can scale."
```

### Technique 4: Request Debugging Help
```
"I ran the SEC EDGAR scraper and got:
  ERROR: requests.exceptions.Timeout after 30s on URL: [url]
  
Given the rate-limiting config, this shouldn't happen.
Please:
1. Analyze the timeout (proxy issue? API changed? Rate limit too aggressive?)
2. Check the retry logic (is exponential backoff working?)
3. Suggest a fix
4. Add logging so we see when retries happen"
```

### Technique 5: Request Performance Analysis
```
"The Neo4j query for 'get company + 2-degree network' takes 2.5 seconds.
Our target is <500ms.

Please:
1. Explain the query plan (EXPLAIN output)
2. Identify the bottleneck (missing index? Cartesian product?)
3. Suggest optimization (rewrite query? Add index? Cache?)
4. Implement + benchmark (show before/after latency)"
```

---

## Output Formats to Request from Astra

### For Code Generation:
```python
# 📄 filename.py
"""Module docstring."""

import asyncio
from typing import List, Dict, Tuple

class EntityResolver:
    """Docstring with example usage."""
    
    def __init__(self, threshold: float = 0.85):
        self.threshold = threshold
    
    async def resolve(self, entities: List[Dict]) -> List[Dict]:
        """Deduplicate entities using fuzzy matching."""
        # Implementation
        pass

# 🧪 Tests (tests/test_entity_resolver.py)
import pytest

@pytest.mark.asyncio
async def test_resolve_exact_match():
    """Test exact entity name matching."""
    pass

# ✅ Success Criteria
# - Function signature matches spec
# - Type hints present
# - Docstrings explain logic
# - Tests cover happy path + edge cases
# - No external dependencies (only rapidfuzz)
```

### For Documentation:
```markdown
# 📖 API Reference

## GET /api/company/{entity_id}

**Description**: Fetch company details by entity ID.

**Parameters**:
- `entity_id` (string, required): Unique identifier (format: `SEC_123456`)

**Response** (200 OK):
{
  "entity_id": "SEC_123456",
  "legal_name": "Tesla, Inc.",
  ...
}

**Example**:
```bash
curl https://api.corpgraph.io/api/company/SEC_123456
```
```

### For Architecture Decisions:
```
## Architectural Decision Record (ADR-001)

**Title**: Use Neo4j over Memgraph

**Context**: Need property graph database for company relationship queries.

**Decision**: Use Neo4j.

**Rationale**:
- Mature (production-proven in 1000+ companies)
- Strong Python driver (asyncio support)
- Excellent query language (Cypher)
- Free tier sufficient for MVP (170M relationships)

**Consequences**:
- Higher memory footprint than Memgraph
- Larger Docker image (~500MB)
- Worth it for maturity + community

**Alternatives Considered**:
1. Memgraph (lighter, but less community support)
2. Amazon Neptune (managed, but expensive)
3. Self-managed Postgres + jsonb (no, not purpose-built for graphs)
```

---

## Integration Checkpoints (Weekly)

### Monday (Planning)
```
You: "What's our sprint plan for Week X?"
Astra: [Lists 5-7 tasks mapped to roadmap]
You: "Approved. Let's go."
```

### Wednesday (Midpoint Check)
```
You: "Status update. What's done, what's blocked?"
Astra: [Summary of progress + any issues]
You: [Unblock if needed, provide feedback]
```

### Friday (Demo + Review)
```
You: "Show me this week's deliverables."
Astra: [Provides runnable code, tests passing, docs updated]
You: "Test locally... [results]"
You: "Great work! One issue: [X]. Let's fix Monday."
```

---

## Common Failure Modes & Recovery

### ❌ Failure Mode 1: Astra Over-Engineers
**Symptom**: Astra proposes 5 abstraction layers for a simple component.

**Recovery**:
```
"This is too complex for our MVP timeline. We have 1 week.

Please simplify:
1. Reduce to 2-3 focused classes (no over-abstraction)
2. Use straightforward logic (no fancy patterns)
3. Keep it testable but pragmatic

Remember: Simple + working > Perfect + delayed."
```

### ❌ Failure Mode 2: Astra Requests Clarification Endlessly
**Symptom**: Every code generation request ends with "Clarify: ..."

**Recovery**:
```
"I need a decision, not more questions.

Given the MVP constraints:
- Simple is better than sophisticated
- If uncertain, pick the most common approach
- We can iterate later

Make a call and justify it. I'll test + provide feedback."
```

### ❌ Failure Mode 3: Astra Misses Dependencies/Conflicts
**Symptom**: Code works in isolation but breaks in integration.

**Recovery**:
```
"Before implementing Phase 2, let's validate Phase 1 integration.

Run:
1. pytest tests/ (all tests pass?)
2. docker-compose up (services start?)
3. python -m scrapers.sec_edgar (produces valid JSON?)
4. Load JSON into Neo4j (data validates?)

Tell me if any step fails. Don't proceed until all are green."
```

### ❌ Failure Mode 4: Documentation Lags Behind Code
**Symptom**: Code exists but README/API docs are outdated.

**Recovery**:
```
"Documentat first" mode:

Before you code [feature X]:
1. Write the API spec (what endpoints? responses?)
2. Write the usage example (how would a user call this?)
3. Then code to match the spec

This forces clarity upfront."
```

---

## Accelerating Astra's Output

### Use Specific, Bounded Requests
✅ **Good**: "Write a SEC EDGAR scraper for Form 10-K Exhibit 21 subsidiaries. Handle rate limiting with exponential backoff. Target: 100 companies, 1000 subsidiary relationships. Return parsed JSON with name, registration number, jurisdiction."

❌ **Bad**: "Build a web scraper for SEC data."

### Provide Examples/Templates
✅ **Good**: "Here's the JSON schema we want. Generate 3 sample records, then write the parser to handle it."

❌ **Bad**: "Parse SEC filings and output JSON."

### Request Explicit Trade-Offs
✅ **Good**: "We can use library X (high accuracy, slow) or library Y (95% accuracy, fast). Which for MVP? Justify."

❌ **Bad**: "Pick the best entity resolution algorithm."

### Iterate in Tight Loops
✅ **Good**: 
1. Astra writes code (30 min)
2. You test locally (10 min)
3. Feedback: "Works! One bug: [X]" (5 min)
4. Astra fixes (15 min)
5. You verify (5 min)
→ **65 min to working feature**

❌ **Bad**: Astra generates 5K lines, you test for 2 hours, lots of rework.

---

## Success Indicators

### ✅ You'll Know Astra is Working Well When:
1. Code is shipped every day (not every week)
2. Tests are written before code (TDD)
3. Feedback loops are <1 hour (you test, suggest, they iterate)
4. Documentation keeps pace with features
5. Astra proactively suggests simplifications
6. GitHub repo shows steady progress (commits, PRs)

### ❌ Warning Signs:
1. Astra asks for clarification on every task
2. Code is over-engineered, hard to test
3. Tests are missing or incomplete
4. Documentation is vague or missing
5. Same bugs reoccur (not learning from feedback)
6. Long silences (Astra waiting for input)

---

## Transition Plan: Astra → Full Team

**Weeks 1-4** (MVP): Astra is the primary developer (you review + test locally).

**Weeks 5-8** (Production): You bring on 1-2 engineers to help. Astra becomes the code reviewer + architect.

**Weeks 9+** (Sustainable): Transition to open-source community. Astra contributes when needed, community drives features.

---

## Final Activation Checklist

- [ ] Saved CORPGRAPH_META_PROMPT.md (have it ready)
- [ ] Saved CORPGRAPH_ASTRA_PROMPT.md (have it ready)
- [ ] Decided on integration method (copy-paste vs. system prompt)
- [ ] Set up GitHub repo (ready for commits)
- [ ] Have Docker installed locally (ready to test)
- [ ] Planned first sync with Astra (Monday 10am?)
- [ ] Communicated timeline to stakeholders (4 weeks MVP, realistic expectations)

---

## First Conversation with Astra (Template)

```
You: "
You are now the technical lead for CorpGraph: an automated OSINT knowledge graph 
for corporate relationships. Your job is to build it in 4 weeks (MVP) with high-quality 
working code.

I'm providing two strategic documents:
1. Meta-prompt: Philosophy, redirection, risk management
2. Technical specification: Detailed implementation roadmap

Read both, then ask me:
'What aspect of Phase 1 should we start with?'

[PASTE BOTH PROMPTS HERE]
"

Astra: [Reads and understands context]
"What aspect of Phase 1 should we start with?"

You: "
Great. Let's start with the project scaffold.

I need:
1. Folder structure (scrapers/, entity_resolution/, graph_db/, api/, frontend/, tests/, config/)
2. Base files: requirements.txt, docker-compose.yml, pytest.ini, .github/workflows/test.yml
3. README.md with quick start
4. SEC EDGAR scraper skeleton (with docstrings, type hints, no implementation yet)

Output these files. I'll commit to GitHub and start testing."

Astra: [Generates all files]
"Here's the scaffold. Commit these and let me know when ready for Phase 1 implementation."

You: [Commits locally, tests] "Ready. Let's build the SEC EDGAR scraper."

[Continues iteration...]
```

---

**You're now ready to activate Astra on CorpGraph. Go build something great!**

