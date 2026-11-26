import React, { useEffect, useState } from "react";
import RealTimeCandleChart from "./RealTimeCandleChart.jsx";
import OrderTicket from "./OrderTicket.jsx";
import PortfolioBlotter, { INITIAL_PORTFOLIO_POSITIONS } from "./PortfolioBlotter.jsx";
import FxCarryAnalytics from "./FxCarryAnalytics.jsx";
import RiskVaRPanel from "./RiskVaRPanel.jsx";
import LiveNewsFeed from "./LiveNewsFeed.jsx";
import InstitutionalEntityBrowser from "./InstitutionalEntityBrowser.jsx";
import StrategyIDETab from "./StrategyIDETab.jsx";

const KEY_HINT = "J/K MOVE · ↵ INSPECT · ESC CLEAR";

export default function TerminalWorkspace({ onSelectSymbol, onFilterEntity, externalSymbol, focusedDossier, apiOnline = null, onRetryApi }) {
  const [deskLayout, setDeskLayout] = useState("trading"); // "trading" | "risk" | "news" | "graph" | "ide"
  const [selectedSymbol, setSelectedSymbol] = useState(externalSymbol || "EUR/USD");
  const [positions, setPositions] = useState(INITIAL_PORTFOLIO_POSITIONS);
  const [accountBalance, setAccountBalance] = useState(1000000);
  const [selectedPositionId, setSelectedPositionId] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);

  // Sync external symbol if changed via Super Search
  React.useEffect(() => {
    if (externalSymbol && externalSymbol !== selectedSymbol) {
      setSelectedSymbol(externalSymbol);
    }
  }, [externalSymbol]);

  const handleExecuteOrder = (order) => {
    const newPosition = {
      id: order.id,
      symbol: order.symbol,
      side: order.side,
      entryPrice: order.executionPrice,
      units: order.units,
      notional: order.notional,
      margin: order.margin,
      leverage: order.leverage,
      carryRateAnnual: order.symbol.includes("USD") ? 2.5 : 0.8,
      holdingDays: 1,
      feePaid: 15,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC",
    };

    setPositions((prev) => [newPosition, ...prev]);
  };

  const handleClosePosition = (positionId) => {
    setPositions((prev) => prev.filter((p) => p.id !== positionId));
    if (positionId === selectedPositionId) {
      setSelectedPositionId(null);
      setDetailOpen(false);
    }
  };

  // Selecting a position also points the chart and detail panel at its instrument.
  const selectPosition = (positionId) => {
    const pos = positions.find((p) => p.id === positionId);
    setSelectedPositionId(positionId);
    if (pos) setSelectedSymbol(pos.symbol);
  };

  // Keyboard navigation for the positions blotter. Inert while typing, inside
  // dialogs, or with modifier keys, so Cmd+K and form inputs keep their behavior.
  useEffect(() => {
    if (deskLayout !== "trading") return undefined;
    const onKey = (e) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;

      const isDown = e.key === "ArrowDown" || e.key === "j";
      const isUp = e.key === "ArrowUp" || e.key === "k";
      const isEnter = e.key === "Enter" && !(t && (t.tagName === "BUTTON" || t.tagName === "A"));
      const isEsc = e.key === "Escape";
      if (!isDown && !isUp && !isEnter && !isEsc) return;

      const index = positions.findIndex((p) => p.id === selectedPositionId);
      if (isDown || isUp) {
        if (positions.length === 0) return;
        e.preventDefault();
        let next;
        if (index < 0) next = isDown ? 0 : positions.length - 1;
        else next = Math.min(positions.length - 1, Math.max(0, index + (isDown ? 1 : -1)));
        selectPosition(positions[next].id);
      } else if (isEnter) {
        if (index < 0) return;
        e.preventDefault();
        setDetailOpen((open) => !open);
      } else if (isEsc) {
        if (detailOpen) {
          e.preventDefault();
          setDetailOpen(false);
        } else if (selectedPositionId) {
          e.preventDefault();
          setSelectedPositionId(null);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // selectPosition only reads `positions`, which is already a dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deskLayout, positions, selectedPositionId, detailOpen]);

  const apiLabel = apiOnline === null ? "CHECKING…" : apiOnline ? "ONLINE :8766" : "OFFLINE :8766";
  const apiClass = apiOnline === null ? "dim" : apiOnline ? "ok" : "bad";

  return (
    <section className="terminal-workspace-container">
      {/* Workspace Sub-Toolbar */}
      <div className="terminal-sub-toolbar">
        <div className="desk-preset-tabs">
          <button
            className={`desk-tab-btn ${deskLayout === "trading" ? "active" : ""}`}
            onClick={() => setDeskLayout("trading")}
          >
            ◈ MARKET & MACRO DESK
          </button>
          <button
            className={`desk-tab-btn ${deskLayout === "risk" ? "active" : ""}`}
            onClick={() => setDeskLayout("risk")}
          >
            ◇ RISK & CONTROL REVIEW
          </button>
          <button
            className={`desk-tab-btn ${deskLayout === "news" ? "active" : ""}`}
            onClick={() => setDeskLayout("news")}
          >
            ◌ EVENT INTELLIGENCE
          </button>
          <button
            className={`desk-tab-btn ${deskLayout === "graph" ? "active" : ""}`}
            onClick={() => setDeskLayout("graph")}
          >
            ◎ RELATIONSHIP GRAPH
          </button>
          <button
            className={`desk-tab-btn ${deskLayout === "ide" ? "active" : ""}`}
            onClick={() => setDeskLayout("ide")}
          >
            ▣ RESEARCH LAB
          </button>
        </div>

        <div className="workspace-status-strip">
          <span>DESK: <b>{deskLayout.toUpperCase()}</b></span>
          <span>API: <b className={`status-${apiClass}`}>{apiLabel}</b>
            {apiOnline === false && onRetryApi && (
              <button type="button" className="status-retry" onClick={onRetryApi}>RETRY</button>
            )}
          </span>
          <span>FEED: <b>LOCAL SIM</b></span>
          <span className="kbd-hint">{KEY_HINT}</span>
        </div>
      </div>

      {/* DESK 1: PAPER-ONLY MARKET & MACRO DESK */}
      {deskLayout === "trading" && (
        <div className="trading-desk-grid">
          {/* Top Row: Chart (Left) + Order Ticket (Right) */}
          <div className="trading-top-row">
            <div className="pane-chart">
              <RealTimeCandleChart symbol={selectedSymbol} />
            </div>
            <div className="pane-ticket">
              <OrderTicket
                onExecuteOrder={handleExecuteOrder}
                accountBalance={accountBalance}
              />
            </div>
          </div>

          {/* Bottom Row: Portfolio Blotter */}
          <div className="trading-bottom-row">
            <PortfolioBlotter
              positions={positions}
              onClosePosition={handleClosePosition}
              accountBalance={accountBalance}
              selectedPositionId={selectedPositionId}
              detailOpen={detailOpen}
              onSelectPosition={selectPosition}
            />
          </div>
        </div>
      )}

      {/* DESK 2: RISK & VaR ANALYTICS */}
      {deskLayout === "risk" && (
        <div className="risk-desk-grid">
          <div className="risk-top-row">
            <div className="pane-risk">
              <RiskVaRPanel positions={positions} />
            </div>
            <div className="pane-carry">
              <FxCarryAnalytics
                onSelectPair={(pair) => {
                  setSelectedSymbol(pair);
                  setDeskLayout("trading");
                }}
              />
            </div>
          </div>
          <div className="risk-bottom-row">
            <PortfolioBlotter
              positions={positions}
              onClosePosition={handleClosePosition}
              accountBalance={accountBalance}
            />
          </div>
        </div>
      )}

      {/* DESK 3: LIVE NEWS & EVENT STREAM */}
      {deskLayout === "news" && (
        <div className="news-desk-grid">
          <div className="pane-news-full">
            <LiveNewsFeed onFilterEntity={onFilterEntity} />
          </div>
        </div>
      )}

      {/* DESK 4: INSTITUTIONAL GRAPH & MASTER TABLE */}
      {deskLayout === "graph" && (
        <div style={{ padding: "0", height: "calc(100vh - 180px)", minHeight: "650px" }}>
          <InstitutionalEntityBrowser
            onSelectEntity={(entity) => {
              if (onFilterEntity) onFilterEntity(entity.name);
            }}
          />
        </div>
      )}

      {/* DESK 5: SYSTEMATIC TRADING IDE & QUANT COPILOT */}
      {deskLayout === "ide" && (
        <div style={{ padding: "0", minHeight: "650px", height: "calc(100vh - 180px)" }}>
          <StrategyIDETab initialSymbol={selectedSymbol} />
        </div>
      )}
    </section>
  );
}
