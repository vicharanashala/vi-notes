import type { Note } from "@/types/notes";
import { formatRelativeTime } from "@/utils/formatRelativeTime";
import { BiSolidStar, BiStar } from "react-icons/bi";
import { Link } from "react-router-dom";

interface NoteCardProps {
  note: Note;
  onToggleFavorite: (id: string, current: boolean) => Promise<void>;
}

export function NoteCard({ note, onToggleFavorite }: NoteCardProps) {
  return (
    <div className="group flex items-start gap-2 p-4 rounded-xl bg-primary/3 border hover:border-secondary/40 hover:shadow-sm transition-all">
      <Link to={`/notes/edit/${note.id}`} className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="font-semibold truncate group-hover:text-secondary transition-colors">
              {note.title || <span className="text-muted italic">Untitled</span>}
            </h3>
            <p className="font-mono text-xs text-muted mt-0.5">{note.wordCount} words</p>
          </div>
          <span className="text-xs text-muted shrink-0">{formatRelativeTime(note.updatedAt)}</span>
        </div>
      </Link>
      <button
        onClick={() => void onToggleFavorite(note.id, note.favorite)}
        className="shrink-0 text-muted hover:text-warning transition-colors mt-0.5 cursor-pointer"
        title={note.favorite ? "Remove from favorites" : "Add to favorites"}
      >
        {note.favorite ? (
          <BiSolidStar className="size-4 text-warning" />
        ) : (
          <BiStar className="size-4" />
        )}
      </button>
    </div>
  );
}
