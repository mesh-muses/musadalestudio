import { Home, BookOpen, FolderOpen, Orbit, User, Settings, LogOut, Search, Library, Plus } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useApp } from "@/contexts/AppContext";
import { useProfile } from "@/contexts/ProfileContext";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const navItems = [
  { icon: Home, label: "Home", path: "/" },
  { icon: BookOpen, label: "About", path: "/about" },
  { icon: FolderOpen, label: "Gallery", path: "/gallery" },
  { icon: Orbit, label: "Calls", path: "/calls" },
];

export function MobileNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { setIsLoginModalOpen, setIsSettingsModalOpen, user } = useApp();
  const { profile } = useProfile();

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 xl:hidden">
      <nav className="w-[75%] [@media(max-aspect-ratio:4/3)]:w-[82%] [@media(max-aspect-ratio:1/1)]:w-[88%] mx-auto mb-[1.5rem] rounded-xl border border-border/50 bg-background/80 backdrop-blur-md shadow-lg">
        <div className="flex items-center justify-between h-[4rem] px-[2.5rem] [@media(max-aspect-ratio:4/3)]:px-[3rem] [@media(max-aspect-ratio:1/1)]:px-[3.5rem]">
          {/* 1. About */}
          <button
            onClick={() => navigate("/about")}
            className={cn(
              "flex items-center justify-center transition-colors",
              isActive("/about") ? "text-foreground" : "text-muted-foreground"
            )}
          >
            <BookOpen className={cn("h-[1.75rem] w-[1.75rem]", isActive("/about") && "text-primary")} />
          </button>

          {/* 2. Explore Gallery */}
          <button
            onClick={() => navigate("/gallery")}
            className={cn(
              "flex items-center justify-center transition-colors",
              isActive("/gallery") ? "text-foreground" : "text-muted-foreground"
            )}
          >
            <FolderOpen className={cn("h-[1.75rem] w-[1.75rem]", isActive("/gallery") && "text-primary")} />
          </button>

          {/* 3. New Project (+ CREATE) - Center */}
          <button
            onClick={() => {
              if (user) navigate("/newproject");
              else setIsLoginModalOpen(true);
            }}
            className="h-[2.75rem] px-[1rem] rounded-xl bg-foreground text-background flex items-center justify-center hover:scale-110 active:scale-90 transition-all font-sans"
          >
            <span className="uppercase font-medium text-[1.25rem] tracking-widest whitespace-nowrap leading-none pt-0.5">
              CREATE
            </span>
          </button>

          {/* 4. Calls */}
          <button
            onClick={() => navigate("/calls")}
            className={cn(
              "flex items-center justify-center transition-colors",
              isActive("/calls") ? "text-foreground" : "text-muted-foreground"
            )}
          >
            <Orbit className={cn("h-[1.75rem] w-[1.75rem]", isActive("/calls") && "text-primary")} />
          </button>

          {/* 5. Workshelf (Only if logged in) or Spacer */}
          {user ? (
            <button
              onClick={() => navigate("/workshelf")}
              className={cn(
                "flex items-center justify-center transition-colors",
                isActive("/workshelf") ? "text-foreground" : "text-muted-foreground"
              )}
            >
              <Library className={cn("h-[1.75rem] w-[1.75rem]", isActive("/workshelf") && "text-primary")} />
            </button>
          ) : (
            <div className="w-[1.75rem]" aria-hidden="true" />
          )}
        </div>

      </nav>
    </div>
  );
}
