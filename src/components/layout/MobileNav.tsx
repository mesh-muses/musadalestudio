import { Home, BookOpen, FolderOpen, Grid3X3, User } from "lucide-react";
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
  const { setIsLoginModalOpen, user } = useApp();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 md:hidden">
      <div className="flex items-center justify-between h-[64px] px-[20px]">
        {/* First two items */}
        <div className="flex items-center gap-[20px]">
          {navItems.slice(0, 2).map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={cn(
                  "flex flex-col items-center justify-center gap-[5px] px-[10px] py-[10px] rounded-lg transition-colors",
                  active ? "text-foreground" : "text-muted-foreground"
                )}
              >
                <Icon className={cn("h-[25px] w-[25px]", active && "text-primary")} />
                <span className="text-[12.5px] font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Centered Sign In Button */}
        {user ? (
          <Button
            onClick={() => navigate('/profile')}
            className="bg-primary text-primary-foreground hover:bg-primary/90 text-[12.5px] px-[20px] h-[45px] font-bold tracking-widest rounded-full"
            size="icon"
          >
            <User className="h-[20px] w-[20px]" />
          </Button>
        ) : (
          <Button
            onClick={() => setIsLoginModalOpen(true)}
            className="bg-primary text-primary-foreground hover:bg-primary/90 text-[12.5px] px-[20px] h-[45px] font-bold tracking-widest"
          >
            SIGN IN
          </Button>
        )}

        {/* Last two items */}
        <div className="flex items-center gap-[20px]">
          {navItems.slice(2).map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={cn(
                  "flex flex-col items-center justify-center gap-[5px] px-[10px] py-[10px] rounded-lg transition-colors",
                  active ? "text-foreground" : "text-muted-foreground"
                )}
              >
                <Icon className={cn("h-[25px] w-[25px]", active && "text-primary")} />
                <span className="text-[12.5px] font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
