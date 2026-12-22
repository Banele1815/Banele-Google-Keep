import { useState } from "react";

const viewTitles = {
  dashboard: "Overview",
  notes: "Keep",
  reminders: "Reminders",
  labels: "Labels",
  archive: "Archive",
  bin: "Bin",
  planner: "Daily Planner",
  ai: "AI Assistant",
  tasks: "Task Manager",
  calendar: "Calendar",
  analytics: "Productivity",
  notifications: "Notifications",
};

const appLinks = [
  ["dashboard", "Overview", "⌂"],
  ["notes", "Notes", "▤"],
  ["tasks", "Task Manager", "☑"],
  ["calendar", "Calendar", "▦"],
  ["planner", "Daily Planner", "◷"],
  ["analytics", "Productivity", "▥"],
  ["ai", "AI Assistant", "✦"],
  ["notifications", "Notifications", "♧"],
];

function Header({
  currentView,
  searchTerm,
  onSearchChange,
  theme,
  onThemeToggle,
  onMenuToggle,
  isMobileMenuOpen,
  isListView,
  onListViewToggle,
  onNavigate,
}) {
  const [openMenu, setOpenMenu] = useState("");

  const nextThemeLabel =
    theme === "dark" ? "Enable light mode" : "Enable dark mode";

  function toggleMenu(menu) {
    setOpenMenu((current) => current === menu ? "" : menu);
  }

  function navigate(view) {
    onNavigate(view);
    setOpenMenu("");
  }

  return (
    <header className="app-header">
      <div className="header-left">
        <button type="button" className="mobile-menu-button" onClick={onMenuToggle} aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={isMobileMenuOpen} aria-controls="focusflow-sidebar">
          <span aria-hidden="true">{isMobileMenuOpen ? "×" : "☰"}</span>
        </button>
        <img
          src="/assets/google-keep-icon.png"
          alt="Google Keep"
          className="keep-logo"
        />
        <h1>{viewTitles[currentView] ?? "FocusFlow"}</h1>
      </div>

      <label className="search-wrapper">
        <img src="/assets/search-icon.png" alt="" className="search-icon" />
        <span className="sr-only">Search notes</span>
        <input
          type="search"
          className="search-input"
          placeholder="Search notes and tags"
          value={searchTerm}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </label>

      <div className="header-actions">
        <button
          type="button"
          className="icon-button secondary-action"
          title="Refresh"
          aria-label="Refresh notes"
          onClick={() => window.location.reload()}
        >
          <img src="/assets/refresh-icon.png" alt="" />
        </button>

        {["dashboard", "notes", "reminders", "labels", "archive", "bin"].includes(currentView) && (
        <button
          type="button"
          className={`icon-button secondary-action ${isListView ? "is-active" : ""}`}
          title={isListView ? "Switch to grid view" : "Switch to list view"}
          aria-label={isListView ? "Switch to grid view" : "Switch to list view"}
          aria-pressed={isListView}
          onClick={onListViewToggle}
        >
          <img src="/assets/list-view-icon.png" alt="" />
        </button>
        )}

        <button
          type="button"
          className="icon-button theme-toggle"
          title={nextThemeLabel}
          aria-label={nextThemeLabel}
          onClick={onThemeToggle}
        >
          <span aria-hidden="true">{theme === "dark" ? "☀️" : "🌙"}</span>
        </button>

        <div className="header-menu-anchor">
          <button
            type="button"
            className="icon-button secondary-action"
            title="Settings"
            aria-label="Settings"
            aria-expanded={openMenu === "settings"}
            aria-controls="header-settings-menu"
            onClick={() => toggleMenu("settings")}
          >
            <img src="/assets/settings-icon.png" alt="" />
          </button>
          {openMenu === "settings" && (
            <div className="header-popover settings-popover" id="header-settings-menu" role="dialog" aria-label="Settings">
              <strong>Settings</strong>
              <p>Personalise your FocusFlow workspace.</p>
              <button type="button" onClick={() => { onThemeToggle(); setOpenMenu(""); }}>
                <span aria-hidden="true">{theme === "dark" ? "☀️" : "🌙"}</span>
                Switch to {theme === "dark" ? "light" : "dark"} mode
              </button>
              <button type="button" onClick={() => navigate("notifications")}>
                <span aria-hidden="true">♧</span>
                Notification settings
              </button>
            </div>
          )}
        </div>

        <div className="header-menu-anchor">
          <button
            type="button"
            className="icon-button secondary-action"
            title="FocusFlow apps"
            aria-label="Open FocusFlow apps"
            aria-expanded={openMenu === "apps"}
            aria-controls="header-apps-menu"
            onClick={() => toggleMenu("apps")}
          >
            <img src="/assets/google-apps-icon.png" alt="" />
          </button>
          {openMenu === "apps" && (
            <div className="header-popover apps-popover" id="header-apps-menu" role="menu" aria-label="FocusFlow apps">
              <strong>FocusFlow apps</strong>
              <div className="header-app-links">
                {appLinks.map(([view, label, icon]) => (
                  <button type="button" role="menuitem" key={view} onClick={() => navigate(view)}>
                    <span aria-hidden="true">{icon}</span>
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="header-menu-anchor">
          <button
            type="button"
            className="profile-button"
            title="Profile and workspace"
            aria-label="Profile and workspace"
            aria-expanded={openMenu === "profile"}
            aria-controls="header-profile-menu"
            onClick={() => toggleMenu("profile")}
          >
            B
          </button>
          {openMenu === "profile" && (
            <div className="header-popover profile-popover" id="header-profile-menu" role="dialog" aria-label="Profile and workspace">
              <div className="profile-summary">
                <span className="profile-avatar" aria-hidden="true">B</span>
                <div><strong>Local workspace</strong><small>FocusFlow</small></div>
              </div>
              <p>Your notes, tasks and preferences are saved in this browser on this device.</p>
              <button type="button" onClick={() => navigate("dashboard")}>Back to overview</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
