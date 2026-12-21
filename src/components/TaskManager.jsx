import { useMemo, useState } from "react";

function TaskManager({ tasks, onTasksChange, notes = [], onOpenSourceNote }) {
  const [filter, setFilter] = useState("all");
  const [newTask, setNewTask] = useState("");
  const [editingId, setEditingId] = useState("");
  const [editingText, setEditingText] = useState("");

  const visibleTasks = useMemo(() => tasks.filter((task) => {
    if (filter === "active") return !task.completed;
    if (filter === "completed") return task.completed;
    return true;
  }), [tasks, filter]);

  const completedCount = tasks.filter((task) => task.completed).length;

  function addTask(event) {
    event.preventDefault();
    const cleanTask = newTask.trim();
    if (!cleanTask) return;
    const task = {
      id: typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `task-${Date.now()}`,
      task: cleanTask,
      owner: "",
      dueDate: "",
      priority: "",
      completed: false,
      source: "Added manually",
      createdAt: new Date().toISOString(),
    };
    onTasksChange((current) => [task, ...current]);
    setNewTask("");
  }

  function toggleTask(taskId) {
    onTasksChange((current) => current.map((task) => task.id === taskId ? { ...task, completed: !task.completed } : task));
  }

  function saveEdit(taskId) {
    const cleanText = editingText.trim();
    if (!cleanText) return;
    onTasksChange((current) => current.map((task) => task.id === taskId ? { ...task, task: cleanText } : task));
    setEditingId("");
    setEditingText("");
  }

  function deleteTask(taskId) {
    onTasksChange((current) => current.filter((task) => task.id !== taskId));
  }

  return (
    <section className="task-manager-page">
      <header className="task-manager-heading">
        <div>
          <p className="eyebrow">MAKE IT HAPPEN</p>
          <h2>Your task manager</h2>
          <p>One place for the next steps you've captured with FocusFlow.</p>
        </div>
        <div className="task-progress">
          <strong>{completedCount}<span> / {tasks.length}</span></strong>
          <small>tasks completed</small>
        </div>
      </header>

      <form className="task-create-form" onSubmit={addTask}>
        <label className="sr-only" htmlFor="new-task-input">Add a task</label>
        <input id="new-task-input" value={newTask} onChange={(event) => setNewTask(event.target.value)} placeholder="Add a task to your list..." maxLength={240} />
        <button className="primary-button" type="submit" disabled={!newTask.trim()}>Add task</button>
      </form>

      <div className="task-filter-tabs" role="group" aria-label="Filter tasks">
        {["all", "active", "completed"].map((option) => (
          <button key={option} type="button" className={filter === option ? "active" : ""} onClick={() => setFilter(option)}>
            {option === "all" ? `All (${tasks.length})` : option === "active" ? `To do (${tasks.length - completedCount})` : `Completed (${completedCount})`}
          </button>
        ))}
      </div>

      <div className="task-list">
        {visibleTasks.length ? visibleTasks.map((task) => (
          <article className={`task-row ${task.completed ? "is-completed" : ""}`} key={task.id}>
            <input className="task-checkbox" type="checkbox" checked={Boolean(task.completed)} onChange={() => toggleTask(task.id)} aria-label={task.completed ? "Mark task as incomplete" : "Mark task as complete"} />
            <div className="task-main">
              {editingId === task.id ? (
                <form className="task-edit-form" onSubmit={(event) => { event.preventDefault(); saveEdit(task.id); }}>
                  <input autoFocus value={editingText} onChange={(event) => setEditingText(event.target.value)} aria-label="Edit task description" maxLength={240} />
                  <button type="submit" className="task-text-button">Save</button>
                  <button type="button" className="task-text-button muted" onClick={() => setEditingId("")}>Cancel</button>
                </form>
              ) : (
                <>
                  <strong>{task.task}</strong>
                  <div className="task-meta">
                    {task.owner && <span>Owner: {task.owner}</span>}
                    {task.dueDate && <span>Due: {task.dueDate}</span>}
                    {task.priority && <span className={`priority-${task.priority}`}>{task.priority} priority</span>}
                    {task.source && <span>{task.source}</span>}
                    {task.sourceNoteId && <button type="button" className="task-source-link" onClick={() => {
                      const sourceNote = notes.find((note) => note.id === task.sourceNoteId);
                      if (sourceNote && onOpenSourceNote) onOpenSourceNote(sourceNote);
                    }}>View source note: {task.sourceNoteTitle || "Open note"}</button>}
                  </div>
                </>
              )}
            </div>
            {editingId !== task.id && (
              <div className="task-actions">
                <button type="button" onClick={() => { setEditingId(task.id); setEditingText(task.task); }}>Edit</button>
                <button type="button" className="delete" onClick={() => deleteTask(task.id)}>Delete</button>
              </div>
            )}
          </article>
        )) : (
          <div className="task-empty">
            <span>✓</span>
            <h3>{filter === "completed" ? "No completed tasks yet" : filter === "active" ? "You're all caught up" : "Your task list is clear"}</h3>
            <p>{filter === "all" ? "Add a task above or send action items here from the AI Assistant." : "Try another filter or add a new task."}</p>
          </div>
        )}
      </div>
      <p className="task-storage-note">Your tasks are saved in this browser on this device.</p>
    </section>
  );
}

export default TaskManager;
