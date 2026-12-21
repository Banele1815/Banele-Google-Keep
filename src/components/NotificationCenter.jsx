import { useEffect, useState } from "react";

const SETTINGS_KEY = "focusflow-notification-settings-v1";
const SENT_KEY = "focusflow-sent-reminders-v1";

function readSettings() {
  try {
    const value = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
    return { enabled: Boolean(value.enabled) };
  } catch {
    return { enabled: false };
  }
}

function readSent() {
  try {
    const value = JSON.parse(localStorage.getItem(SENT_KEY) || "[]");
    return new Set(Array.isArray(value) ? value : []);
  } catch {
    return new Set();
  }
}

function NotificationCenter({ tasks = [] }) {
  const [settings, setSettings] = useState(readSettings);
  const [permission, setPermission] = useState(
    typeof Notification === "undefined" ? "unsupported" : Notification.permission,
  );
  const [status, setStatus] = useState("");

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    if (!settings.enabled || permission !== "granted" || typeof Notification === "undefined") return undefined;

    const checkReminders = () => {
      const now = Date.now();
      const sent = readSent();
      let changed = false;

      tasks.forEach((task) => {
        if (!task || task.completed || !task.reminderAt) return;
        const reminderKey = `${task.id}:${task.reminderAt}`;
        if (sent.has(reminderKey)) return;
        const reminderTime = new Date(task.reminderAt).getTime();
        if (!Number.isFinite(reminderTime) || reminderTime > now || reminderTime < now - 60000) return;

        const notification = new Notification("FocusFlow reminder", {
          body: task.task || "You have a task reminder.",
          tag: `focusflow-task-${task.id}`,
          icon: "/favicon.ico",
        });
        notification.onclick = () => {
          window.focus();
          notification.close();
        };
        sent.add(reminderKey);
        changed = true;
      });

      if (changed) localStorage.setItem(SENT_KEY, JSON.stringify([...sent]));
    };

    checkReminders();
    const intervalId = window.setInterval(checkReminders, 15000);
    return () => window.clearInterval(intervalId);
  }, [settings.enabled, permission, tasks]);

  async function enableNotifications() {
    if (typeof Notification === "undefined") {
      setStatus("This browser does not support notifications.");
      return;
    }
    if (!window.isSecureContext) {
      setStatus("Notifications require HTTPS or localhost.");
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result === "granted") {
        setSettings({ enabled: true });
        setStatus("Notifications are enabled on this device.");
      } else if (result === "denied") {
        setSettings({ enabled: false });
        setStatus("Permission was blocked. Change this site’s notification permission in your browser settings.");
      } else {
        setStatus("Permission was not granted. You can enable it later.");
      }
    } catch {
      setStatus("Unable to request notification permission in this browser.");
    }
  }

  function disableNotifications() {
    setSettings({ enabled: false });
    setStatus("Task notifications are paused.");
  }

  const scheduledCount = tasks.filter((task) => !task.completed && task.reminderAt && Number.isFinite(new Date(task.reminderAt).getTime())).length;

  return (
    <section className="notification-center" aria-labelledby="notification-center-title">
      <div className="notification-center-copy">
        <p className="eyebrow">STAY ON TRACK</p>
        <h3 id="notification-center-title">Task notifications</h3>
        <p>Get a browser notification when a task reminder is due. Keep FocusFlow open for reminders to be checked.</p>
        <small>{scheduledCount} active task reminder{scheduledCount === 1 ? "" : "s"} scheduled on this device.</small>
      </div>
      <div className="notification-center-actions">
        {settings.enabled && permission === "granted" ? (
          <button type="button" className="notification-toggle is-enabled" onClick={disableNotifications}>Pause notifications</button>
        ) : (
          <button type="button" className="notification-toggle" onClick={enableNotifications}>Enable notifications</button>
        )}
        <span className="notification-permission-status">
          {permission === "granted" && settings.enabled ? "Enabled" : permission === "denied" ? "Blocked in browser" : permission === "unsupported" ? "Not supported" : "Not enabled"}
        </span>
      </div>
      {status && <p className="notification-status-message" role="status">{status}</p>}
      <p className="notification-disclaimer">Notifications are device- and browser-specific. They do not arrive while the browser is fully closed in this version.</p>
    </section>
  );
}

export default NotificationCenter;
