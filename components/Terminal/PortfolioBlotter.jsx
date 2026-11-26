import React, { useEffect, useMemo, useRef, useState } from "react";
import { wsMarketManager } from "../../src/services/wsManager.js";
import { attributeTradePnL } from "../../src/analytics/pnlAttribution.js";
import { fmtNum, fmtMoney, fmtSignedMoney, fmtSignedPct, fmtPrice } from "./formatters.js";

export const INITIAL_PORTFOLIO_POSITIONS = [
  {
    id: "POS-001",
    symbol: "EUR/USD",
    side: "BUY",
    entryPrice: 1.0845,
    units: 200000,
    notional: 216900,
    margin: 43380,
    leverage: 5,
    carryRateAnnual: 1.5,
    holdingDays: 3,
    feePaid: 25,
    timestamp: "2026-08-26 14:20 UTC",
  },
  {
    id: "POS-002",
    symbol: "USD/JPY",
    side: "SELL",
    entryPrice: 146.10,
    units: 1500,
    notional: 219150,
    margin: 21915,
    leverage: 10,
    carryRateAnnual: 4.8,
    holdingDays: 5,
    feePaid: 35,
    timestamp: "2026-08-24 09:15 UTC",
  },
  {
    id: "POS-003",
    symbol: "XAU/USD",
    side: "BUY",
    entryPrice: 2498.00,
    units: 100,
    notional: 249800,
    margin: 49960,
    leverage: 5,
    carryRateAnnual: -0.5,
    holdingDays: 2,
    feePaid: 45,
    timestamp: "2026-08-27 11:30 UTC",
  },
];

