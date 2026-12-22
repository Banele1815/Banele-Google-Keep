import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const viewTitles = {
  dashboard: "Overview", notes: "Keep", reminders: "Reminders", labels: "Labels",
  archive: "Archive", bin: "Bin", planner: "Daily Planner", ai: "AI Assistant",
  tasks: "Task Manager", calendar: "Calendar", analytics: "Productivity",
  notifications: "Notifications",
};

const appLinks = [
  ["dashboard", "Overview", "⌂"], ["notes", "Notes", "▤"],
  ["tasks", "Task Manager", "☑"], ["calendar", "Calendar", "▦"],
  ["planner", "Daily Planner", "◷"], ["analytics", "Productivity", "▥"],
  ["ai", "AI Assistant", "✦"], ["notifications", "Notifications", "♧"],
];

function Header({ currentView, searchTerm, onSearchChange, theme, onThemeToggle,
  onMenuToggle, isMobileMenuOpen, isListView, onListViewToggle, onNavigate }) {
  const [openMenu, setOpenMenu] = useState("");
  const nextThemeLabel = theme === "dark" ? "Enable light mode" : "Enable dark mode";

  useEffect(() => {
    if (!openMenu) return undefined;
    function handleKeyDown(event) {
      if (event.key === "Escape") setOpenMenu("");
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [openMenu]);

  function toggleMenu(menu) {
    setOpenMenu((current) => current === menu ? "" : menu);
  }
  function navigate(view) {
    onNavigate(view);
    setOpenMenu("");
  }

  const menuContent = openMenu ? createPortal(
    <div className="header-menu-portal" onClick={() => setOpenMenu("")}>
      <section className="header-portal-panel" onClick={(event) => event.stopPropagation()}
        role="dialog" aria-modal="true"
        aria-label={openMenu === "apps" ? "FocusFlow apps" : openMenu === "settings" ? "Settings" : "Profile and workspace"}>
        <button type="button" className="header-portal-close" aria-label="Close menu" onClick={() => setOpenMenu("")}>×</button>
        {openMenu === "settings" && <>
          <strong>Settings</strong>
          <p>Personalise your FocusFlow workspace.</p>
          <button type="button" onClick={() => { onThemeToggle(); setOpenMenu(""); }}>
            <span aria-hidden="true">{theme === "dark" ? "☀️" : "🌙"}</span>
            Switch to {theme === "dark" ? "light" : "dark"} mode
          </button>
          <button type="button" onClick={() => navigate("notifications")}><span aria-hidden="true">♧</span>Notification settings</button>
        </>}
        {openMenu === "apps" && <>
          <strong>FocusFlow apps</strong>
          <div className="header-app-links">
            {appLinks.map(([view, label, icon]) => (
              <button type="button" key={view} onClick={() => navigate(view)}>
                <span aria-hidden="true">{icon}</span>{label}
              </button>
            ))}
          </div>
        </>}
        {openMenu === "profile" && <>
          <div className="profile-summary">
            <span className="profile-avatar" aria-hidden="true">B</span>
            <div><strong>Local workspace</strong><small>FocusFlow</small></div>
          </div>
          <p>Your notes, tasks and preferences are saved in this browser on this device.</p>
          <button type="button" onClick={() => navigate("dashboard")}>Back to overview</button>
        </>}
      </section>
    </div>,
    document.body
  ) : null;

  return (
    <>
      <header className="app-header">
        <div className="header-left">
          <button type="button" className="mobile-menu-button" onClick={onMenuToggle}
            aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isMobileMenuOpen} aria-controls="focusflow-sidebar">
            <span aria-hidden="true">{isMobileMenuOpen ? "×" : "☰"}</span>
          </button>
          <img src="/assets/google-keep-icon.png" alt="Google Keep" className="keep-logo" />
          <h1>{viewTitles[currentView] ?? "FocusFlow"}</h1>
        </div>
        <label className="search-wrapper">
          <img src="/assets/search-icon.png" alt="" className="search-icon" />
          <span className="sr-only">Search notes</span>
          <input type="search" className="search-input" placeholder="Search notes and tags"
            value={searchTerm} onChange={(event) => onSearchChange(event.target.value)} />
        </label>
        <div className="header-actions">
          <button type="button" className="icon-button secondary-action" title="Refresh"
            aria-label="Refresh notes" onClick={() => window.location.reload()}>
            <img src="/assets/refresh-icon.png" alt="" />
          </button>
          {["dashboard", "notes", "reminders", "labels", "archive", "bin"].includes(currentView) && (
            <button type="button" className={`icon-button secondary-action ${isListView ? "is-active" : ""}`}
              title={isListView ? "Switch to grid view" : "Switch to list view"}
              aria-label={isListView ? "Switch to grid view" : "Switch to list view"}
              aria-pressed={isListView} onClick={onListViewToggle}>
              <img src="/assets/list-view-icon.png" alt="" />
            </button>
          )}
          <button type="button" className="icon-button theme-toggle" title={nextThemeLabel}
            aria-label={nextThemeLabel} onClick={onThemeToggle}>
            <span aria-hidden="true">{theme === "dark" ? "☀️" : "🌙"}</span>
          </button>
          <button type="button" className="icon-button secondary-action" title="Settings"
            aria-label="Settings" aria-expanded={openMenu === "settings"}
            onClick={() => toggleMenu("settings")}>
            <img src="/assets/settings-icon.png" alt="" />
          </button>
          <button type="button" className="icon-button secondary-action" title="FocusFlow apps"
            aria-label="Open FocusFlow apps" aria-expanded={openMenu === "apps"}
            onClick={() => toggleMenu("apps")}>
            <img src="/assets/google-apps-icon.png" alt="" />
          </button>
          <button type="button" className="profile-button" title="Profile and workspace"
            aria-label="Profile and workspace" aria-expanded={openMenu === "profile"}
            onClick={() => toggleMenu("profile")}>B</button>
        </div>
      </header>
      {menuContent}
    </>
  );
}

export default Header;
