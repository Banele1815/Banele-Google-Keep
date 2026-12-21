import { useMemo, useState } from "react";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function dateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function parseDate(value) {
  if (!value || typeof value !== "string") return null;
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return null;
  const date = new Date(year, month - 1, day);
  return Number.isNaN(date.getTime()) ? null : date;
}

function CalendarView({ tasks = [], onTasksChange, onOpenTasks }) {
  const [draggingTaskId, setDraggingTaskId] = useState(null);
  const [pendingTaskId, setPendingTaskId] = useState(null);
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(() => dateKey(new Date()));
  const [viewMode, setViewMode] = useState("month");

  const todayKey = dateKey(new Date());
  const monthLabel = visibleMonth.toLocaleDateString(undefined, { month: "long", year: "numeric" });

  const monthDays = useMemo(() => {
    const firstDay = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1);
    const start = new Date(firstDay);
    start.setDate(1 - firstDay.getDay());
    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return date;
    });
  }, [visibleMonth]);

  const weekDays = useMemo(() => {
    const selected = parseDate(selectedDate) || new Date();
    const start = new Date(selected);
    start.setDate(selected.getDate() - selected.getDay());
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return date;
    });
  }, [selectedDate]);

  const tasksByDate = useMemo(() => {
    const grouped = {};
    tasks.forEach((task) => {
      const parsed = parseDate(task.dueDate);
      if (!parsed) return;
      const key = dateKey(parsed);
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(task);
    });
    return grouped;
  }, [tasks]);

  const selectedTasks = tasksByDate[selectedDate] || [];
  const overdueTasks = tasks.filter((task) => !task.completed && task.dueDate && task.dueDate < todayKey);
  const selectedDateLabel = parseDate(selectedDate)?.toLocaleDateString(undefined, {
    weekday: "long", month: "long", day: "numeric", year: "numeric",
  }) || "Selected date";

  function handleTaskTap(taskId) {
    setPendingTaskId((current) => current === taskId ? null : taskId);
  }

  function handleDateSelect(date) {
    const dueDate = dateKey(date);
    if (pendingTaskId && onTasksChange) {
      onTasksChange((current) => current.map((task) => task.id === pendingTaskId ? { ...task, dueDate } : task));
      setPendingTaskId(null);
    }
    setSelectedDate(dueDate);
  }

  function handleTaskDragStart(event, taskId) {
    setDraggingTaskId(taskId);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", taskId);
  }

  function handleDateDragOver(event) {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }

  function handleDateDrop(event, date) {
    event.preventDefault();
    const taskId = event.dataTransfer.getData("text/plain") || draggingTaskId;
    if (!taskId || !onTasksChange) return;
    const dueDate = dateKey(date);
    onTasksChange((current) => current.map((task) => task.id === taskId ? { ...task, dueDate } : task));
    setSelectedDate(dueDate);
    setDraggingTaskId(null);
  }

  function changeMonth(offset) {
    setVisibleMonth((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1));
  }

  function changeWeek(offset) {
    const selected = parseDate(selectedDate) || new Date();
    selected.setDate(selected.getDate() + offset * 7);
    setSelectedDate(dateKey(selected));
    setVisibleMonth(new Date(selected.getFullYear(), selected.getMonth(), 1));
  }

  function showToday() {
    const today = new Date();
    setVisibleMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDate(dateKey(today));
  }

  return (
    <section className="calendar-page">
      <header className="calendar-heading">
        <div>
          <p className="eyebrow">YOUR TIME, IN VIEW</p>
          <h2>Calendar</h2>
          <p>See what’s due and plan the days ahead.</p>
        </div>
        <div className="calendar-summary">
          <strong>{tasks.filter((task) => !task.completed && task.dueDate).length}</strong>
          <span>open tasks with due dates</span>
        </div>
      </header>

      {overdueTasks.length > 0 && (
        <button type="button" className="calendar-overdue" onClick={() => { setSelectedDate(todayKey); onOpenTasks?.(); }}>
          <span className="calendar-overdue-dot" />
          <span><strong>{overdueTasks.length} overdue {overdueTasks.length === 1 ? "task" : "tasks"}</strong><small>Open your task manager to review them</small></span>
          <span aria-hidden="true">→</span>
        </button>
      )}

      <div className="calendar-layout">
        <section className="calendar-card" aria-label="Monthly task calendar">
          <div className="calendar-month-toolbar">
            <div>
              <h3>{monthLabel}</h3>
              <span>{tasks.filter((task) => task.dueDate?.startsWith(`${visibleMonth.getFullYear()}-${String(visibleMonth.getMonth() + 1).padStart(2, "0")}-`)).length} scheduled</span>
            </div>
            <div className="calendar-month-actions">
              <div className="calendar-view-switch" role="group" aria-label="Calendar view">
                <button type="button" className={viewMode === "month" ? "active" : ""} aria-pressed={viewMode === "month"} onClick={() => setViewMode("month")}>Month</button>
                <button type="button" className={viewMode === "week" ? "active" : ""} aria-pressed={viewMode === "week"} onClick={() => setViewMode("week")}>Week</button>
              </div>
              <button type="button" onClick={showToday}>Today</button>
              <button type="button" aria-label={viewMode === "month" ? "Previous month" : "Previous week"} onClick={() => viewMode === "month" ? changeMonth(-1) : changeWeek(-1)}>‹</button>
              <button type="button" aria-label={viewMode === "month" ? "Next month" : "Next week"} onClick={() => viewMode === "month" ? changeMonth(1) : changeWeek(1)}>›</button>
            </div>
          </div>
          {viewMode === "month" ? <div className="calendar-grid">
            {WEEKDAYS.map((day) => <div className="calendar-weekday" key={day}>{day}</div>)}
            {monthDays.map((date) => {
              const key = dateKey(date);
              const dayTasks = tasksByDate[key] || [];
              const isCurrentMonth = date.getMonth() === visibleMonth.getMonth();
              return (
                <button
                  type="button"
                  key={key}
                  className={`calendar-day ${isCurrentMonth ? "" : "outside-month"} ${key === selectedDate ? "selected" : ""} ${key === todayKey ? "today" : ""}`}
                  onClick={() => handleDateSelect(date)}
                  aria-pressed={key === selectedDate}
                  aria-label={`${date.toDateString()}, ${dayTasks.length} tasks`}
                >
                  <span className="calendar-day-number">{date.getDate()}</span>
                  {dayTasks.length > 0 && (
                    <span className="calendar-day-tasks">
                      {dayTasks.slice(0, 2).map((task) => (
                        <span key={task.id} onClick={(event) => { event.stopPropagation(); handleTaskTap(task.id); }} role="button" tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); handleTaskTap(task.id); } }} draggable onDragStart={(event) => handleTaskDragStart(event, task.id)} onDragEnd={() => setDraggingTaskId(null)} className={`calendar-task-marker ${task.completed ? "completed" : ""} ${draggingTaskId === task.id ? "dragging" : ""} ${pendingTaskId === task.id ? "move-selected" : ""}`} title="Drag to another date">{task.task}</span>
                      ))}
                      {dayTasks.length > 2 && <small>+{dayTasks.length - 2} more</small>}
                    </span>
                  )}
                  {dayTasks.length > 0 && <span className="calendar-mobile-count">{dayTasks.length}</span>}
                </button>
              );
            })}
          </div> : <div className="calendar-week-grid">
            {weekDays.map((date) => {
              const key = dateKey(date);
              const dayTasks = tasksByDate[key] || [];
              return <button type="button" key={key} className={`calendar-week-day ${key === selectedDate ? "selected" : ""} ${key === todayKey ? "today" : ""}`} onClick={() => setSelectedDate(key)} onDragOver={handleDateDragOver} onDrop={(event) => handleDateDrop(event, date)} aria-pressed={key === selectedDate}>
                <span>{WEEKDAYS[date.getDay()]}</span><strong>{date.getDate()}</strong><small>{dayTasks.length} {dayTasks.length === 1 ? "task" : "tasks"}</small>
                <div className="calendar-week-task-list">{dayTasks.slice(0, 4).map((task) => <span key={task.id} draggable onDragStart={(event) => handleTaskDragStart(event, task.id)} onDragEnd={() => setDraggingTaskId(null)} className={`${task.completed ? "completed" : ""} ${draggingTaskId === task.id ? "dragging" : ""} ${pendingTaskId === task.id ? "move-selected" : ""}`} title="Drag to another date">{task.task}</span>)}{dayTasks.length > 4 && <small>+{dayTasks.length - 4} more</small>}</div>
              </button>;
            })}
          </div>}
          {pendingTaskId && <div className="calendar-move-hint" role="status">Task selected. Tap a destination date to move it. <button type="button" onClick={() => setPendingTaskId(null)}>Cancel</button></div>}
          <p className="calendar-legend"><span /> Open task <span className="completed-legend" /> Completed task</p>
        </section>

        <aside className="calendar-agenda">
          <p className="eyebrow">YOUR AGENDA</p>
          <h3>{selectedDateLabel}</h3>
          {selectedTasks.length > 0 ? (
            <div className="calendar-agenda-list">
              {selectedTasks.map((task) => (
                <div className={`calendar-agenda-task ${task.completed ? "completed" : ""} ${pendingTaskId === task.id ? "move-selected" : ""}`} key={task.id} onClick={() => handleTaskTap(task.id)} role="button" tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); handleTaskTap(task.id); } }} draggable onDragStart={(event) => handleTaskDragStart(event, task.id)} onDragEnd={() => setDraggingTaskId(null)} title="Drag this task onto another calendar date">
                  <span className="calendar-agenda-status">{task.completed ? "✓" : "○"}</span>
                  <div><strong>{task.task}</strong><small>{task.category || "Other"} · {(task.priority || "No priority").toLowerCase()} priority</small></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="calendar-agenda-empty"><span>✦</span><strong>Nothing scheduled</strong><p>This day is clear. Add a task with a due date to see it here.</p></div>
          )}
          <button type="button" className="primary-button calendar-open-tasks" onClick={onOpenTasks}>Open task manager</button>
        </aside>
      </div>
    </section>
  );
}

export default CalendarView;
