import { useState, useEffect } from "react";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import { User, LogOut, Settings, Inbox, Menu } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/contexts/AppContext";
import { useProfile } from "@/contexts/ProfileContext";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface TopNavProps {
  className?: string;
}

export function TopNav({ className }: TopNavProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const { scrollY } = useScroll();
  const { setIsLoginModalOpen, setIsSettingsModalOpen, user } = useApp();
  const { profile } = useProfile();
  const navigate = useNavigate();

  useMotionValueEvent(scrollY, "change", (latest) => {
    setIsScrolled(latest > 50);
  });

  return (
    <motion.nav
      layout
      transition={{ duration: 0.4, ease: "easeInOut" }}
      className={cn(
        "fixed top-[1.5rem] left-[2rem] right-[2rem] p-[1rem] lg:p-[1.25rem] z-[60] transition-all duration-300 rounded-xl border border-white/5",
        isScrolled
          ? "bg-background/80 backdrop-blur-md shadow-lg"
          : "bg-background/40 backdrop-blur-sm",
        className
      )}
    >
      <div className="max-w-[120rem] mx-auto flex items-center justify-between">
        <motion.div
          layout
          onClick={() => navigate("/")}
          className="cursor-pointer h-[2rem] md:h-[2.5rem] lg:h-[3.125rem] -my-2 lg:-my-2.5 flex items-center"
        >
          <img
            src="/mm_typo.png"
            alt="mesh.muses"
            className="h-full w-auto object-contain"
          />
        </motion.div>
        <motion.div
          layout
          className="flex items-center gap-3 md:gap-4 text-[12px] lg:text-[14px] tracking-widest text-white/80 font-normal"
        >
          <div className="hidden xl:flex items-center gap-8 mr-4">
            <button
              onClick={() => navigate("/about")}
              className="hover:text-white transition-colors"
            >
              ABOUT
            </button>
            <button
              onClick={() => {
                if (user) {
                  navigate("/gallery");
                } else {
                  setIsLoginModalOpen(true);
                }
              }}
              className="hover:text-white transition-colors"
            >
              EXPLORE GALLERY
            </button>
            <button
              onClick={() => {
                if (user) {
                  navigate("/calls");
                } else {
                  setIsLoginModalOpen(true);
                }
              }}
              className="hover:text-white transition-colors"
            >
              CALL FOR MUSES
            </button>
            {user && (
              <>
                <button
                  onClick={() => navigate("/workshelf")}
                  className="hover:text-white transition-colors"
                >
                  MY WORKSHELF
                </button>
                <Button
                  onClick={() => navigate("/newproject")}
                  className="bg-white text-black hover:bg-white/90 rounded-lg uppercase font-medium text-[0.875rem] h-[2.25rem] px-[1rem] tracking-widest"
                >
                  START A PROJECT
                </Button>
              </>
            )}
          </div>

          {user && (
            <Button
              variant="ghost"
              onClick={() => navigate("/inbox")}
              className="rounded-full hover:bg-white/10 flex items-center justify-center p-0 w-[2.25rem] h-[2.25rem] lg:w-[2.75rem] lg:h-[2.75rem]"
            >
              <Inbox className="w-[1.875rem] h-[1.875rem] lg:w-[2.1875rem] lg:h-[2.1875rem] text-white" strokeWidth={2.5} />
            </Button>
          )}
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full w-[2rem] h-[2rem] lg:w-[2.25rem] lg:h-[2.25rem] bg-white/10 hover:bg-white/20 overflow-hidden p-0"
                >
                  {profile?.photo_url ? (
                    <img
                      src={profile.photo_url}
                      alt="Profile"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="w-[1rem] h-[1rem] lg:w-[1.125rem] lg:h-[1.125rem] text-white" />
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" sideOffset={12} className="w-[15rem] z-[100]">
                <div className="flex flex-col space-y-1 p-2">
                  <p className="text-sm font-medium">{user.email}</p>
                  <p className="text-xs text-muted-foreground">Manage your account</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate('/profile')}>
                  <User className="mr-2 h-4 w-4" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setIsSettingsModalOpen(true)}>
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={async () => {
                    await supabase.auth.signOut();
                    navigate("/");
                    toast.success("Signed out successfully");
                  }}
                  className="text-red-600 focus:text-red-600"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              onClick={() => setIsLoginModalOpen(true)}
              className="bg-white text-black hover:bg-white/90 rounded-lg uppercase font-medium text-[11px] md:text-[14px] h-8 md:h-9 px-3 md:px-4 tracking-widest transition-all active:scale-95"
            >
              SIGN IN
            </Button>
          )}
        </motion.div>

      </div>
    </motion.nav>
  );
}
