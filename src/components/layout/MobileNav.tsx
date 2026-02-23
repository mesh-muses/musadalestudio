import { Home, BookOpen, FolderOpen, Grid3X3, User, Settings, LogOut, Search, Library, Plus } from "lucide-react";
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
  { icon: Grid3X3, label: "Calls", path: "/calls" },
];

export function MobileNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { setIsLoginModalOpen, setIsSettingsModalOpen, user } = useApp();
  const { profile } = useProfile();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="fixed bottom-[24px] left-[24px] right-[24px] z-50 rounded-xl border border-white/5 bg-background/80 backdrop-blur-md shadow-lg xl:hidden">
      <div className={`grid ${user ? 'grid-cols-5' : 'grid-cols-4'} items-center h-[64px] px-[4px]`}>
        {/* 1. About */}
        <button
          onClick={() => navigate("/about")}
          className={cn(
            "flex flex-col items-center justify-center gap-[3px] py-[4px] rounded-lg transition-colors",
            isActive("/about") ? "text-foreground" : "text-muted-foreground"
          )}
        >
          <BookOpen className={cn("h-[20px] w-[20px]", isActive("/about") && "text-primary")} />
          <span className="text-[9px] md:text-[10px] font-medium">About</span>
        </button>

        {/* 2. Explore Gallery */}
        <button
          onClick={() => navigate("/gallery")}
          className={cn(
            "flex flex-col items-center justify-center gap-[3px] py-[4px] rounded-lg transition-colors",
            isActive("/gallery") ? "text-foreground" : "text-muted-foreground"
          )}
        >
          <FolderOpen className={cn("h-[20px] w-[20px]", isActive("/gallery") && "text-primary")} />
          <span className="text-[9px] md:text-[10px] font-medium text-center leading-none">Explore <br className="md:hidden" /> Gallery</span>
        </button>

        {/* 3. New Project (+) - Center */}
        <button
          onClick={() => {
            if (user) navigate("/newproject");
            else setIsLoginModalOpen(true);
          }}
          className="flex flex-col items-center justify-center gap-[2px] -mt-1"
        >
          <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-[0_0_15px_rgba(255,255,255,0.3)] hover:scale-110 active:scale-90 transition-all">
            <Plus className="h-[18px] w-[18px] text-black stroke-[3px]" />
          </div>
          <span className="text-[9px] md:text-[10px] font-medium text-foreground whitespace-nowrap">New project</span>
        </button>

        {/* 4. Calls */}
        <button
          onClick={() => navigate("/calls")}
          className={cn(
            "flex flex-col items-center justify-center gap-[3px] py-[4px] rounded-lg transition-colors",
            isActive("/calls") ? "text-foreground" : "text-muted-foreground"
          )}
        >
          <Grid3X3 className={cn("h-[20px] w-[20px]", isActive("/calls") && "text-primary")} />
          <span className="text-[9px] md:text-[10px] font-medium text-center leading-none px-1">Calls</span>
        </button>

        {/* 5. Workshelf (Only if logged in) */}
        {user && (
          <button
            onClick={() => navigate("/workshelf")}
            className={cn(
              "flex flex-col items-center justify-center gap-[3px] py-[4px] rounded-lg transition-colors",
              isActive("/workshelf") ? "text-foreground" : "text-muted-foreground"
            )}
          >
            <Library className={cn("h-[20px] w-[20px]", isActive("/workshelf") && "text-primary")} />
            <span className="text-[9px] md:text-[10px] font-medium">Workshelf</span>
          </button>
        )}
      </div>

    </nav>
  );
}
