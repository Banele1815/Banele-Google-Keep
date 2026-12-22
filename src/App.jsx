import { useEffect, useMemo, useState } from "react";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import NoteComposer from "./components/NoteComposer";
import NoteModal from "./components/NoteModal";
import NotesGrid from "./components/NotesGrid";
import Dashboard from "./components/Dashboard";
import AIWorkspace from "./components/AIWorkspace";
import TaskManager from "./components/TaskManager";
import CalendarView from "./components/CalendarView";
import TaskAnalytics from "./components/TaskAnalytics";
import NotificationCenter from "./components/NotificationCenter";
import DailyPlanner from "./components/DailyPlanner";

const STORAGE_KEY = "keep-clone-notes-v1";
const THEME_KEY = "keep-clone-theme";
const TASKS_STORAGE_KEY = "focusflow-tasks-v1";

function normalizeTags(tags) {
  if (!Array.isArray(tags)) return [];
  return [...new Set(tags.map((tag) => String(tag).trim().toLowerCase()))]
    .filter(Boolean)
    .slice(0, 5);
}

function loadNotes() {
  try {
    const storedNotes = localStorage.getItem(STORAGE_KEY);
    const parsedNotes = storedNotes ? JSON.parse(storedNotes) : [];
    if (!Array.isArray(parsedNotes)) return [];
    return parsedNotes.map((note) => ({
      ...note,
      color: note.color ?? "default",
      pinned: Boolean(note.pinned),
      tags: normalizeTags(note.tags),
      reminderAt: note.reminderAt ?? "",
    }));
  } catch (error) {
    console.error("Unable to load notes:", error);
    return [];
  }
}

function loadTasks() {
  try {
    const storedTasks = localStorage.getItem(TASKS_STORAGE_KEY);
    const parsedTasks = storedTasks ? JSON.parse(storedTasks) : [];
    if (!Array.isArray(parsedTasks)) return [];
    return parsedTasks.filter((task) => task && typeof task.id === "string" && typeof task.task === "string");
  } catch (error) {
    console.error("Unable to load tasks:", error);
    return [];
  }
}

