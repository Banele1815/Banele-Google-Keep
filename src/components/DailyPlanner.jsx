import { useMemo, useState } from "react";

function dateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatDate(value, options = { weekday: "short", month: "short", day: "numeric" }) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat(undefined, options).format(date);
}

function todayDateValue() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function DailyPlanner({ tasks, onTasksChange, onOpenTasks }) {
  const [quickTask, setQuickTask] = useState("");
  const [quickDueDate, setQuickDueDate] = useState(todayDateValue());
  const [quickPriority, setQuickPriority] = useState("medium");
  const today = new Date();
  const todayKey = dateKey(today);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowKey = dateKey(tomorrow);
  const priorityRank = { high: 0, medium: 1, low: 2 };

  const groups = useMemo(() => {
    const open = tasks.filter((task) => !task.completed);
    const sortTasks = (items) => [...items].sort((a, b) => {
      const priority = (priorityRank[a.priority] ?? 3) - (priorityRank[b.priority] ?? 3);
      if (priority) return priority;
      return (a.createdAt || "").localeCompare(b.createdAt || "");
    });
    const dated = open.filter((task) => task.dueDate);
    return {
      overdue: sortTasks(dated.filter((task) => task.dueDate < todayKey)),
      today: sortTasks(dated.filter((task) => task.dueDate === todayKey)),
      tomorrow: sortTasks(dated.filter((task) => task.dueDate === tomorrowKey)),
      upcoming: sortTasks(dated.filter((task) => task.dueDate > tomorrowKey && task.dueDate <= (() => { const end = new Date(today); end.setDate(end.getDate() + 7); return dateKey(end); })())),
      unscheduled: sortTasks(open.filter((task) => !task.dueDate)),
    };
  }, [tasks, todayKey, tomorrowKey]);

  const completedToday = tasks.filter((task) => task.completed && task.completedAt && dateKey(new Date(task.completedAt)) === todayKey).length;
  const totalToday = groups.today.length + completedToday;
  const progress = totalToday ? Math.round((completedToday / totalToday) * 100) : 0;
  const focusTasks = [...groups.overdue, ...groups.today, ...groups.tomorrow, ...groups.upcoming, ...groups.unscheduled].slice(0, 3);

  function addQuickTask(event) {
    event.preventDefault();
    const title = quickTask.trim();
    if (!title) return;
    const id = typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `task-${Date.now()}`;
    onTasksChange((current) => [{ id, task: title, owner: "", dueDate: quickDueDate, priority: quickPriority, category: "Personal", recurrence: "none", completed: false, source: "Added from Daily Planner", createdAt: new Date().toISOString() }, ...current]);
    setQuickTask("");
    setQuickPriority("medium");
  }

  function toggleComplete(taskId) {
    onTasksChange((current) => current.map((task) => task.id === taskId
      ? { ...task, completed: true, completedAt: new Date().toISOString() }
      : task));
  }

  function TaskList({ items, emptyText }) {
    if (!items.length) return <p className="planner-empty">{emptyText}</p>;
    return <div className="planner-task-list">{items.map((task) => (
      <label className="planner-task" key={task.id}>
        <input type="checkbox" checked={false} onChange={() => toggleComplete(task.id)} aria-label={`Complete ${task.task}`} />
        <span className="planner-task-copy"><strong>{task.task}</strong><small>{task.category || "Other"} · {task.priority || "No"} priority</small></span>
        {task.dueDate && <time dateTime={task.dueDate}>{formatDate(task.dueDate)}</time>}
      </label>
    ))}</div>;
  }

  function Section({ title, count, items, emptyText }) {
    return <section className="planner-section"><div className="planner-section-heading"><h3>{title}</h3><span>{count}</span></div><TaskList items={items} emptyText={emptyText} /></section>;
  }

  return (
    <div className="daily-planner">
      <header className="planner-header">
        <div><p className="eyebrow">YOUR DAY, AT A GLANCE</p><h2>Daily Planner</h2><p>{new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" }).format(today)}</p></div>
        <button type="button" className="primary-button" onClick={onOpenTasks}>Manage tasks</button>
      </header>
      <form className="planner-quick-add" onSubmit={addQuickTask}>
        <label className="sr-only" htmlFor="planner-quick-task">New task</label>
        <input id="planner-quick-task" value={quickTask} onChange={(event) => setQuickTask(event.target.value)} placeholder="What needs to get done?" maxLength={240} required />
        <label className="sr-only" htmlFor="planner-quick-date">Due date</label>
        <input id="planner-quick-date" type="date" value={quickDueDate} onChange={(event) => setQuickDueDate(event.target.value)} />
        <label className="sr-only" htmlFor="planner-quick-priority">Priority</label>
        <select id="planner-quick-priority" value={quickPriority} onChange={(event) => setQuickPriority(event.target.value)}><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select>
        <button type="submit" className="primary-button">Add task</button>
      </form>
      <section className="planner-progress">
        <div><span>Today's completion</span><strong>{progress}%</strong></div>
        <div className="planner-progress-track"><span style={{ width: `${progress}%` }} /></div>
        <small>{completedToday} completed today · {groups.today.length} still due</small>
      </section>
      <section className="planner-focus">
        <div><p className="eyebrow">A GOOD PLACE TO START</p><h3>Your focus list</h3><p>Prioritised from your open tasks, deadlines and priority settings.</p></div>
        {focusTasks.length ? <ol>{focusTasks.map((task) => <li key={task.id}><span>{task.task}</span><small>{task.dueDate ? (task.dueDate < todayKey ? "Overdue" : task.dueDate === todayKey ? "Due today" : formatDate(task.dueDate)) : "No due date"} · {task.priority || "No"} priority</small></li>)}</ol> : <p className="planner-empty">You're all caught up. Add a task whenever something comes up.</p>}
      </section>
      <div className="planner-columns">
        <Section title="Overdue" count={groups.overdue.length} items={groups.overdue} emptyText="Nothing overdue. Nice work." />
        <Section title="Due today" count={groups.today.length} items={groups.today} emptyText="No tasks due today." />
        <Section title="Tomorrow" count={groups.tomorrow.length} items={groups.tomorrow} emptyText="Nothing scheduled for tomorrow." />
        <Section title="Next 7 days" count={groups.upcoming.length} items={groups.upcoming} emptyText="No upcoming deadlines this week." />
        <Section title="No due date" count={groups.unscheduled.length} items={groups.unscheduled.slice(0, 5)} emptyText="All open tasks have a due date." />
      </div>
    </div>
  );
}

export default DailyPlanner;
