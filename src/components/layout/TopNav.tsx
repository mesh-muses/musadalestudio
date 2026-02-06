import { useState } from "react";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import { User, LogOut, Settings } from "lucide-react";
import { useNavigate } from "react-router-dom";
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
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface TopNavProps {
  className?: string;
}

export function TopNav({ className }: TopNavProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const { scrollY } = useScroll();
  const { setIsLoginModalOpen, setIsSettingsModalOpen, user } = useApp();
  const navigate = useNavigate();

  useMotionValueEvent(scrollY, "change", (latest) => {
    setIsScrolled(latest > 50);
  });

  return (
    <motion.nav
      layout
      transition={{ duration: 0.4, ease: "easeInOut" }}
      className={cn(
        "fixed top-[24px] left-[24px] right-[24px] p-[16px] lg:p-[20px] z-[60] transition-all duration-300 rounded-xl border border-white/5",
        isScrolled
          ? "bg-background/80 backdrop-blur-md shadow-lg"
          : "bg-background/40 backdrop-blur-sm",
        className
      )}
    >
      <div className="max-w-[1920px] mx-auto flex items-center justify-between">
        <motion.span
          layout
          onClick={() => navigate("/home")}
          className="text-[22.5px] lg:text-[25px] font-bold cursor-pointer"
        >
          mesh.muses
        </motion.span>
        <motion.div
          layout
          className="hidden md:flex items-center gap-8 text-[14px] tracking-widest text-white/80 font-normal"
        >
          <button
            onClick={() => navigate("/about")}
            className="hover:text-white transition-colors"
          >
            ABOUT
          </button>
          <button
            onClick={() => navigate("/gallery")}
            className="hover:text-white transition-colors"
          >
            GALLERY
          </button>
          <button
            onClick={() => navigate("/calls")}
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
                onClick={() => navigate("/workshelf")}
                className="bg-white text-black hover:bg-white/90 rounded-lg uppercase font-medium text-[14px] h-9 px-4 tracking-widest"
              >
                START A PROJECT
              </Button>
            </>
          )}
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full h-9 w-9 bg-white/10 hover:bg-white/20"
                >
                  <User className="h-[18px] w-[18px] text-white" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[240px]">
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
              className="bg-white text-black hover:bg-white/90 rounded-lg uppercase font-medium text-[14px] h-9 px-4 tracking-widest"
            >
              SIGN IN
            </Button>
          )}
        </motion.div>
        {/* Mobile Menu Icon Placeholder or Simple Button for Muses on mobile */}
        <div className="md:hidden">
          <button className="text-[12px] tracking-widest text-white/80 uppercase font-medium">Menu</button>
        </div>
      </div>
    </motion.nav>
  );
}
