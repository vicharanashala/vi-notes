import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSession } from "@/auth";
import { LinkButton } from "@/ui/Button";
import { useTheme } from "@/hooks/useTheme";
import { NavIcon } from "@/ui/NavIcon";
import { BiMoon, BiSun } from "react-icons/bi";
import { MdComputer } from "react-icons/md";
import { RiMenu5Line } from "react-icons/ri";
import { cn } from "@/utils/cn";
import { ProfilePicture } from "./ProfilePicture";

interface NavbarProps {
  onMenuClick?: () => void;
}

export default function Navbar({ onMenuClick }: NavbarProps) {
  const { data } = useSession();
  const isAuthenticated = !!data?.user;

  const { pathname } = useLocation();

  return (
    <nav className="fixed top-0 inset-x-0 z-50 border-b bg-background/80 backdrop-blur-sm">
      <div className="max-w-5xl mx-auto px-2 h-14 flex items-center justify-between">
        {/* Left */}
        <div className="flex items-center gap-4">
          {isAuthenticated && (
            <NavIcon onClick={onMenuClick} text="Menu" srText="Toggle menu" className="md:hidden">
              <RiMenu5Line className="size-6" />
            </NavIcon>
          )}

          <Link
            to="/"
            className={cn(
              "font-serif text-xl font-bold tracking-tight",
              isAuthenticated && "md:hidden",
            )}
          >
            Vi Notes
          </Link>
        </div>

        {/* Right */}
        <div className="flex items-center gap-3">
          <ThemeToggleIcon />
          {!isAuthenticated &&
            (pathname === "/signup" ? (
              <LinkButton to="/signin">Sign in</LinkButton>
            ) : (
              <LinkButton to="/signup">
                {pathname === "/signin" ? "Sign up" : "Get started"}
              </LinkButton>
            ))}
          {isAuthenticated && <ProfileIcon />}
        </div>
      </div>
    </nav>
  );
}

function ThemeToggleIcon() {
  const { theme, setTheme } = useTheme();

  const cycle = () => {
    const order = ["light", "dark", "system"] as const;
    const next = order[(order.indexOf(theme) + 1) % order.length];
    setTheme(next);
  };

  return (
    <NavIcon
      onClick={cycle}
      text={theme === "light" ? "Light" : theme === "dark" ? "Dark" : "System"}
      srText="Toggle theme"
    >
      {theme === "light" ? (
        <BiSun className="size-5" />
      ) : theme === "dark" ? (
        <BiMoon className="size-5" />
      ) : (
        <MdComputer className="size-5" />
      )}
    </NavIcon>
  );
}

function ProfileIcon() {
  const navigate = useNavigate();

  return (
    <NavIcon text="Profile" srText="View profile" onClick={() => void navigate("/profile")}>
      <ProfilePicture className="size-full rounded-full" />
    </NavIcon>
  );
}
