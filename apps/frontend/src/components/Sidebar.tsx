import { signOut, useSession } from "@/auth";
import { Button, LinkButton } from "@/ui/Button";
import { cn } from "@/utils/cn";
import { BiHash, BiHeart, BiTrash, BiX } from "react-icons/bi";
import { IoSettingsOutline } from "react-icons/io5";
import { LuNotebook } from "react-icons/lu";
import { PiSignOutBold } from "react-icons/pi";
import { Link, NavLink, useNavigate } from "react-router-dom";

const quickLinks = [
  { label: "All notes", icon: <LuNotebook />, href: "/dashboard" },
  { label: "Favorites", icon: <BiHeart />, href: "/dashboard/favorites" },
  { label: "Tags", icon: <BiHash />, href: "/dashboard/tags" },
  { label: "Trash", icon: <BiTrash />, href: "/dashboard/trash" },
  { label: "Settings", icon: <IoSettingsOutline />, href: "/dashboard/settings" },
];

// TODO: Fetch recent tags from backend and show them here
const recentTags = [
  "#work",
  "#ideas",
  "#reading",
  "#personal",
  "#dev",
  "#travel",
  "#health",
  "#finance",
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const navigate = useNavigate();
  const { data } = useSession();
  const isAuthenticated = !!data?.user;

  const handleSignOut = async () => {
    onClose();
    await signOut();
    void navigate("/signin");
  };

  return (
    <>
      <aside
        className={cn(
          "z-999 border-r bg-background/95 backdrop-blur-sm flex flex-col",
          "fixed inset-y-0 left-0 w-11/12 max-md:max-w-sm",
          "md:sticky md:top-0 md:h-screen md:w-56 md:shrink-0",
          "transform transition-transform duration-300",
          isOpen ? "max-md:translate-x-0" : "max-md:-translate-x-full",
        )}
      >
        <div className="absolute z-10 inset-x-0 top-0 left-0 h-14 p-4 bg-background/95 backdrop-blur-sm border-b flex items-center justify-between">
          <Link to="/" className="font-serif text-xl font-bold tracking-tight">
            Vi Notes
          </Link>

          {/* Close button */}
          <button
            onClick={onClose}
            className="md:hidden p-2 rounded-lg hover:bg-primary/5 transition-colors cursor-pointer"
          >
            <BiX className="size-5" />
          </button>
        </div>

        <div className="flex-1 max-md:overflow-y-auto md:hover:overflow-y-auto px-4 py-18">
          <LinkButton
            to="/notes/new"
            className="mb-4 w-11/12 flex items-center gap-2.5 mx-auto"
            onClick={onClose}
          >
            <span className="text-base leading-none">+</span> New note
          </LinkButton>

          <div className="mt-4 space-y-1">
            {quickLinks.map(({ href, icon, label }) => (
              <NavLink
                key={label}
                to={href}
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 px-3 py-2 rounded-lg font-medium",
                    isActive
                      ? "bg-secondary/10 text-secondary"
                      : "text-muted hover:text-secondary hover:bg-primary/5 transition-colors",
                  )
                }
              >
                {icon}
                {label}
              </NavLink>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t">
            <p className="font-mono text-xs text-muted uppercase tracking-wider px-3 mb-2">
              Recent tags
            </p>
            {recentTags.map((tag) => (
              <NavLink
                to={`/notes/tags/${encodeURIComponent(tag)}`}
                key={tag}
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 px-3 py-2 rounded-lg text-sm",
                    isActive
                      ? "bg-secondary/10 text-secondary"
                      : "text-muted hover:text-secondary hover:bg-primary/5 transition-colors",
                  )
                }
              >
                {tag}
              </NavLink>
            ))}
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 left-0 h-14 p-4 bg-background/95 backdrop-blur-sm border-t flex items-center justify-center">
          {isAuthenticated && (
            <Button
              onClick={() => void handleSignOut()}
              className="flex items-center gap-2.5 hover:text-danger hover:bg-danger/20 transition-colors font-bold"
            >
              <PiSignOutBold />
              Sign out
            </Button>
          )}
        </div>
      </aside>
      {isOpen && <div className="fixed inset-0 bg-black/40 z-998 md:hidden" onClick={onClose} />}
    </>
  );
}
