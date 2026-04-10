import { BiPin } from "react-icons/bi";
import { LuClock3 } from "react-icons/lu";
import { Link } from "react-router-dom";

// TODO: Replace with real data from API
const recentNotes = [
  {
    id: "1",
    title: "Meeting notes — Q2 planning",
    updated: "2 hours ago",
    preview: "Discussed roadmap priorities and team capacity...",
  },
  {
    id: "2",
    title: "Book summary: Deep Work",
    updated: "Yesterday",
    preview: "Key insight: deep work is becoming increasingly rare...",
  },
  {
    id: "3",
    title: "Project ideas",
    updated: "3 days ago",
    preview: "1. CLI tool for note syncing\n2. Browser extension...",
  },
  {
    id: "4",
    title: "Weekly review",
    updated: "1 week ago",
    preview: "What went well: shipped the auth module...",
  },
  {
    id: "5",
    title: "Travel plans",
    updated: "2 weeks ago",
    preview: "Looking into flights and accommodations for Japan trip...",
  },
  {
    id: "6",
    title: "Recipe: Chocolate chip cookies",
    updated: "1 month ago",
    preview: "Ingredients:\n- 2 cups flour\n- 1 cup sugar...",
  },
  {
    id: "7",
    title: "Ideas for blog posts",
    updated: "2 months ago",
    preview: "1. How to build a note-taking app\n2. Benefits of spaced repetition...",
  },
  {
    id: "8",
    title: "Workouts",
    updated: "3 months ago",
    preview: "Monday: Upper body strength training\nTuesday: Cardio and core...",
  },
  {
    id: "9",
    title: "Books to read",
    updated: "6 months ago",
    preview: "1. Atomic Habits by James Clear\n2. The Pragmatic Programmer...",
  },
  {
    id: "10",
    title: "Movie watchlist",
    updated: "1 year ago",
    preview: "1. Inception\n2. The Matrix\n3. Interstellar...",
  },
];

// TODO: Replace with real pinned notes from API
const pinnedNotes = recentNotes.slice(0, 3);

// TODO: Replace with real stats from API
const stats = [
  { label: "Written", value: 10 },
  { label: "Edited", value: 34 },
  { label: "Tagged", value: 56 },
  { label: "Streak", value: "3 days" },
];

// TODO: Replace with real shortcuts
const shortcuts = [
  { action: "New note", keys: "ctrl + N" },
  { action: "Search", keys: "ctrl + F" },
];

export default function Dashboard() {
  return (
    <div className="flex flex-col lg:flex-row">
      <div className="flex-1 lg:pr-6">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h1 className="font-serif text-3xl font-bold">All notes</h1>
            <span className="font-mono text-xs text-muted">{recentNotes.length} notes</span>
          </div>

          <div className="space-y-2">
            {recentNotes.map((note) => (
              <Link
                to={`/notes/edit/${note.id}`}
                key={note.id}
                className="group block p-4 rounded-xl bg-primary/3 border hover:border-secondary/40 hover:shadow-sm transition-all cursor-pointer"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="font-semibold truncate group-hover:text-secondary transition-colors">
                      {note.title}
                    </h3>
                    <p className="font-mono text-xs text-muted line-clamp-1">{note.preview}</p>
                  </div>
                  <span className="text-xs text-muted shrink-0">{note.updated}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <aside className="w-full mt-10 border-t pt-6 lg:mt-0 lg:border-t-0 lg:pt-0 lg:w-72 lg:shrink-0 lg:sticky lg:top-20 lg:h-[calc(100vh-7rem)] lg:overflow-y-auto lg:border-l lg:px-5 lg:pb-6 lg:-mr-5">
        <p className="font-mono text-xs text-muted uppercase tracking-wider mb-4">— Quick access</p>
        <div className="mb-6">
          <p className="font-mono text-xs text-muted mb-2 flex items-center gap-1">
            <BiPin /> Pinned
          </p>
          <div className="p-3 rounded-lg border border-dashed">
            {pinnedNotes.length > 0 ? (
              pinnedNotes.map(({ id, title, updated }) => (
                <NoteQuickLink key={id} id={id} title={title} updated={updated} />
              ))
            ) : (
              <p className="font-mono text-xs text-center text-muted">No pinned notes yet</p>
            )}
          </div>
        </div>

        <div className="mb-6">
          <p className="font-mono text-xs text-muted mb-2 flex items-center gap-1">
            <LuClock3 /> Recent
          </p>
          <div className="p-3 rounded-lg border border-dashed">
            {recentNotes.length > 0 ? (
              recentNotes
                .slice(0, Math.min(recentNotes.length, 3))
                .map(({ id, title, updated }) => (
                  <NoteQuickLink key={id} id={id} title={title} updated={updated} />
                ))
            ) : (
              <p className="font-mono text-xs text-center text-muted">No recent notes</p>
            )}
          </div>
        </div>

        <div className="rounded-xl border bg-primary/3 p-4">
          <p className="font-mono text-xs text-muted uppercase tracking-wider mb-3">This week</p>
          <div className="grid grid-cols-2 gap-3">
            {stats.map((s) => (
              <div key={s.label}>
                <p className="font-serif text-xl font-bold">{s.value}</p>
                <p className="font-mono text-xs text-muted">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <p className="font-mono text-xs text-muted uppercase tracking-wider mb-3">— Shortcuts</p>
          <div className="space-y-2">
            {shortcuts.map((s) => (
              <div key={s.action} className="flex items-center gap-2">
                <span className="font-mono text-xs">{s.action}</span>
                <kbd className="font-mono text-xs text-muted bg-primary/3 px-2 py-0.5 rounded border">
                  {s.keys}
                </kbd>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}

function NoteQuickLink({ id, title, updated }: { id: string; title: string; updated: string }) {
  return (
    <Link
      to={`/notes/edit/${id}`}
      className="block w-full text-left px-3 py-2 rounded-lg hover:bg-primary/5 transition-colors"
    >
      <p className="font-mono text-xs truncate">{title}</p>
      <p className="font-mono text-xs text-muted">{updated}</p>
    </Link>
  );
}
