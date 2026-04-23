import ViEditor from "@/features/editor/Editor";
import { LoadingScreen } from "@/ui/Loading";
import { useNoteEditor } from "@/hooks/useNoteEditor";

export default function EditNote() {
  const { note, loading, error } = useNoteEditor();

  if (loading) {
    return <LoadingScreen loadingText="Loading note..." />;
  }

  if (error || !note) {
    return (
      <div className="h-[50vh] flex items-center justify-center">
        <div className="text-danger">{error ?? "Note not found."}</div>
      </div>
    );
  }

  return <ViEditor key={note.id} note={note} />;
}
