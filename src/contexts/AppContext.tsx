import React, { createContext, useContext, useState, ReactNode } from "react";
import { useAuth } from "@/hooks/useAuth";
import { User, Session } from "@supabase/supabase-js";

export type WorkshelfItem = {
  id: string;
  name: string;
  count: number;
  isPrivate: boolean;
  type: "project" | "cluster";
};

interface AppContextType {
  theme: "dark" | "light";
  setTheme: (theme: "dark" | "light") => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  isLoginModalOpen: boolean;
  setIsLoginModalOpen: (open: boolean) => void;
  isCreateClusterModalOpen: boolean;
  setIsCreateClusterModalOpen: (open: boolean) => void;
  isSettingsModalOpen: boolean;
  setIsSettingsModalOpen: (open: boolean) => void;
  isCommandPaletteOpen: boolean;
  setIsCommandPaletteOpen: (open: boolean) => void;
  isFeatureGateModalOpen: boolean;
  setIsFeatureGateModalOpen: (open: boolean) => void;
  activeWorkshelfTab: string;
  setActiveWorkshelfTab: (tab: string) => void;
  workshelfItems: WorkshelfItem[];
  addWorkshelfItem: (item: WorkshelfItem) => void;
  editingCluster: any;
  setEditingCluster: (cluster: any) => void;
  user: User | null;
  session: Session | null;
  authLoading: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isCreateClusterModalOpen, setIsCreateClusterModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isFeatureGateModalOpen, setIsFeatureGateModalOpen] = useState(false);
  const [activeWorkshelfTab, setActiveWorkshelfTab] = useState<string>("work-in-progress");
  const [workshelfItems, setWorkshelfItems] = useState<WorkshelfItem[]>([]);
  const [editingCluster, setEditingCluster] = useState<any>(null);


  const addWorkshelfItem = (item: WorkshelfItem) => {
    setWorkshelfItems((prev) => [item, ...prev]);
  };

  const { user, session, loading: authLoading } = useAuth();

  return (
    <AppContext.Provider
      value={{
        theme,
        setTheme,
        sidebarCollapsed,
        setSidebarCollapsed,
        isLoginModalOpen,
        setIsLoginModalOpen,
        isCreateClusterModalOpen,
        setIsCreateClusterModalOpen,
        isSettingsModalOpen,
        setIsSettingsModalOpen,
        isCommandPaletteOpen,
        setIsCommandPaletteOpen,
        isFeatureGateModalOpen,
        setIsFeatureGateModalOpen,
        activeWorkshelfTab,
        setActiveWorkshelfTab,
        workshelfItems,
        addWorkshelfItem,
        user,
        session,
        authLoading,
        editingCluster,
        setEditingCluster,
      }}
    >
      <div className={theme}>{children}</div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
