import { useState } from "react";

const EMPTY_RESULT = { summary: "", actionItems: [] };

function AIWorkspace({ onAddTasks }) {
  const [notes, setNotes] = useState("");
  const [result, setResult] = useState(EMPTY_RESULT);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [tasksAdded, setTasksAdded] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setTasksAdded(false);
    setResult(EMPTY_RESULT);

    if (!notes.trim()) {
      setMessage("Paste some notes first, then we'll turn them into clear next steps.");
      return;
    }
    if (notes.trim().length > 20000) {
      setMessage("Please keep your notes under 20,000 characters.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/ai/organize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes: notes.trim() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The AI assistant couldn't process your notes.");
      setResult({
        summary: data.summary || "",
        actionItems: Array.isArray(data.actionItems) ? data.actionItems : [],
      });
    } catch (error) {
      setMessage(error.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  function handleAddTasks() {
    if (!result.actionItems.length || tasksAdded) return;
    onAddTasks(result.actionItems, notes.trim());
    setTasksAdded(true);
  }

  return (
    <div className="ai-workspace-page">
      <div className="ai-page-heading">
        <p className="eyebrow">YOUR THINKING PARTNER</p>
        <h2>AI Notes Assistant</h2>
        <p>Turn rough notes, meeting discussions and brain dumps into clear summaries and actionable next steps.</p>
      </div>
      <section className="ai-input-card">
        <div className="ai-card-title">
          <span className="ai-sparkle">✦</span>
          <div>
            <h3>What are we working with?</h3>
            <p>Paste your notes below. Keep them messy — that's okay.</p>
          </div>
        </div>
        <form onSubmit={handleSubmit}>
          <label className="sr-only" htmlFor="ai-notes-input">Your notes</label>
          <textarea
            id="ai-notes-input"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder={"Paste meeting notes, ideas or a brain dump here...\n\nExample: Discussed the website launch. Sarah will prepare the homepage copy by Thursday. I need to send the client the revised quote tomorrow."}
            rows={10}
            maxLength={20000}
            disabled={isLoading}
          />
          <div className="ai-form-footer">
            <span>{notes.length.toLocaleString()} / 20,000 characters</span>
            <button className="primary-button" type="submit" disabled={isLoading}>
              {isLoading ? "Working on it..." : "✦ Generate summary & tasks"}
            </button>
          </div>
        </form>
        {message && <p className="ai-status-message" role="alert">{message}</p>}
      </section>
      <div className="ai-output-grid">
        <article className="ai-output-card">
          <span className="output-icon">▤</span>
          <h3>Summary</h3>
          {result.summary ? <p className="ai-result-text">{result.summary}</p> : <p>Your concise summary will appear here after you process your notes.</p>}
        </article>
        <article className="ai-output-card">
          <span className="output-icon">☑</span>
          <h3>Action items <span className="ai-count">{result.actionItems.length}</span></h3>
          {result.actionItems.length > 0 ? (
            <>
              <ul className="ai-action-list">
                {result.actionItems.map((item, index) => (
                  <li key={`${item.task}-${index}`}>
                    <strong>{item.task}</strong>
                    <span>{item.owner ? `Owner: ${item.owner}` : "Owner not specified"}{" · "}{item.dueDate ? `Due: ${item.dueDate}` : "No due date"}</span>
                    {item.priority && <small>{item.priority} priority</small>}
                  </li>
                ))}
              </ul>
              <button className="primary-button ai-add-tasks-button" type="button" onClick={handleAddTasks} disabled={tasksAdded}>
                {tasksAdded ? "✓ Added to task manager" : "Add action items to task manager"}
              </button>
            </>
          ) : (
            <p>Tasks, owners and deadlines explicitly mentioned in your notes will appear here.</p>
          )}
        </article>
      </div>
      <p className="ai-privacy-note">Your notes are sent to the FocusFlow backend and Google Gemini for processing when you select Generate. Do not submit passwords or other sensitive information.</p>
    </div>
  );
}

export default AIWorkspace;
