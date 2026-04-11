import { Button } from "@/ui/Button";
import { useTransition } from "react";
import { useNavigate } from "react-router-dom";
import { LoadingScreen } from "../ui/Loading";
import { toast } from "react-toastify";
import { cn } from "@/utils/cn";
import { BiPlus } from "react-icons/bi";
import { apiFetch } from "@/lib/apiFetch";

type Props = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> & {
  onClick?: () => void;
};

export default function CreateNewNoteButton({ className, onClick, ...props }: Props) {
  const [isPending, startTransition] = useTransition();
  const navigate = useNavigate();
  const handleClick = () => {
    startTransition(async () => {
      try {
        const { noteId } = await apiFetch<{ noteId: string }>(`/api/notes`, {
          method: "POST",
        });

        onClick?.();
        void navigate(`/notes/edit/${noteId}`);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to create new note. Please try again.",
        );
        console.error("Error creating new note:", error);
      }
    });
  };
  return (
    <>
      {isPending && <LoadingScreen loadingText="Creating new note…" />}
      <Button
        className={cn("w-full flex justify-center items-center gap-2.5", className)}
        onClick={handleClick}
        {...props}
      >
        <BiPlus /> New note
      </Button>
    </>
  );
}
