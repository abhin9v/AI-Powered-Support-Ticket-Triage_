import React, { useEffect, useState } from "react";
import { TicketForm } from "./components/TicketForm.jsx";
import { TicketList } from "./components/TicketList.jsx";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

export function App() {
  const [tickets, setTickets] = useState([]);
  const [latestTicket, setLatestTicket] = useState(null);
  const [loadingAnalyze, setLoadingAnalyze] = useState(false);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [error, setError] = useState("");

  async function fetchTickets() {
    setLoadingTickets(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/tickets`);
      if (!res.ok) {
        throw new Error("Failed to load tickets");
      }
      const data = await res.json();
      setTickets(data.tickets || []);
    } catch (e) {
      setError(e.message || "Failed to load tickets");
    } finally {
      setLoadingTickets(false);
    }
  }

  useEffect(() => {
    fetchTickets();
  }, []);

  async function handleSubmit(text) {
    setLoadingAnalyze(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/tickets/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to analyze ticket");
      }
      const data = await res.json();
      const ticket = data.ticket;
      setLatestTicket(ticket);
      // Refresh list so history matches DB order
      setTickets((prev) => [ticket, ...prev]);
    } catch (e) {
      setError(e.message || "Failed to analyze ticket");
    } finally {
      setLoadingAnalyze(false);
    }
  }

  return (
    <div className="page">
      <header className="header">
        <h1>AI-Powered Support Ticket Triage</h1>
        <p className="subtitle">
          Local, rule-based classifier for quick support triage.
        </p>
      </header>

      <main className="layout">
        <section className="card">
          <h2>New ticket</h2>
          <TicketForm onSubmit={handleSubmit} loading={loadingAnalyze} />
          {error && <div className="error-banner">{error}</div>}

          {latestTicket && (
            <div className="analysis-panel">
              <h3>Latest analysis</h3>
              <div className="analysis-grid">
                <div>
                  <span className="label">Category</span>
                  <div className="pill pill-primary">
                    {latestTicket.category}
                  </div>
                </div>
                <div>
                  <span className="label">Priority</span>
                  <div className="pill pill-priority">{latestTicket.priority}</div>
                </div>
                <div>
                  <span className="label">Confidence</span>
                  <div>{Math.round((latestTicket.confidence || 0) * 100)}%</div>
                </div>
                <div>
                  <span className="label">Urgency signals</span>
                  <div className="chips">
                    {(latestTicket.urgencySignals || []).length === 0 && (
                      <span className="muted">None detected</span>
                    )}
                    {(latestTicket.urgencySignals || []).map((u) => (
                      <span key={u} className="chip">
                        {u}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="full-row">
                  <span className="label">Keywords</span>
                  <div className="chips">
                    {(latestTicket.keywords || []).length === 0 && (
                      <span className="muted">None extracted</span>
                    )}
                    {(latestTicket.keywords || []).map((k) => (
                      <span key={k} className="chip chip-soft">
                        {k}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-header-row">
            <h2>Previous tickets</h2>
            <button
              type="button"
              className="ghost-button"
              onClick={fetchTickets}
              disabled={loadingTickets}
            >
              {loadingTickets ? "Refreshing..." : "Refresh"}
            </button>
          </div>
          <TicketList tickets={tickets} loading={loadingTickets} />
        </section>
      </main>
    </div>
  );
}

