import { ReactNode, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useApp } from "@/contexts/AppContext";
import { TopNav } from "./TopNav";
import { MobileNav } from "./MobileNav";
import { LoginModal } from "@/components/modals/LoginModal";
import { CreateClusterModal } from "@/components/modals/CreateClusterModal";
import { SettingsModal } from "@/components/modals/SettingsModal";
import { CommandPalette } from "@/components/modals/CommandPalette";
import { CookieConsent } from "@/components/shared/CookieConsent";
import { cn } from "@/lib/utils";

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const { setIsCommandPaletteOpen } = useApp();

  // Command palette keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsCommandPaletteOpen(true);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [setIsCommandPaletteOpen]);

  const location = useLocation();
  const isHomePage = location.pathname === "/home" || location.pathname === "/";

  return (
    <div className="min-h-screen bg-background">
      {!isHomePage && <TopNav />}

      <main className={cn(
        "min-h-[calc(100vh-4rem)] pb-20 md:pb-0",
        !isHomePage && "pt-28"
      )}>
        {children}
      </main>

      <MobileNav />

      {/* Modals */}
      <LoginModal />
      <CreateClusterModal />
      <SettingsModal />
      <CommandPalette />
      <CookieConsent />
    </div>
  );
}
