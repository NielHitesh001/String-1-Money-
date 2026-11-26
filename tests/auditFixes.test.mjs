import test from "node:test";
import assert from "node:assert/strict";
import { INITIAL_NEWS_ITEMS, normalizeNewsItem, normalizeNewsItems } from "../src/services/newsService.js";
import { BLOOMBERG_COMMANDS, resolveBloombergCommandRoute } from "../src/services/bloombergCommands.js";
import { resolveEntityDossier } from "../src/services/superSearchService.js";
import { DEMO_COMPANIES, getDemoCompanyNetwork, searchDemoCompanies } from "../data/corpGraphDemo.js";

test("newsService normalizes INITIAL_NEWS_ITEMS and arbitrary shapes with non-null sentiment", () => {
  assert.ok(INITIAL_NEWS_ITEMS.length > 0);
  for (const item of INITIAL_NEWS_ITEMS) {
    assert.equal(typeof item.sentiment, "string");
    assert.ok(["BULLISH", "BEARISH", "NEUTRAL"].includes(item.sentiment));
    assert.equal(typeof item.sentiment.toLowerCase(), "string");
  }

  const normalizedEmpty = normalizeNewsItem({});
  assert.equal(normalizedEmpty.sentiment, "NEUTRAL");
  assert.deepEqual(normalizedEmpty.entities, []);

  const normalizedList = normalizeNewsItems([{ id: "X-1", headline: "Test", flag: "Alert" }]);
  assert.equal(normalizedList[0].sentiment, "BEARISH");
});

test("every command in BLOOMBERG_COMMANDS resolves to a valid route", () => {
  for (const cmd of BLOOMBERG_COMMANDS) {
    const route = resolveBloombergCommandRoute(cmd.code);
    assert.ok(route, `Expected route for command ${cmd.code}`);
    assert.ok(route.tab, `Expected tab for command ${cmd.code}`);
    assert.ok(route.subView, `Expected subView for command ${cmd.code}`);
  }
  assert.deepEqual(resolveBloombergCommandRoute("FXFA"), { tab: "terminal", subView: "risk" });
  assert.deepEqual(resolveBloombergCommandRoute("NEWS"), { tab: "terminal", subView: "news" });
  assert.deepEqual(resolveBloombergCommandRoute("VAR"), { tab: "terminal", subView: "risk" });
  assert.deepEqual(resolveBloombergCommandRoute("IDE"), { tab: "terminal", subView: "ide" });
});

test("SuperSearch does not fall back to SPY price for BLK or unknown tickers", () => {
  const blk = resolveEntityDossier("BLK");
  assert.equal(blk.entity.id, "AM-BLK-US");
  assert.equal(blk.market.price, null);
  assert.equal(blk.market.unavailable, true);

  const unknown = resolveEntityDossier("UNKNOWN_TICKER_XYZ");
  assert.equal(unknown.market.price, null);
  assert.equal(unknown.market.unavailable, true);

  const spy = resolveEntityDossier("SPY");
  assert.equal(spy.symbol, "SPY");
  assert.equal(typeof spy.market.price, "number");
  assert.equal(spy.market.unavailable, false);
});

test("corpGraphDemo provides searchable corporate graph fallback when CorpGraph API is offline", () => {
  assert.ok(DEMO_COMPANIES.length >= 10);
  const appleMatches = searchDemoCompanies("Apple");
  assert.equal(appleMatches[0].entity_id, "CORP-AAPL");
  const graph = getDemoCompanyNetwork("CORP-AAPL", { depth: 2 });
  assert.equal(graph.center.entity_id, "CORP-AAPL");
  assert.ok(graph.nodes.length >= 4);
  assert.ok(graph.links.length >= 3);
});
