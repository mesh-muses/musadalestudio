import { ReactNode, useEffect } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import { TopNav } from "./TopNav";
import { AppSidebar } from "./AppSidebar";
import { MobileNav } from "./MobileNav";
import { LoginModal } from "@/components/modals/LoginModal";
import { CreateClusterModal } from "@/components/modals/CreateClusterModal";
import { SettingsModal } from "@/components/modals/SettingsModal";
import { CommandPalette } from "@/components/modals/CommandPalette";
import { CookieConsent } from "@/components/shared/CookieConsent";

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const { sidebarCollapsed, setIsCommandPaletteOpen } = useApp();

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

  return (
    <div className="min-h-screen bg-background">
      <TopNav />
      <AppSidebar />

      <motion.main
        initial={false}
        animate={{ marginLeft: sidebarCollapsed ? 72 : 240 }}
        transition={{ duration: 0.2, ease: "easeInOut" }}
        className="min-h-[calc(100vh-3.5rem)] pb-20 md:pb-0 hidden md:block"
      >
        {children}
      </motion.main>

      {/* Mobile Layout */}
      <main className="min-h-[calc(100vh-3.5rem)] pb-20 md:hidden">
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
