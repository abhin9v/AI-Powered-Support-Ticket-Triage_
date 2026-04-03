import React, { useState } from "react";

export function TicketForm({ onSubmit, loading }) {
  const [text, setText] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
  }

  return (
    <form onSubmit={handleSubmit} className="ticket-form">
      <label className="label" htmlFor="ticket-text">
        Ticket description
      </label>
      <textarea
        id="ticket-text"
        className="textarea"
        rows={6}
        placeholder="Describe the customer issue in detail..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <div className="form-footer">
        <button type="submit" className="primary-button" disabled={loading}>
          {loading ? "Analyzing..." : "Analyze & Save"}
        </button>
      </div>
    </form>
  );
}

