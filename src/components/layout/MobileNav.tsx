import { Home, BookOpen, FolderOpen, Grid3X3 } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useApp } from "@/contexts/AppContext";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navItems = [
  { icon: Home, label: "Home", path: "/home" },
  { icon: BookOpen, label: "About", path: "/about" },
  { icon: FolderOpen, label: "Gallery", path: "/discover" },
  { icon: Grid3X3, label: "Calls", path: "/clusters" },
];

export function MobileNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { setIsLoginModalOpen } = useApp();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 md:hidden">
      <div className="flex items-center justify-between h-16 px-4">
        {/* First two items */}
        <div className="flex items-center gap-4">
          {navItems.slice(0, 2).map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 px-2 py-2 rounded-lg transition-colors",
                  active ? "text-foreground" : "text-muted-foreground"
                )}
              >
                <Icon className={cn("h-5 w-5", active && "text-primary")} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Centered Sign In Button */}
        <Button
          onClick={() => setIsLoginModalOpen(true)}
          className="bg-white text-black hover:bg-white/90 rounded-lg uppercase font-normal text-[12px] h-9 px-4"
        >
          SIGN IN
        </Button>

        {/* Last two items */}
        <div className="flex items-center gap-4">
          {navItems.slice(2).map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 px-2 py-2 rounded-lg transition-colors",
                  active ? "text-foreground" : "text-muted-foreground"
                )}
              >
                <Icon className={cn("h-5 w-5", active && "text-primary")} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