function loadTheme() {
  try {
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme === "light" || savedTheme === "dark") return savedTheme;
  } catch (error) {
    console.warn("Unable to load the saved theme:", error);
  }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function App() {
  const [notes, setNotes] = useState(loadNotes);
  const [tasks, setTasks] = useState(loadTasks);
  const [currentView, setCurrentView] = useState("dashboard");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTag, setSelectedTag] = useState("");
  const [editingNote, setEditingNote] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [theme, setTheme] = useState(loadTheme);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isListView, setIsListView] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  function handleAddTasks(actionItems, sourceText) {
    const sourceId = typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `note-${Date.now()}`;
    const firstLine = String(sourceText || "").split("\n").map((line) => line.trim()).find(Boolean) || "AI notes";
    const sourceTitle = firstLine.slice(0, 70);
    const sourceNote = {
      id: sourceId,
      title: sourceTitle,
      text: String(sourceText || "").trim(),
      color: "default",
      tags: ["ai-generated"],
      reminderAt: "",
      archived: false,
      deleted: false,
      pinned: false,
      createdAt: new Date().toISOString(),
    };
    setNotes((currentNotes) => [sourceNote, ...currentNotes]);

    const newTasks = actionItems
      .filter((item) => item && typeof item.task === "string" && item.task.trim())
      .map((item) => ({
        id: typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `task-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        task: item.task.trim(),
        owner: item.owner || "",
        dueDate: item.dueDate || "",
        priority: ["high", "medium", "low"].includes(item.priority) ? item.priority : "",
        completed: false,
        source: "AI Assistant",
        sourceNoteId: sourceId,
        sourceNoteTitle: sourceTitle,
        createdAt: new Date().toISOString(),
      }));
    if (newTasks.length) {
      setTasks((currentTasks) => [...newTasks, ...currentTasks]);
      setCurrentView("tasks");
    }
  }

  function handleSaveNote({ title, text, color, tags, reminderAt }) {
    const cleanTitle = title.trim();
    const cleanText = text.trim();
    const cleanTags = normalizeTags(tags);
    const cleanColor = color || "default";
    const reminderDate = reminderAt ? new Date(reminderAt) : null;
    const cleanReminder = reminderDate && !Number.isNaN(reminderDate.getTime()) ? reminderDate.toISOString() : "";

    if (!cleanTitle && !cleanText) {
      setEditingNote(null);
      setIsModalOpen(false);
      return;
    }

    if (editingNote) {
      setNotes((currentNotes) => currentNotes.map((note) =>
        note.id === editingNote.id
          ? { ...note, title: cleanTitle, text: cleanText, color: cleanColor, tags: cleanTags, reminderAt: cleanReminder }
          : note,
      ));
    } else {
      const newNote = {
        id: typeof crypto.randomUUID === "function" ? crypto.randomUUID() : Date.now().toString(),
        title: cleanTitle,
        text: cleanText,
        color: cleanColor,
        tags: cleanTags,
        reminderAt: cleanReminder,
        archived: false,
        deleted: false,
        pinned: false,
        createdAt: new Date().toISOString(),
      };
      setNotes((currentNotes) => [newNote, ...currentNotes]);
    }
    setEditingNote(null);
    setIsModalOpen(false);
  }

  function handleEdit(note) {
    setEditingNote(note);
    setIsModalOpen(true);
  }

  function handleDelete(noteId) {
    setNotes((currentNotes) => currentNotes.map((note) => note.id === noteId ? { ...note, deleted: true } : note));
  }

  function handleArchive(noteId) {
    setNotes((currentNotes) => currentNotes.map((note) => note.id === noteId ? { ...note, archived: !note.archived } : note));
  }

  function handleRestore(noteId) {
    setNotes((currentNotes) => currentNotes.map((note) => note.id === noteId ? { ...note, deleted: false, archived: false } : note));
  }

  function handleDeleteForever(noteId) {
    const confirmed = window.confirm("Delete this note forever? This cannot be undone.");
    if (!confirmed) return;
    setNotes((currentNotes) => currentNotes.filter((note) => note.id !== noteId));
  }

  function handleTogglePin(noteId) {
    setNotes((currentNotes) => currentNotes.map((note) => note.id === noteId ? { ...note, pinned: !note.pinned } : note));
  }

  function handleViewChange(view) {
    setCurrentView(view);
    setSelectedTag("");
    setIsMobileMenuOpen(false);
  }

  const availableTags = useMemo(
    () => [...new Set(notes.filter((note) => !note.deleted).flatMap((note) => normalizeTags(note.tags)))].sort((a, b) => a.localeCompare(b)),
    [notes],
  );

  const visibleNotes = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return notes
      .filter((note) => {
        if (currentView === "bin") return note.deleted;
        if (currentView === "archive") return note.archived && !note.deleted;
        if (currentView === "reminders") return Boolean(note.reminderAt) && !note.deleted && !note.archived;
        if (currentView === "labels") return normalizeTags(note.tags).length > 0 && !note.deleted && !note.archived;
        return !note.archived && !note.deleted;
      })
      .filter((note) => {
        if (!term) return true;
        return [note.title ?? "", note.text ?? "", ...normalizeTags(note.tags)].join(" ").toLowerCase().includes(term);
      })
      .filter((note) => selectedTag ? normalizeTags(note.tags).includes(selectedTag) : true)
      .sort((first, second) => {
        if (currentView === "reminders") return new Date(first.reminderAt) - new Date(second.reminderAt);
        const pinDifference = Number(second.pinned) - Number(first.pinned);
        if (pinDifference !== 0) return pinDifference;
        return new Date(second.createdAt ?? 0) - new Date(first.createdAt ?? 0);
      });
  }, [currentView, notes, searchTerm, selectedTag]);

  return (
    <div className="app-container">
      <Sidebar currentView={currentView} onViewChange={handleViewChange} isOpen={isMobileMenuOpen} />
      {isMobileMenuOpen && <button type="button" className="mobile-nav-backdrop" aria-label="Close navigation menu" onClick={() => setIsMobileMenuOpen(false)} />}
      <main className="main-content">
        <Header
          currentView={currentView}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          theme={theme}
          onThemeToggle={() => setTheme((currentTheme) => currentTheme === "dark" ? "light" : "dark")}
          onMenuToggle={() => setIsMobileMenuOpen((open) => !open)}
          isMobileMenuOpen={isMobileMenuOpen}
          isListView={isListView}
          onListViewToggle={() => setIsListView((current) => !current)}
          onNavigate={handleViewChange}
        />
        {currentView === "dashboard" ? (
          <Dashboard
            notes={notes}
            tasks={tasks}
            isListView={isListView}
            onOpenTasks={() => handleViewChange("tasks")}
            onOpenNotes={() => handleViewChange("notes")}
            onOpenAI={() => handleViewChange("ai")}
            onCreateNote={() => { setEditingNote(null); setIsModalOpen(true); }}
          />
        ) : currentView === "ai" ? (
          <AIWorkspace onAddTasks={handleAddTasks} />
        ) : currentView === "tasks" ? (
          <TaskManager tasks={tasks} onTasksChange={setTasks} notes={notes} onOpenSourceNote={(note) => handleEdit(note)} />
        ) : currentView === "planner" ? (
          <DailyPlanner tasks={tasks} onTasksChange={setTasks} onOpenTasks={() => handleViewChange("tasks")} />
        ) : currentView === "notifications" ? (
          <NotificationCenter tasks={tasks} />
        ) : currentView === "analytics" ? (
          <TaskAnalytics tasks={tasks} />
        ) : currentView === "calendar" ? (
          <CalendarView tasks={tasks} onTasksChange={setTasks} onOpenTasks={() => handleViewChange("tasks")} />
        ) : (
          <>
            {currentView === "notes" && (
              <NoteComposer onOpen={() => { setEditingNote(null); setIsModalOpen(true); }} />
            )}
            {availableTags.length > 0 && currentView !== "bin" && (
              <section className="tag-filter-bar" aria-label="Filter notes by tag">
                <span className="tag-filter-label">Categories</span>
                <button type="button" className={`tag-filter ${selectedTag === "" ? "active" : ""}`} onClick={() => setSelectedTag("")}>All</button>
                {availableTags.map((tag) => (
                  <button key={tag} type="button" className={`tag-filter ${selectedTag === tag ? "active" : ""}`} onClick={() => setSelectedTag(tag)}>#{tag}</button>
                ))}
              </section>
            )}
            <section className="notes-container">
              <NotesGrid
                notes={visibleNotes}
                currentView={currentView}
                isListView={isListView}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onArchive={handleArchive}
                onRestore={handleRestore}
                onDeleteForever={handleDeleteForever}
                onTogglePin={handleTogglePin}
                onTagSelect={setSelectedTag}
              />
            </section>
          </>
        )}
      </main>
      <NoteModal
        isOpen={isModalOpen}
        editingNote={editingNote}
        onSave={handleSaveNote}
        onClose={() => { setEditingNote(null); setIsModalOpen(false); }}
      />
    </div>
  );
}

export default App;