export default function PortfolioBlotter({
  positions = INITIAL_PORTFOLIO_POSITIONS,
  onClosePosition,
  accountBalance = 1000000,
  selectedPositionId = null,
  detailOpen = false,
  onSelectPosition,
}) {
  const wrapRef = useRef(null);
  const [livePrices, setLivePrices] = useState(() => {
    const map = {};
    wsMarketManager.getAllTickers().forEach((t) => {
      map[t.symbol] = t.last;
    });
    return map;
  });

  useEffect(() => {
    const unsubscribe = wsMarketManager.subscribe((tick) => {
      setLivePrices((prev) => ({
        ...prev,
        [tick.symbol]: tick.last,
      }));
    });
    return () => unsubscribe();
  }, []);

  const analyzedPositions = useMemo(() => {
    return positions.map((pos) => {
      const currentPrice = livePrices[pos.symbol] || pos.entryPrice;
      const attribution = attributeTradePnL(pos, currentPrice);
      return {
        ...pos,
        ...attribution,
      };
    });
  }, [positions, livePrices]);

  const summary = useMemo(() => {
    const totalNotional = analyzedPositions.reduce((acc, p) => acc + p.notional, 0);
    const totalMargin = analyzedPositions.reduce((acc, p) => acc + (p.margin || 0), 0);
    const totalSpotPnL = analyzedPositions.reduce((acc, p) => acc + p.spotPnL, 0);
    const totalCarryPnL = analyzedPositions.reduce((acc, p) => acc + p.carryPnL, 0);
    const totalNetPnL = analyzedPositions.reduce((acc, p) => acc + p.netPnL, 0);
    const totalEquity = accountBalance + totalNetPnL;
    const marginUtilization = totalEquity > 0 ? ((totalMargin / totalEquity) * 100).toFixed(1) : "0";

    return {
      totalNotional,
      totalMargin,
      totalSpotPnL,
      totalCarryPnL,
      totalNetPnL,
      totalEquity,
      marginUtilization,
      freeMargin: totalEquity - totalMargin,
    };
  }, [analyzedPositions, accountBalance]);

  const selected = analyzedPositions.find((p) => p.id === selectedPositionId) || null;

  // Keep the keyboard-selected row visible inside the scrolling table.
  useEffect(() => {
    if (!selectedPositionId || !wrapRef.current) return;
    const row = wrapRef.current.querySelector(`[data-pos-id="${CSS.escape(selectedPositionId)}"]`);
    if (row && row.scrollIntoView) row.scrollIntoView({ block: "nearest" });
  }, [selectedPositionId]);

  // Price precision follows the instrument's ticker metadata, falling back to 4dp.
  const decimalsFor = (symbol) => wsMarketManager.getTicker(symbol)?.decimals ?? 4;

  const exportTrades = (format) => {
    if (format === "json") {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(analyzedPositions, null, 2));
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `trading-journal-${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } else {
      const headers = ["Position ID", "Symbol", "Side", "Units", "Entry Price", "Mark Price", "Spot PnL", "Carry PnL", "Net PnL", "Return on Margin %"];
      const rows = analyzedPositions.map((p) => [
        p.id,
        p.symbol,
        p.side,
        p.units,
        p.entryPrice,
        p.currentPrice,
        p.spotPnL,
        p.carryPnL,
        p.netPnL,
        p.returnOnMarginPct,
      ]);
      const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `trading-journal-${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    }
  };

  return (
    <div className="terminal-blotter-panel">
      {/* Portfolio Account Bar */}
      <div className="blotter-account-summary">
        <div className="account-metric-box main">
          <span>NET PORTFOLIO EQUITY</span>
          <strong className="tnum">{fmtMoney(summary.totalEquity)}</strong>
        </div>

        <div className="account-metric-box">
          <span>TOTAL UNREALIZED PNL</span>
          <strong className={`tnum ${summary.totalNetPnL >= 0 ? "pnl-pos" : "pnl-neg"}`}>
            {fmtSignedMoney(summary.totalNetPnL)}
          </strong>
        </div>

        <div className="account-metric-box">
          <span>ACCRUED CARRY</span>
          <strong className="tnum" style={{ color: "#64dcb1" }}>{fmtSignedMoney(summary.totalCarryPnL)}</strong>
        </div>

        <div className="account-metric-box">
          <span>MARGIN UTILIZATION</span>
          <strong className="tnum">{summary.marginUtilization}%</strong>
        </div>

        <div className="account-metric-box">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>FREE MARGIN</span>
            <div className="journal-export-btns" style={{ display: "flex", gap: "3px" }}>
              <button onClick={() => exportTrades("json")} className="blotter-export-btn" title="Export Journal as JSON">JSON</button>
              <button onClick={() => exportTrades("csv")} className="blotter-export-btn" title="Export Journal as CSV">CSV</button>
            </div>
          </div>
          <strong className="tnum">{fmtMoney(summary.freeMargin, 0)}</strong>
        </div>
      </div>

      {/* Selected position detail: one line, expands on Enter */}
      {selected && (
        <div className={`blotter-detail ${detailOpen ? "expanded" : ""}`} role="region" aria-label="Selected position detail">
          <span className="detail-id">{selected.id}</span>
          <span className="detail-sym">{selected.symbol}</span>
          <span className="detail-cell">{selected.side} {selected.leverage}x</span>
          <span className="detail-cell">ENTRY <b className="num">{fmtPrice(selected.entryPrice, decimalsFor(selected.symbol))}</b></span>
          <span className="detail-cell">MARK <b className="num">{fmtPrice(selected.currentPrice, decimalsFor(selected.symbol))}</b></span>
          <span className="detail-cell">NET <b className={`num ${selected.netPnL >= 0 ? "pnl-pos" : "pnl-neg"}`}>{fmtSignedMoney(selected.netPnL)}</b></span>
          {detailOpen && (
            <>
              <span className="detail-cell">NOTIONAL <b className="num">{fmtMoney(selected.notional)}</b></span>
              <span className="detail-cell">MARGIN <b className="num">{fmtMoney(selected.margin || 0)}</b></span>
              <span className="detail-cell">SPOT <b className={`num ${selected.spotPnL >= 0 ? "pnl-pos" : "pnl-neg"}`}>{fmtSignedMoney(selected.spotPnL)}</b></span>
              <span className="detail-cell">CARRY <b className="num">{fmtSignedMoney(selected.carryPnL)}</b></span>
              <span className="detail-cell">FEE <b className="num">{fmtMoney(selected.feePaid || 0)}</b></span>
              <span className="detail-cell">OPENED <b>{selected.timestamp}</b></span>
            </>
          )}
          <span className="detail-hint">{detailOpen ? "ESC CLOSE" : "↵ INSPECT"}</span>
        </div>
      )}

      {/* Positions Table */}
      <div className="blotter-table-wrap" ref={wrapRef}>
        <table className="bloomberg-table blotter-grid">
          <thead>
            <tr>
              <th>POSITION ID</th>
              <th>SYMBOL</th>
              <th>SIDE</th>
              <th className="num">UNITS</th>
              <th className="num">ENTRY PRICE</th>
              <th className="num">MARK PRICE</th>
              <th className="num">SPOT P&L ($)</th>
              <th className="num">CARRY ($)</th>
              <th className="num">NET P&L (USD)</th>
              <th className="num">RETURN ON MARGIN</th>
              <th>ACTION</th>
            </tr>
          </thead>
          <tbody>
            {analyzedPositions.map((pos) => {
              const isPos = pos.netPnL >= 0;
              return (
                <tr
                  key={pos.id}
                  className={`blotter-row ${pos.id === selectedPositionId ? "is-selected" : ""}`}
                  data-pos-id={pos.id}
                  aria-selected={pos.id === selectedPositionId}
                  onClick={() => onSelectPosition && onSelectPosition(pos.id)}
                >
                  <td className="tx-id-cell">{pos.id}</td>
                  <td>
                    <strong style={{ color: "#38bdf8" }}>{pos.symbol}</strong>
                  </td>
                  <td>
                    <span className={`side-badge ${pos.side.toLowerCase()}`}>
                      {pos.side} {pos.leverage}x
                    </span>
                  </td>
                  <td className="num">{fmtNum(pos.units, 0)}</td>
                  <td className="num timestamp-cell">{fmtPrice(pos.entryPrice, decimalsFor(pos.symbol))}</td>
                  <td className="num mark-cell">{fmtPrice(pos.currentPrice, decimalsFor(pos.symbol))}</td>
                  <td className={`num ${pos.spotPnL >= 0 ? "pnl-pos" : "pnl-neg"}`}>
                    {fmtSignedMoney(pos.spotPnL)}
                  </td>
                  <td className="num carry-cell">{fmtSignedMoney(pos.carryPnL)}</td>
                  <td className="num">
                    <span className={`pnl-badge ${isPos ? "pos" : "neg"}`}>
                      {fmtSignedMoney(pos.netPnL)}
                    </span>
                  </td>
                  <td className={`num ${pos.returnOnMarginPct >= 0 ? "pnl-pos" : "pnl-neg"}`}>
                    {fmtSignedPct(pos.returnOnMarginPct)}
                  </td>
                  <td>
                    <button
                      className="close-pos-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onClosePosition) onClosePosition(pos.id);
                      }}
                      title="Close Position at Market Price"
                    >
                      Close [×]
                    </button>
                  </td>
                </tr>
              );
            })}
            {analyzedPositions.length === 0 && (
              <tr>
                <td colSpan="11" className="blotter-empty">
                  NO OPEN POSITIONS — EXECUTE A PAPER ORDER FROM THE TICKET
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
