import { useMemo } from "react";

function localDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function TaskAnalytics({ tasks = [] }) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayKey = localDateKey(today);
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - 6);
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

  const stats = useMemo(() => {
    const completed = tasks.filter((task) => task.completed);
    const active = tasks.filter((task) => !task.completed);
    const overdue = active.filter((task) => task.dueDate && task.dueDate < todayKey);
    const dueToday = active.filter((task) => task.dueDate === todayKey);
    const completedOn = (task) => task.completedAt ? new Date(task.completedAt) : null;
    const completedToday = completed.filter((task) => {
      const date = completedOn(task);
      return date && localDateKey(date) === todayKey;
    }).length;
    const completedThisWeek = completed.filter((task) => {
      const date = completedOn(task);
      return date && date >= weekStart && date <= new Date(today.getTime() + 86400000);
    }).length;
    const completedThisMonth = completed.filter((task) => {
      const date = completedOn(task);
      return date && date >= monthStart && date <= new Date(today.getTime() + 86400000);
    }).length;
    const week = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(weekStart);
      date.setDate(weekStart.getDate() + index);
      const key = localDateKey(date);
      return {
        key,
        label: date.toLocaleDateString(undefined, { weekday: "short" }),
        count: completed.filter((task) => task.completedAt && localDateKey(new Date(task.completedAt)) === key).length,
      };
    });
    const categories = [...new Set(tasks.map((task) => task.category || "Other"))].map((category) => ({
      name: category,
      total: tasks.filter((task) => (task.category || "Other") === category).length,
      completed: tasks.filter((task) => task.completed && (task.category || "Other") === category).length,
    })).sort((a, b) => b.total - a.total);
    return {
      total: tasks.length, completed: completed.length, active: active.length,
      overdue: overdue.length, dueToday: dueToday.length,
      rate: tasks.length ? Math.round((completed.length / tasks.length) * 100) : 0,
      completedToday, completedThisWeek, completedThisMonth, week, categories,
    };
  }, [tasks, todayKey, weekStart.getTime(), monthStart.getTime()]);

  const maxDaily = Math.max(1, ...stats.week.map((day) => day.count));
  return (
    <main className="task-analytics-page">
      <header className="task-analytics-heading">
        <div><p className="eyebrow">YOUR MOMENTUM</p><h2>Productivity</h2><p>See what you've completed and what needs your attention.</p></div>
      </header>
      <section className="analytics-stat-grid" aria-label="Task statistics">
        <article className="analytics-stat-card"><span>Total tasks</span><strong>{stats.total}</strong><small>All tasks</small></article>
        <article className="analytics-stat-card"><span>Completed</span><strong>{stats.completed}</strong><small>{stats.completedToday} completed today</small></article>
        <article className="analytics-stat-card"><span>In progress</span><strong>{stats.active}</strong><small>{stats.dueToday} due today</small></article>
        <article className="analytics-stat-card"><span>Overdue</span><strong>{stats.overdue}</strong><small>Need attention</small></article>
      </section>
      <section className="analytics-panel">
        <div className="analytics-panel-heading"><div><p className="eyebrow">CONSISTENCY</p><h3>Completion rate</h3></div><strong>{stats.rate}%</strong></div>
        <div className="analytics-progress-track" role="progressbar" aria-label="Overall task completion rate" aria-valuemin="0" aria-valuemax="100" aria-valuenow={stats.rate}><span style={{ width: `${stats.rate}%` }} /></div>
        <div className="analytics-period-stats"><div><strong>{stats.completedToday}</strong><span>Today</span></div><div><strong>{stats.completedThisWeek}</strong><span>Last 7 days</span></div><div><strong>{stats.completedThisMonth}</strong><span>This month</span></div></div>
      </section>
      <section className="analytics-panel">
        <div className="analytics-panel-heading"><div><p className="eyebrow">LAST 7 DAYS</p><h3>Daily completions</h3></div><span>{stats.completedThisWeek} tasks</span></div>
        <div className="analytics-week-chart" role="img" aria-label={stats.week.map((day) => `${day.label}: ${day.count} completed`).join(", ")}>
          {stats.week.map((day) => <div className="analytics-chart-day" key={day.key}><strong>{day.count || ""}</strong><div className="analytics-chart-track"><span style={{ height: `${Math.max(day.count ? 8 : 2, (day.count / maxDaily) * 100)}%` }} /></div><small>{day.label}</small></div>)}
        </div>
      </section>
      <section className="analytics-panel">
        <div className="analytics-panel-heading"><div><p className="eyebrow">WHERE YOUR TIME GOES</p><h3>By category</h3></div></div>
        {stats.categories.length ? <div className="analytics-category-list">{stats.categories.map((category) => <div className="analytics-category" key={category.name}><div><strong>{category.name}</strong><span>{category.completed}/{category.total} completed</span></div><div className="analytics-progress-track"><span style={{ width: `${category.total ? (category.completed / category.total) * 100 : 0}%` }} /></div></div>)}</div> : <p className="analytics-empty">Add tasks to see your category breakdown.</p>}
        <p className="analytics-data-note">Daily and monthly completion trends use completion dates recorded from now on. Older completed tasks without a completion date are included in overall totals but not historical charts.</p>
      </section>
    </main>
  );
}

export default TaskAnalytics;
