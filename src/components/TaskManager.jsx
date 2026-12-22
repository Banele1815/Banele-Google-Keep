import { useMemo, useState } from "react";

function TaskManager({ tasks, onTasksChange, notes = [], onOpenSourceNote }) {
  const [filter, setFilter] = useState("all");
  const [newTask, setNewTask] = useState("");
  const [newPriority, setNewPriority] = useState("medium");
  const [newDueDate, setNewDueDate] = useState("");
  const [newCategory, setNewCategory] = useState("Personal");
  const [newRecurrence, setNewRecurrence] = useState("none");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkPriority, setBulkPriority] = useState("medium");
  const [bulkCategory, setBulkCategory] = useState("Personal");
  const [bulkDueDate, setBulkDueDate] = useState("");
  const [bulkRecurrence, setBulkRecurrence] = useState("none");
  const [editingId, setEditingId] = useState("");
  const [editingText, setEditingText] = useState("");
  const [detailsTaskId, setDetailsTaskId] = useState("");
  const [detailsDraft, setDetailsDraft] = useState(null);
  const [newSubtaskText, setNewSubtaskText] = useState("");

  const visibleTasks = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase();
    const priorityRank = { high: 0, medium: 1, low: 2 };
    return tasks.filter((task) => {
      if (filter === "active" && task.completed) return false;
      if (filter === "completed" && !task.completed) return false;
      if (categoryFilter !== "all" && (task.category || "Other") !== categoryFilter) return false;
      if (query) {
        const searchable = [task.task, task.description, task.owner, task.category, task.source, task.sourceNoteTitle, ...(Array.isArray(task.subtasks) ? task.subtasks.map((item) => item.title) : [])]
          .filter(Boolean).join(" ").toLocaleLowerCase();
        if (!searchable.includes(query)) return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === "priority") return (priorityRank[a.priority] ?? 1) - (priorityRank[b.priority] ?? 1);
      if (sortBy === "dueDate") return (a.dueDate || "9999-12-31").localeCompare(b.dueDate || "9999-12-31");
      const aCreated = new Date(a.createdAt || 0).getTime();
      const bCreated = new Date(b.createdAt || 0).getTime();
      return sortBy === "oldest" ? aCreated - bCreated : bCreated - aCreated;
    });
  }, [tasks, filter, categoryFilter, searchQuery, sortBy]);

  const selectedTaskIds = visibleTasks.filter((task) => selectedIds.includes(task.id)).map((task) => task.id);
  const selectedVisibleCount = selectedTaskIds.length;
  const allVisibleSelected = visibleTasks.length > 0 && selectedVisibleCount === visibleTasks.length;

  function toggleSelection(taskId) {
    setSelectedIds((current) => current.includes(taskId) ? current.filter((id) => id !== taskId) : [...current, taskId]);
  }

  function toggleSelectVisible() {
    const visibleIds = visibleTasks.map((task) => task.id);
    setSelectedIds((current) => allVisibleSelected
      ? current.filter((id) => !visibleIds.includes(id))
      : [...new Set([...current, ...visibleIds])]);
  }

  function bulkUpdate(patch) {
    onTasksChange((current) => {
      const selected = current.filter((task) => selectedTaskIds.includes(task.id));
      const updated = current.map((task) => selectedTaskIds.includes(task.id) ? { ...task, ...patch, ...(patch.completed === true ? { completedAt: new Date().toISOString() } : {}) } : task);
      if (patch.completed !== true) return updated;
      const followUps = selected.filter((task) => !task.completed).map((task) => {
        const nextDate = nextOccurrenceDate(task.dueDate, task.recurrence);
        return nextDate ? {
          ...task,
          id: typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `task-${Date.now()}-${Math.random().toString(36).slice(2)}`,
          dueDate: nextDate,
          completed: false,
          createdAt: new Date().toISOString(),
          source: task.source || "Recurring task",
        } : null;
      }).filter(Boolean);
      return [...updated, ...followUps];
    });
    // Keep the selection while users apply several field changes in sequence.
    // Completion is a terminal bulk action, so clear it after completing tasks.
    if (patch.completed === true) setSelectedIds([]);
  }

  function bulkDelete() {
    onTasksChange((current) => current.filter((task) => !selectedTaskIds.includes(task.id)));
    setSelectedIds([]);
  }

  const completedCount = tasks.filter((task) => task.completed).length;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const reminderTasks = tasks
    .filter((task) => !task.completed && task.dueDate)
    .map((task) => ({ ...task, dueAt: new Date(`${task.dueDate}T00:00:00`) }))
    .filter((task) => !Number.isNaN(task.dueAt.getTime()))
    .sort((a, b) => a.dueAt - b.dueAt);
  const overdueReminders = reminderTasks.filter((task) => task.dueDate < todayKey);
  const upcomingReminders = reminderTasks.filter((task) => task.dueDate >= todayKey && (task.dueAt - today) / 86400000 <= 7);
  const featuredReminders = [...overdueReminders, ...upcomingReminders].slice(0, 4);

  function getReminderLabel(task) {
    if (task.dueDate < todayKey) return "Overdue";
    if (task.dueDate === todayKey) return "Due today";
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowKey = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, "0")}-${String(tomorrow.getDate()).padStart(2, "0")}`;
    return task.dueDate === tomorrowKey ? "Due tomorrow" : "Coming up";
  }

  function addTask(event) {
    event.preventDefault();
    const cleanTask = newTask.trim();
    if (!cleanTask) return;
    const task = {
      id: typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `task-${Date.now()}`,
      task: cleanTask,
      owner: "",
      dueDate: newDueDate,
      priority: newPriority,
      category: newCategory,
      recurrence: newRecurrence,
      completed: false,
      source: "Added manually",
      createdAt: new Date().toISOString(),
    };
    onTasksChange((current) => [task, ...current]);
    setNewTask("");
    setNewPriority("medium");
    setNewDueDate("");
    setNewCategory("Personal");
    setNewRecurrence("none");
  }

  function nextOccurrenceDate(dateValue, frequency) {
    if (!dateValue || frequency === "none") return "";
    const next = new Date(`${dateValue}T00:00:00`);
    if (Number.isNaN(next.getTime())) return "";
    if (frequency === "daily") next.setDate(next.getDate() + 1);
    if (frequency === "weekly") next.setDate(next.getDate() + 7);
    if (frequency === "monthly") {
      const originalDay = next.getDate();
      next.setDate(1);
      next.setMonth(next.getMonth() + 1);
      const lastDayOfTargetMonth = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate();
      next.setDate(Math.min(originalDay, lastDayOfTargetMonth));
    }
    return `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}-${String(next.getDate()).padStart(2, "0")}`;
  }

  function completeWithRecurrence(task) {
    const nextDate = nextOccurrenceDate(task.dueDate, task.recurrence);
    const nextTask = nextDate ? {
      ...task,
      id: typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `task-${Date.now()}`,
      dueDate: nextDate,
      completed: false,
      createdAt: new Date().toISOString(),
      source: task.source || "Recurring task",
    } : null;
    onTasksChange((current) => current.map((item) => item.id === task.id ? { ...item, completed: true, completedAt: new Date().toISOString() } : item)
      .concat(nextTask ? [nextTask] : []));
  }

  function toggleTask(taskId) {
    const task = tasks.find((item) => item.id === taskId);
    if (!task) return;
    if (!task.completed) {
      completeWithRecurrence(task);
      return;
    }
    onTasksChange((current) => current.map((item) => item.id === taskId ? { ...item, completed: false } : item));
  }

  function updateTaskField(taskId, field, value) {
    onTasksChange((current) => current.map((task) => task.id === taskId ? { ...task, [field]: value } : task));
  }

  function openTaskDetails(task) {
    setDetailsTaskId(task.id);
    setDetailsDraft({
      task: task.task || "",
      description: task.description || "",
      dueDate: task.dueDate || "",
      priority: task.priority || "medium",
      category: task.category || "Other",
      recurrence: task.recurrence || "none",
      reminderAt: task.reminderAt || "",
      subtasks: Array.isArray(task.subtasks) ? task.subtasks.map((item) => ({ ...item })) : [],
    });
  }

  function addSubtask(event) {
    event?.preventDefault?.();
    const title = newSubtaskText.trim();
    if (!title || !detailsDraft) return;
    const id = typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `subtask-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setDetailsDraft((draft) => ({ ...draft, subtasks: [...draft.subtasks, { id, title, completed: false }] }));
    setNewSubtaskText("");
  }

  function updateSubtask(subtaskId, patch) {
    setDetailsDraft((draft) => ({
      ...draft,
      subtasks: draft.subtasks.map((item) => item.id === subtaskId ? { ...item, ...patch } : item),
    }));
  }

  function removeSubtask(subtaskId) {
    setDetailsDraft((draft) => ({ ...draft, subtasks: draft.subtasks.filter((item) => item.id !== subtaskId) }));
  }

  function saveTaskDetails(event) {
    event.preventDefault();
    if (!detailsDraft || !detailsDraft.task.trim()) return;
    onTasksChange((current) => current.map((task) => task.id === detailsTaskId
      ? { ...task, ...detailsDraft, task: detailsDraft.task.trim(), description: detailsDraft.description.trim(), reminderAt: detailsDraft.reminderAt || "" }
      : task));
    setDetailsTaskId("");
    setDetailsDraft(null);
  }

  function closeTaskDetails() {
    setDetailsTaskId("");
    setDetailsDraft(null);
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

  const fieldStyle = {
    minWidth: 0,
    padding: "0.38rem 0.5rem",
    border: "1px solid var(--border)",
    borderRadius: "7px",
    background: "var(--bg)",
    color: "var(--text)",
    fontSize: "0.75rem",
  };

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

      {featuredReminders.length > 0 && (
        <section className="task-reminder-panel" aria-label="Upcoming task reminders">
          <div className="task-reminder-heading">
            <div>
              <p className="eyebrow">STAY ONE STEP AHEAD</p>
              <h3>Task reminders</h3>
            </div>
            <span>{overdueReminders.length} overdue · {upcomingReminders.length} coming up</span>
          </div>
          <div className="task-reminder-list">
            {featuredReminders.map((task) => (
              <div className="task-reminder-item" key={task.id}>
                <span className={task.dueDate < todayKey ? "task-reminder-dot overdue" : "task-reminder-dot"} />
                <strong>{task.task}</strong>
                <span className={task.dueDate < todayKey ? "task-reminder-status overdue" : "task-reminder-status"}>{getReminderLabel(task)}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <form className="task-create-form" onSubmit={addTask}>
        <label className="sr-only" htmlFor="new-task-input">Add a task</label>
        <input id="new-task-input" value={newTask} onChange={(event) => setNewTask(event.target.value)} placeholder="Add a task to your list..." maxLength={240} />
        <label className="sr-only" htmlFor="new-task-priority">Task priority</label>
        <select id="new-task-priority" value={newPriority} onChange={(event) => setNewPriority(event.target.value)} style={fieldStyle}>
          <option value="high">High priority</option>
          <option value="medium">Medium priority</option>
          <option value="low">Low priority</option>
        </select>
        <label className="sr-only" htmlFor="new-task-due-date">Task due date</label>
        <input id="new-task-due-date" type="date" value={newDueDate} onChange={(event) => setNewDueDate(event.target.value)} aria-label="Due date" style={fieldStyle} />
        <label className="sr-only" htmlFor="new-task-category">Task category</label>
        <select id="new-task-category" value={newCategory} onChange={(event) => setNewCategory(event.target.value)} style={fieldStyle}>
          <option value="Work">Work</option>
          <option value="Personal">Personal</option>
          <option value="Projects">Projects</option>
          <option value="Other">Other</option>
        </select>
        <label className="sr-only" htmlFor="new-task-recurrence">Repeat task</label>
        <select id="new-task-recurrence" value={newRecurrence} onChange={(event) => setNewRecurrence(event.target.value)} style={fieldStyle}>
          <option value="none">Does not repeat</option>
          <option value="daily">Repeat daily</option>
          <option value="weekly">Repeat weekly</option>
          <option value="monthly">Repeat monthly</option>
        </select>
        <button className="primary-button" type="submit" disabled={!newTask.trim()}>Add task</button>
      </form>

      <div className="task-filter-tabs" role="group" aria-label="Filter tasks">
        {["all", "active", "completed"].map((option) => (
          <button key={option} type="button" className={filter === option ? "active" : ""} onClick={() => { setFilter(option); setSelectedIds([]); }}>
            {option === "all" ? `All (${tasks.length})` : option === "active" ? `To do (${tasks.length - completedCount})` : `Completed (${completedCount})`}
          </button>
        ))}
      </div>

      <div className="task-category-filter">
        <label htmlFor="task-category-filter">Category</label>
        <select id="task-category-filter" value={categoryFilter} onChange={(event) => { setCategoryFilter(event.target.value); setSelectedIds([]); }} style={fieldStyle}>
          <option value="all">All categories</option>
          <option value="Work">Work</option>
          <option value="Personal">Personal</option>
          <option value="Projects">Projects</option>
          <option value="Other">Other</option>
        </select>
      </div>

      <div className="task-search-sort">
        <label className="task-search-field" htmlFor="task-search">
          <span>Search tasks</span>
          <input id="task-search" type="search" value={searchQuery} onChange={(event) => { setSearchQuery(event.target.value); setSelectedIds([]); }} placeholder="Search task names, categories or notes..." />
        </label>
        <label className="task-sort-field" htmlFor="task-sort">
          <span>Sort by</span>
          <select id="task-sort" value={sortBy} onChange={(event) => setSortBy(event.target.value)} style={fieldStyle}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="dueDate">Due date</option>
            <option value="priority">Priority</option>
          </select>
        </label>
      </div>

      {visibleTasks.length > 0 && (
        <div className="task-bulk-toolbar" aria-label="Bulk task actions">
          <label className="task-select-visible">
            <input type="checkbox" checked={allVisibleSelected} onChange={toggleSelectVisible} />
            Select visible ({selectedVisibleCount}/{visibleTasks.length})
          </label>
          {selectedVisibleCount > 0 && (
            <div className="task-bulk-actions">
              <div className="task-bulk-summary">
                <strong>{selectedVisibleCount} selected</strong>
                <span>Choose a field, then apply it to every selected task.</span>
              </div>
              <button type="button" onClick={() => bulkUpdate({ completed: true })}>Complete selected</button>
              <div className="task-bulk-edit-field">
                <label htmlFor="bulk-task-priority">Priority</label>
                <select id="bulk-task-priority" value={bulkPriority} onChange={(event) => setBulkPriority(event.target.value)} style={fieldStyle}>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
                <button type="button" onClick={() => bulkUpdate({ priority: bulkPriority })}>Apply</button>
              </div>
              <div className="task-bulk-edit-field">
                <label htmlFor="bulk-task-category">Category</label>
                <select id="bulk-task-category" value={bulkCategory} onChange={(event) => setBulkCategory(event.target.value)} style={fieldStyle}>
                  <option value="Work">Work</option>
                  <option value="Personal">Personal</option>
                  <option value="Projects">Projects</option>
                  <option value="Other">Other</option>
                </select>
                <button type="button" onClick={() => bulkUpdate({ category: bulkCategory })}>Apply</button>
              </div>
              <div className="task-bulk-edit-field">
                <label htmlFor="bulk-task-due-date">Due date</label>
                <input id="bulk-task-due-date" type="date" value={bulkDueDate} onChange={(event) => setBulkDueDate(event.target.value)} style={fieldStyle} />
                <button type="button" onClick={() => bulkUpdate({ dueDate: bulkDueDate })}>Apply</button>
              </div>
              <div className="task-bulk-edit-field">
                <label htmlFor="bulk-task-repeat">Repeat</label>
                <select id="bulk-task-repeat" value={bulkRecurrence} onChange={(event) => setBulkRecurrence(event.target.value)} style={fieldStyle}>
                  <option value="none">Never</option>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
                <button type="button" onClick={() => bulkUpdate({ recurrence: bulkRecurrence })}>Apply</button>
              </div>
              <button type="button" className="delete" onClick={bulkDelete}>Delete selected</button>
              <button type="button" onClick={() => setSelectedIds([])}>Clear selection</button>
            </div>
          )}
        </div>
      )}

      <div className="task-list">
        {visibleTasks.length ? visibleTasks.map((task) => (
          <article className={`task-row ${task.completed ? "is-completed" : ""}`} key={task.id}>
            <div className="task-row-checkboxes">
              <label className="task-checkbox-control">
                <input className="task-checkbox" type="checkbox" checked={selectedIds.includes(task.id)} onChange={() => toggleSelection(task.id)} aria-label={`Select task for bulk actions: ${task.task}`} />
                <span>Select</span>
              </label>
              <label className="task-checkbox-control">
                <input className="task-checkbox" type="checkbox" checked={Boolean(task.completed)} onChange={() => toggleTask(task.id)} aria-label={task.completed ? `Mark task as incomplete: ${task.task}` : `Mark task as complete: ${task.task}`} />
                <span>{task.completed ? "Done" : "Complete"}</span>
              </label>
            </div>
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
                    <span className="task-category-chip">{task.category || "Other"}</span>
                    {task.owner && <span>Owner: {task.owner}</span>}
                    {task.source && <span>{task.source}</span>}
                    {task.sourceNoteId && <button type="button" className="task-source-link" onClick={() => {
                      const sourceNote = notes.find((note) => note.id === task.sourceNoteId);
                      if (sourceNote && onOpenSourceNote) onOpenSourceNote(sourceNote);
                    }}>View source note: {task.sourceNoteTitle || "Open note"}</button>}
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.45rem", marginTop: "0.65rem" }}>
                    <label style={{ display: "flex", alignItems: "center", gap: "0.35rem", color: "var(--muted)", fontSize: "0.72rem" }}>
                      Priority
                      <select aria-label={`Priority for ${task.task}`} value={["high", "medium", "low"].includes(task.priority) ? task.priority : "medium"} onChange={(event) => updateTaskField(task.id, "priority", event.target.value)} style={fieldStyle}>
                        <option value="high">High</option>
                        <option value="medium">Medium</option>
                        <option value="low">Low</option>
                      </select>
                    </label>
                    <label style={{ display: "flex", alignItems: "center", gap: "0.35rem", color: "var(--muted)", fontSize: "0.72rem" }}>
                      Category
                      <select aria-label={`Category for ${task.task}`} value={["Work", "Personal", "Projects", "Other"].includes(task.category) ? task.category : "Other"} onChange={(event) => updateTaskField(task.id, "category", event.target.value)} style={fieldStyle}>
                        <option value="Work">Work</option>
                        <option value="Personal">Personal</option>
                        <option value="Projects">Projects</option>
                        <option value="Other">Other</option>
                      </select>
                    </label>
                    <label style={{ display: "flex", alignItems: "center", gap: "0.35rem", color: "var(--muted)", fontSize: "0.72rem" }}>
                      Due date
                      <input type="date" aria-label={`Due date for ${task.task}`} value={task.dueDate || ""} onChange={(event) => updateTaskField(task.id, "dueDate", event.target.value)} style={fieldStyle} />
                    </label>
                    <label style={{ display: "flex", alignItems: "center", gap: "0.35rem", color: "var(--muted)", fontSize: "0.72rem" }}>
                      Repeat
                      <select aria-label={`Repeat schedule for ${task.task}`} value={["daily", "weekly", "monthly"].includes(task.recurrence) ? task.recurrence : "none"} onChange={(event) => updateTaskField(task.id, "recurrence", event.target.value)} style={fieldStyle}>
                        <option value="none">Never</option>
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                        <option value="monthly">Monthly</option>
                      </select>
                    </label>
                    {task.dueDate && <span style={{ color: "var(--muted)", fontSize: "0.72rem" }}>{new Date(`${task.dueDate}T00:00:00`).toLocaleDateString()}</span>}
                  </div>
                </>
              )}
            </div>
            {editingId !== task.id && (
              <div className="task-actions">
                <button type="button" onClick={() => openTaskDetails(task)}>Details</button>
                <button type="button" onClick={() => { setEditingId(task.id); setEditingText(task.task); }}>Quick edit</button>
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
      {detailsTaskId && detailsDraft && (() => {
        const detailTask = tasks.find((task) => task.id === detailsTaskId);
        const linkedNote = detailTask?.sourceNoteId
          ? notes.find((note) => note.id === detailTask.sourceNoteId)
          : null;
        return (
          <div className="task-details-backdrop" onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeTaskDetails();
          }}>
            <section className="task-details-panel" role="dialog" aria-modal="true" aria-labelledby="task-details-title">
              <header className="task-details-header">
                <div>
                  <p className="eyebrow">TASK WORKSPACE</p>
                  <h3 id="task-details-title">Task details</h3>
                </div>
                <button type="button" className="task-details-close" onClick={closeTaskDetails} aria-label="Close task details">×</button>
              </header>
              <form className="task-details-form" onSubmit={saveTaskDetails}>
                <label>
                  <span>Task title</span>
                  <input autoFocus maxLength={240} required value={detailsDraft.task} onChange={(event) => setDetailsDraft((draft) => ({ ...draft, task: event.target.value }))} />
                </label>
                <label>
                  <span>Description</span>
                  <textarea rows={5} maxLength={3000} value={detailsDraft.description} onChange={(event) => setDetailsDraft((draft) => ({ ...draft, description: event.target.value }))} placeholder="Add context, steps or useful details for this task..." />
                </label>
                <div className="task-details-fields">
                  <label>
                    <span>Due date</span>
                    <input type="date" value={detailsDraft.dueDate} onChange={(event) => setDetailsDraft((draft) => ({ ...draft, dueDate: event.target.value }))} />
                  </label>
                  <label>
                    <span>Reminder date & time</span>
                    <input type="datetime-local" value={detailsDraft.reminderAt ? (() => { const date = new Date(detailsDraft.reminderAt); return Number.isNaN(date.getTime()) ? "" : new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16); })() : ""} min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)} onChange={(event) => setDetailsDraft((draft) => ({ ...draft, reminderAt: event.target.value ? new Date(event.target.value).toISOString() : "" }))} />
                  </label>
                  <label>
                    <span>Priority</span>
                    <select value={detailsDraft.priority} onChange={(event) => setDetailsDraft((draft) => ({ ...draft, priority: event.target.value }))}>
                      <option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
                    </select>
                  </label>
                  <label>
                    <span>Category</span>
                    <select value={detailsDraft.category} onChange={(event) => setDetailsDraft((draft) => ({ ...draft, category: event.target.value }))}>
                      <option value="Work">Work</option><option value="Personal">Personal</option><option value="Projects">Projects</option><option value="Other">Other</option>
                    </select>
                  </label>
                  <label>
                    <span>Repeat</span>
                    <select value={detailsDraft.recurrence} onChange={(event) => setDetailsDraft((draft) => ({ ...draft, recurrence: event.target.value }))}>
                      <option value="none">Never</option><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option>
                    </select>
                  </label>
                </div>
                <section className="task-subtasks-section" aria-label="Subtasks">
                  <div className="task-subtasks-heading">
                    <div>
                      <strong>Checklist</strong>
                      <small>{detailsDraft.subtasks.filter((item) => item.completed).length} of {detailsDraft.subtasks.length} completed</small>
                    </div>
                    {detailsDraft.subtasks.length > 0 && <span>{Math.round((detailsDraft.subtasks.filter((item) => item.completed).length / detailsDraft.subtasks.length) * 100)}%</span>}
                  </div>
                  {detailsDraft.subtasks.length > 0 && <div className="task-subtasks-progress" role="progressbar" aria-valuemin={0} aria-valuemax={detailsDraft.subtasks.length} aria-valuenow={detailsDraft.subtasks.filter((item) => item.completed).length}>
                    <span style={{ width: `${(detailsDraft.subtasks.filter((item) => item.completed).length / detailsDraft.subtasks.length) * 100}%` }} />
                  </div>}
                  <div className="task-subtasks-list">
                    {detailsDraft.subtasks.map((item) => (
                      <div className="task-subtask-row" key={item.id}>
                        <input type="checkbox" checked={Boolean(item.completed)} onChange={(event) => updateSubtask(item.id, { completed: event.target.checked })} aria-label={`Mark ${item.title} ${item.completed ? "incomplete" : "complete"}`} />
                        <input className={item.completed ? "completed" : ""} aria-label="Subtask title" maxLength={180} value={item.title} onChange={(event) => updateSubtask(item.id, { title: event.target.value })} />
                        <button type="button" onClick={() => removeSubtask(item.id)} aria-label={`Remove ${item.title}`}>×</button>
                      </div>
                    ))}
                  </div>
                  <div className="task-subtask-add">
                    <input value={newSubtaskText} maxLength={180} onChange={(event) => setNewSubtaskText(event.target.value)} placeholder="Add a checklist item..." aria-label="New checklist item" />
                    <button type="button" onClick={addSubtask} disabled={!newSubtaskText.trim()}>Add</button>
                  </div>
                </section>
                <div className="task-details-linked-note">
                  <strong>Linked note</strong>
                  {linkedNote ? (
                    <div>
                      <span>{linkedNote.title || "Untitled note"}</span>
                      {onOpenSourceNote && <button type="button" onClick={() => { onOpenSourceNote(linkedNote); closeTaskDetails(); }}>Open linked note</button>}
                    </div>
                  ) : (
                    <p>{detailTask?.sourceNoteId ? "The original note is no longer available." : "This task is not linked to a note."}</p>
                  )}
                  {detailTask?.source && <small>Created from: {detailTask.source}</small>}
                </div>
                <footer className="task-details-actions">
                  <button type="button" className="task-details-cancel" onClick={closeTaskDetails}>Cancel</button>
                  <button type="submit" className="primary-button" disabled={!detailsDraft.task.trim()}>Save changes</button>
                </footer>
              </form>
            </section>
          </div>
        );
      })()}
      <p className="task-storage-note">Your tasks are saved in this browser on this device.</p>
    </section>
  );
}

export default TaskManager;
