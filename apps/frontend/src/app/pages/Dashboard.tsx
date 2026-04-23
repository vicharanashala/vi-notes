import { useState, useEffect, useCallback } from "react";
import { BiSolidStar } from "react-icons/bi";
import { HiMagnifyingGlass } from "react-icons/hi2";
import { useDebounce } from "@/hooks/useDebounce";
import { apiFetch } from "@/lib/apiFetch";
import { NoteCard } from "@/ui/NoteCard";
import type { Note } from "@/types/notes";
import { cn } from "@/utils/cn";
import { Button } from "@/ui/Button";
import CreateNewNoteButton from "@/components/CreateNewNoteButton";

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface NotesResponse {
  notes: Note[];
  pagination: PaginationMeta;
  totalNotes: number;
  totalFavorites: number;
}

type SortField = "updatedAt" | "createdAt" | "title" | "wordCount";
type SortOrder = "asc" | "desc";
type ActiveFilter = "all" | "favorites";

export default function Dashboard() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [totalNotes, setTotalNotes] = useState(0);
  const [totalFavorites, setTotalFavorites] = useState(0);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortField>("updatedAt");
  const [order, setOrder] = useState<SortOrder>("desc");
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>("all");
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, sort, order, activeFilter]);

  const fetchNotes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        search: debouncedSearch,
        sort,
        order,
        page: String(page),
        limit: "15",
        ...(activeFilter === "favorites" ? { favorites: "true" } : {}),
      });
      const data = await apiFetch<NotesResponse>(`/api/notes?${params}`);
      setNotes(data.notes);
      setPagination(data.pagination);
      setTotalNotes(data.totalNotes);
      setTotalFavorites(data.totalFavorites);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load notes");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, sort, order, activeFilter, page]);

  useEffect(() => {
    void fetchNotes();
  }, [fetchNotes]);

  const handleToggleFavorite = async (noteId: string, current: boolean) => {
    setNotes((prev) => prev.map((n) => (n.id === noteId ? { ...n, favorite: !current } : n)));
    try {
      await apiFetch(`/api/notes/${noteId}/favorite`, { method: "PATCH" });
    } catch {
      setNotes((prev) => prev.map((n) => (n.id === noteId ? { ...n, favorite: current } : n)));
    }
  };

  const changePage = (next: number) => {
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" }));
    setPage(next);
  };

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-serif text-3xl font-bold">All notes</h1>

        <span className="font-mono text-xs text-muted">{totalNotes} notes</span>
      </div>

      <div className="relative mb-4">
        <HiMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-muted size-4" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search notes…"
          className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border bg-transparent focus:outline-none focus:border-secondary transition-colors"
        />
      </div>

      <CreateNewNoteButton className="md:hidden mb-5" />

      <div className="flex flex-wrap items-center gap-3 mb-5">
        <div className="flex gap-1">
          <Button
            onClick={() => setActiveFilter("all")}
            className={cn(activeFilter === "all" && "bg-secondary")}
          >
            All
          </Button>
          <Button
            onClick={() => setActiveFilter("favorites")}
            className={cn(
              "flex items-center gap-2",
              activeFilter === "favorites" && "bg-secondary",
            )}
          >
            <BiSolidStar className="text-warning" />
            Favorites({totalFavorites})
          </Button>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortField)}
            className="font-mono text-sm bg-transparent hover:bg-primary/5 border rounded-md px-2 py-1.5 focus:outline-none cursor-pointer *:text-black"
          >
            <option value="updatedAt">Last edited</option>
            <option value="createdAt">Date created</option>
            <option value="title">Title</option>
            <option value="wordCount">Word count</option>
          </select>

          <Button
            onClick={() => setOrder((o) => (o === "asc" ? "desc" : "asc"))}
            className="border bg-transparent hover:bg-primary/5 text-text"
          >
            {order === "asc" ? "↑ Asc" : "↓ Desc"}
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-3 grid-cols-[repeat(auto-fill,minmax(320px,1fr))]">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="h-15.5 rounded-xl bg-primary/5 animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-12 font-mono text-sm text-red-400">{error}</div>
      ) : notes.length === 0 ? (
        <div className="text-center py-12 font-mono text-sm text-muted">
          {debouncedSearch
            ? `No notes match "${debouncedSearch}"`
            : activeFilter === "favorites"
              ? "No favorite notes yet."
              : "No notes yet. Create your first one!"}
        </div>
      ) : (
        <div className="grid gap-3 grid-cols-[repeat(auto-fill,minmax(320px,1fr))]">
          {notes.map((note) => (
            <NoteCard key={note.id} note={note} onToggleFavorite={handleToggleFavorite} />
          ))}
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between mt-6">
          <Button onClick={() => changePage(page - 1)} disabled={page === 1}>
            ← Prev
          </Button>
          <span className="font-mono text-xs text-muted">
            {page} / {pagination.totalPages}
          </span>
          <Button onClick={() => changePage(page + 1)} disabled={page === pagination.totalPages}>
            Next →
          </Button>
        </div>
      )}
    </>
  );
}
