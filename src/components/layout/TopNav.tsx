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
        "fixed top-[24px] left-[24px] right-[24px] p-[16px] lg:p-[20px] z-[60] transition-all duration-300 rounded-xl border border-white/5",
        isScrolled
          ? "bg-background/80 backdrop-blur-md shadow-lg"
          : "bg-background/40 backdrop-blur-sm",
        className
      )}
    >
      <div className="max-w-[1920px] mx-auto flex items-center justify-between">
        <motion.div
          layout
          onClick={() => navigate("/")}
          className="cursor-pointer h-[32px] md:h-[40px] lg:h-[50px] -my-2 lg:-my-2.5 flex items-center"
        >
          <img
            src="/mm_typo.png"
            alt="mesh.muses"
            className="h-full w-auto object-contain"
          />
        </motion.div>
        <motion.div
          layout
          className="hidden md:flex items-center gap-4 text-[12px] lg:text-[14px] tracking-widest text-white/80 font-normal"
        >
          <div className="xl:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="hover:bg-white/10">
                  <Menu className="h-6 w-6 text-white" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px] bg-black/95 border-white/10 text-white pt-20">
                <div className="flex flex-col gap-8 text-[14px] tracking-widest font-normal">
                  <button onClick={() => navigate("/about")} className="text-left hover:text-white/70 transition-colors">ABOUT</button>
                  <button onClick={() => { user ? navigate("/search") : setIsLoginModalOpen(true); }} className="text-left hover:text-white/70 transition-colors">EXPLORE</button>
                  <button onClick={() => { user ? navigate("/gallery") : setIsLoginModalOpen(true); }} className="text-left hover:text-white/70 transition-colors">GALLERY</button>
                  <button onClick={() => { user ? navigate("/calls") : setIsLoginModalOpen(true); }} className="text-left hover:text-white/70 transition-colors">CALL FOR MUSES</button>
                  {user && (
                    <>
                      <button onClick={() => navigate("/workshelf")} className="text-left hover:text-white/70 transition-colors">MY WORKSHELF</button>
                      <Button onClick={() => navigate("/newproject")} className="bg-white text-black hover:bg-white/90 rounded-lg uppercase font-medium text-[14px] h-9 px-4 tracking-widest w-fit">START A PROJECT</Button>
                    </>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>

          <div className="hidden xl:flex items-center gap-8">
            <button
              onClick={() => navigate("/about")}
              className="hover:text-white transition-colors"
            >
              ABOUT
            </button>
            <button
              onClick={() => {
                if (user) {
                  navigate("/search");
                } else {
                  setIsLoginModalOpen(true);
                }
              }}
              className="hover:text-white transition-colors"
            >
              EXPLORE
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
              GALLERY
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
                  className="bg-white text-black hover:bg-white/90 rounded-lg uppercase font-medium text-[14px] h-9 px-4 tracking-widest"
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
              className="rounded-full hover:bg-white/10 flex items-center justify-center p-0 w-8 h-8 lg:w-9 lg:h-9"
            >
              <Inbox className="w-5 h-5 lg:w-6 lg:h-6 text-white" />
            </Button>
          )}
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full w-8 h-8 lg:w-9 lg:h-9 bg-white/10 hover:bg-white/20 overflow-hidden p-0"
                >
                  {profile?.photo_url ? (
                    <img
                      src={profile.photo_url}
                      alt="Profile"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="w-4 h-4 lg:w-[18px] lg:h-[18px] text-white" />
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" sideOffset={12} className="w-[240px] z-[100]">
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
              className="bg-white text-black hover:bg-white/90 rounded-lg uppercase font-medium text-[14px] h-9 px-4 tracking-widest"
            >
              SIGN IN
            </Button>
          )}
        </motion.div>
        {/* Mobile Profile/Menu Button */}
        <div className="md:hidden">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full h-8 w-8 bg-white/10 hover:bg-white/20 overflow-hidden p-0 ring-1 ring-white/20 transition-all active:scale-95"
                >
                  {profile?.photo_url ? (
                    <img
                      src={profile.photo_url}
                      alt="Profile"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-[16px] w-[16px] text-white" />
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" sideOffset={12} className="w-[240px] z-[100]">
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
              size="sm"
              className="bg-white text-black hover:bg-white/90 rounded-lg uppercase font-medium text-[10px] h-7 px-3 tracking-widest"
            >
              SIGN IN
            </Button>
          )}
        </div>
      </div>
    </motion.nav>
  );
}
