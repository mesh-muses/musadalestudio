import { Bell, Settings, Phone, Bookmark, Home as HomeIcon } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useApp } from "@/contexts/AppContext";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export function TopNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setIsSettingsModalOpen, setIsLoginModalOpen } = useApp();

  const navItems = [
    { label: "HOME", path: "/home", icon: HomeIcon },
    { label: "CALLS", path: "/clusters", icon: Phone },
  ];

  const rightNavItems = [
    { label: "GALLERY", path: "/discover" },
    { label: "SAVED", path: "/saved" },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="fixed top-4 left-4 right-4 z-50 rounded-lg border border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-20 items-center justify-center px-8">
        {/* Leftmost - Placeholder Icon */}
        <div className="absolute left-8">
          <Button variant="ghost" size="icon" className="text-muted-foreground">
            <span className="text-xs opacity-50">◻</span>
          </Button>
        </div>

        {/* Left Navigation */}
        <div className="flex items-center gap-8 absolute left-1/2 -translate-x-1/2">
          {/* Left Navs - HOME, CALLS */}
          <div className="flex items-center gap-6">
            {navItems.map((item) => (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={cn(
                  "text-sm font-medium transition-colors",
                  isActive(item.path)
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Center Logo */}
          <button
            onClick={() => navigate("/home")}
            className="flex items-center gap-2 mx-8 min-w-max"
          >
            <span className="text-xl font-bold">mesh.muses</span>
          </button>

          {/* Right Navs - GALLERY, SAVED */}
          <div className="flex items-center gap-6">
            {rightNavItems.map((item) => (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={cn(
                  "text-sm font-medium transition-colors",
                  isActive(item.path)
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Right Actions */}
        <div className="absolute right-8 flex items-center gap-4">
          {/* Notifications */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <div className="p-4 text-center text-muted-foreground">
                <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No new notifications</p>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Settings */}
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => setIsSettingsModalOpen(true)}
          >
            <Settings className="h-5 w-5" />
          </Button>

          {/* User Avatar / Profile */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <span className="text-white text-sm font-medium">U</span>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem onClick={() => navigate("/profile")}>
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate("/clusters")}>
                My Clusters
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setIsSettingsModalOpen(true)}>
                Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setIsLoginModalOpen(true)}>
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
