import React from "react";

export function TicketList({ tickets, loading }) {
  if (loading && tickets.length === 0) {
    return <div className="muted">Loading tickets...</div>;
  }

  if (!loading && tickets.length === 0) {
    return <div className="muted">No tickets analyzed yet.</div>;
  }

  return (
    <div className="table-wrapper">
      <table className="table">
        <thead>
          <tr>
            <th>Created</th>
            <th>Category</th>
            <th>Priority</th>
            <th>Urgency</th>
            <th>Keywords</th>
            <th>Text</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((t) => (
            <tr key={t.id}>
              <td>{new Date(t.createdAt).toLocaleString()}</td>
              <td>{t.category}</td>
              <td>{t.priority}</td>
              <td>
                {(t.urgencySignals || []).map((u) => (
                  <span key={u} className="chip">
                    {u}
                  </span>
                ))}
                {(t.urgencySignals || []).length === 0 && (
                  <span className="muted">-</span>
                )}
              </td>
              <td>
                {(t.keywords || []).slice(0, 5).map((k) => (
                  <span key={k} className="chip chip-soft">
                    {k}
                  </span>
                ))}
              </td>
              <td className="text-col">{t.text}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

