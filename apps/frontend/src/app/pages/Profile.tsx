import { useSession } from "@/auth";
import { ProfilePicture } from "@/components/ProfilePicture";
import { Link } from "react-router-dom";

export default function Profile() {
  const { data: sessionData } = useSession();

  return (
    <>
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-1.5 font-mono text-xs text-muted dark:hover:text-primary transition-colors mb-8"
      >
        ← Back to notes
      </Link>

      <div className="flex items-center gap-5 mb-12">
        <ProfilePicture className="size-15 rounded-2xl text-5xl" />
        <div>
          <h1 className="font-serif text-3xl font-bold">{sessionData?.user.name}</h1>
          <p className="font-mono text-sm text-muted">{sessionData?.user.email}</p>
        </div>
      </div>
    </>
  );
}


