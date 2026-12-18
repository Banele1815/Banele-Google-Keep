import { useState } from "react";

function AIWorkspace() {
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    if (!notes.trim()) {
      setMessage("Paste some notes first, then we'll turn them into clear next steps.");
      return;
    }
    setMessage("Your notes are ready. The AI processing service is the next integration step; no content has been sent or processed yet.");
  }

  return (
    <div className="ai-workspace-page">
      <div className="ai-page-heading">
        <p className="eyebrow">YOUR THINKING PARTNER</p>
        <h2>AI Notes Assistant</h2>
        <p>Turn rough notes, meeting discussions and brain dumps into clear summaries and actionable next steps.</p>
      </div>
      <section className="ai-input-card">
        <div className="ai-card-title"><span className="ai-sparkle">✦</span><div><h3>What are we working with?</h3><p>Paste your notes below. Keep them messy — that's okay.</p></div></div>
        <form onSubmit={handleSubmit}>
          <label className="sr-only" htmlFor="ai-notes-input">Your notes</label>
          <textarea id="ai-notes-input" value={notes} onChange={e => { setNotes(e.target.value); setMessage(""); }} placeholder={"Paste meeting notes, ideas or a brain dump here...\n\nExample: Discussed the website launch. Sarah will prepare the homepage copy by Thursday. I need to send the client the revised quote tomorrow."} rows={10}/>
          <div className="ai-form-footer"><span>{notes.trim().length} characters</span><button className="primary-button" type="submit">✦ Generate summary &amp; tasks</button></div>
        </form>
        {message && <p className="ai-status-message" role="status">{message}</p>}
      </section>
      <div className="ai-output-grid">
        <article className="ai-output-card"><span className="output-icon">▤</span><h3>Summary</h3><p>Your concise summary will appear here after AI processing is connected.</p></article>
        <article className="ai-output-card"><span className="output-icon">☑</span><h3>Action items</h3><p>Tasks, owners, priorities and deadlines will be extracted here — without guessing missing details.</p></article>
      </div>
      <p className="ai-privacy-note">Your text currently stays in this browser. AI processing will be enabled after we connect a secure backend.</p>
    </div>
  );
}
export default AIWorkspace;
