import { useSession } from "@/auth";
import { cn } from "@/utils/cn";

export function ProfilePicture({ className }: { className?: string }) {
  const { data: sessionData } = useSession();
  const user = sessionData?.user;
  return (
    <div
      className={cn(
        "size-7 rounded-full overflow-hidden flex items-center justify-center text-2xl font-bold select-none",
        className,
      )}
    >
      {user?.image ? (
        <img src={user.image} alt={user.name} className="w-full h-full" />
      ) : (
        <span className="bg-secondary/30 text-secondary w-full h-full flex items-center justify-center">
          {user.name.charAt(0)}
        </span>
      )}
    </div>
  );
}