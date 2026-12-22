import { useMemo } from "react";
function Dashboard({ notes, tasks = [], isListView = false, onOpenNotes, onOpenAI, onCreateNote, onOpenTasks }) {
  const active = useMemo(() => notes.filter(n => !n.deleted && !n.archived), [notes]);
  const pinned = active.filter(n => n.pinned);
  const reminders = active.filter(n => n.reminderAt);
  const recent = [...active].sort((a,b) => new Date(b.createdAt || 0)-new Date(a.createdAt || 0)).slice(0,4);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const activeTasks = tasks.filter(task => !task.completed);
  const completedTasks = tasks.filter(task => task.completed);
  const overdueTasks = activeTasks.filter(task => task.dueDate && new Date(task.dueDate + "T00:00:00") < today);
  const upcomingTasks = activeTasks.filter(task => {
    if (!task.dueDate) return false;
    const daysAway = (new Date(task.dueDate + "T00:00:00") - today) / 86400000;
    return daysAway >= 0 && daysAway <= 7;
  });
  const completionRate = tasks.length ? Math.round((completedTasks.length / tasks.length) * 100) : 0;
  return <div className="dashboard-page">
    <section className="dashboard-welcome"><div>
      <p className="eyebrow">YOUR WORKSPACE</p><h2>A little more focus.<br/><span>A lot more flow.</span></h2>
      <p className="welcome-copy">Your ideas, notes and next steps — all in one calm place.</p>
      <button className="primary-button" onClick={onCreateNote}>＋ Create a note</button>
    </div><div className="welcome-mark" aria-hidden="true"><span>✳</span><small>MAKE ROOM<br/>FOR GOOD IDEAS</small></div></section>
    <section className="dashboard-ai-prompt"><div className="ai-prompt-mark">✦</div><div className="ai-prompt-copy"><p className="eyebrow">A CLEARER WAY FORWARD</p><h3>Have a pile of notes? Let’s find the next steps.</h3><p>Summarise conversations and turn ideas into actionable tasks with your AI assistant.</p></div><button className="primary-button" onClick={onOpenAI}>Open AI assistant →</button></section>
    <section className="dashboard-stats task-dashboard-stats">
      <article className="stat-card"><span className="stat-icon sage">☷</span><div><p>Total tasks</p><strong>{tasks.length}</strong></div><span className="stat-foot">Across all categories</span></article>
      <article className="stat-card"><span className="stat-icon sand">◷</span><div><p>Active tasks</p><strong>{activeTasks.length}</strong></div><span className="stat-foot">Still to do</span></article>
      <article className="stat-card"><span className="stat-icon sage">✓</span><div><p>Completed</p><strong>{completedTasks.length}</strong></div><span className="stat-foot">Tasks finished</span></article>
      <article className="stat-card"><span className="stat-icon peach">!</span><div><p>Overdue</p><strong>{overdueTasks.length}</strong></div><span className="stat-foot">Past their due date</span></article>
      <article className="stat-card"><span className="stat-icon sand">⌖</span><div><p>Due in 7 days</p><strong>{upcomingTasks.length}</strong></div><span className="stat-foot">Coming up soon</span></article>
      <article className="stat-card"><span className="stat-icon peach">▤</span><div><p>Active notes</p><strong>{active.length}</strong></div><span className="stat-foot">Your ideas in one place</span></article>
    </section>
    <section className="dashboard-task-progress">
      <div className="dashboard-task-progress-heading"><div><p className="eyebrow">YOUR MOMENTUM</p><h3>Task completion</h3></div><strong>{completionRate}%</strong></div>
      <div className="dashboard-progress-track" role="progressbar" aria-label="Task completion progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow={completionRate}><span style={{ width: completionRate + "%" }} /></div>
      <div className="dashboard-progress-footer"><span>{completedTasks.length} completed</span><span>{activeTasks.length} remaining</span></div>
      <button className="text-button" type="button" onClick={onOpenTasks}>Open task manager →</button>
    </section>
    <section className="dashboard-section"><div className="section-heading"><div><p className="eyebrow">PICK UP WHERE YOU LEFT OFF</p><h3>Recent notes</h3></div><button className="text-button" onClick={onOpenNotes}>View all notes →</button></div>
      {recent.length ? <div className={`recent-notes-grid ${isListView ? "recent-notes-list-view" : ""}`}>{recent.map(note=><article className="recent-note" key={note.id}><span className="recent-note-dot"/><h4>{note.title || "Untitled note"}</h4><p>{note.text || "No additional details"}</p><span className="recent-note-date">{note.createdAt ? new Date(note.createdAt).toLocaleDateString() : "Recently"}</span></article>)}</div> : <div className="dashboard-empty"><span>✎</span><div><strong>Your workspace starts with an idea.</strong><p>Create your first note and it will show up here.</p></div><button className="text-button" onClick={onCreateNote}>Create a note →</button></div>}
    </section>
    <section className="dashboard-next-step"><div className="next-step-icon">✦</div><div><strong>Make space for your next big idea.</strong><p>Capture it now. Organise it when you're ready.</p></div><button className="secondary-button" onClick={onCreateNote}>Quick capture</button></section>
  </div>;
}
export default Dashboard;