import { IoCloudDoneOutline, IoCloudOfflineOutline } from "react-icons/io5";
import { VscLoading } from "react-icons/vsc";

interface TitlebarProps {
  title: string;
  setTitle: (title: string) => void;
  unsavedChanges?: boolean;
  saving?: boolean;
}
export function Titlebar({ title, setTitle, unsavedChanges, saving }: TitlebarProps) {
  return (
    <div className="p-0.5 py-2 mb-5 flex items-center gap-8">
      <div className="flex-1">
        <label className="text-muted font-semibold text-xs">Title</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Untitled note"
          className="w-full text-lg font-semibold bg-transparent focus:outline-none border-b-2 focus:border-secondary transition-colors"
        />
      </div>
      {saving ? (
        <VscLoading className="size-5 text-secondary animate-spin" title="Saving..." />
      ) : unsavedChanges ? (
        <IoCloudOfflineOutline className="size-5 text-warning" title="Unsaved changes" />
      ) : (
        <IoCloudDoneOutline className="size-5 text-success" title="All changes saved" />
      )}
    </div>
  );
}
