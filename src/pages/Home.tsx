import { useState } from "react";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import { Sparkles } from "lucide-react";
import { SearchBar } from "@/components/shared/SearchBar";
import { EmptyGridPlaceholder } from "@/components/shared/ContentGrid";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";

export default function Home() {
  const [isScrolled, setIsScrolled] = useState(false);
  const { scrollY } = useScroll();
  const { setIsLoginModalOpen } = useApp();

  useMotionValueEvent(scrollY, "change", (latest) => {
    setIsScrolled(latest > 50);
  });

  return (
    <div className="p-4 lg:p-6 max-w-[2000px] mx-auto min-h-screen">
      {/* Fixed Navbar Overlay */}
      <motion.nav
        layout
        transition={{ duration: 0.4, ease: "easeInOut" }}
        className={cn(
          "fixed top-0 left-0 right-0 p-6 z-[60] transition-all duration-300",
          isScrolled
            ? "bg-background/80 backdrop-blur-md border-b border-white/5"
            : "bg-transparent"
        )}
      >
        <div className="max-w-[1920px] mx-auto flex items-center justify-between">
          <motion.span layout className="text-lg lg:text-xl font-bold">mesh.muses</motion.span>
          <motion.div
            layout
            className="hidden md:flex items-center gap-8 text-[14px] tracking-widest text-white/80 font-normal"
          >
            <button className="hover:text-white transition-colors">ABOUT</button>
            <button className="hover:text-white transition-colors">GALLERY</button>
            <button className="hover:text-white transition-colors">CALL FOR MUSES</button>
            <Button
              onClick={() => setIsLoginModalOpen(true)}
              className="bg-white text-black hover:bg-white/90 rounded-lg uppercase font-bold text-[14px] h-9 px-4 tracking-widest"
            >
              SIGN IN
            </Button>
          </motion.div>
          {/* Mobile Menu Icon Placeholder or Simple Button for Muses on mobile */}
          <div className="md:hidden">
            <button className="text-[12px] tracking-widest text-white/80 uppercase font-medium">Menu</button>
          </div>
        </div>
      </motion.nav>

      {/* Hero Section - Added pt-24 to account for fixed navbar */}
      <div className="flex flex-col-reverse lg:flex-row gap-8 lg:min-h-[calc(100vh-48px)] mb-16 items-start pt-24 lg:pt-28">
        {/* Left Hero: Search Bar and text */}
        <div className="flex-1 w-full">
          <div className="mb-8">
            <SearchBar />
          </div>

          <div className="mt-8 lg:mt-12 space-y-4 lg:space-y-6">
            <h1 className="text-[40px] lg:text-[60px] font-bold text-white leading-[1.1]">
              Where Creativity <br className="hidden lg:block" /> Meets Connection
            </h1>
            <p className="text-lg lg:text-xl text-white/65 max-w-lg leading-relaxed">
              Experience the next generation of creative collaboration.
              Built for muses, collectors, and the visionaries of tomorrow.
            </p>
          </div>
        </div>

        {/* Right Hero: Large Sticky Image Placeholder - Above text on mobile */}
        <div className="w-full lg:w-auto">
          <div className="lg:sticky lg:top-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="aspect-square w-full lg:h-[calc(100vh-120px)] rounded-lg bg-gradient-to-br from-secondary/30 to-secondary/10 border border-border flex items-center justify-center"
            >
              <div className="text-center p-8">
                <div className="w-12 h-12 rounded-lg bg-muted/50 mx-auto mb-4 flex items-center justify-center">
                  <div className="w-8 h-8 border-2 border-dashed border-muted-foreground/30 rounded" />
                </div>
                <p className="text-muted-foreground text-sm">Hero Section</p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Reference Line - Kept for layout planning but invisible */}
      <div className="border-b border-transparent mb-16" />

      {/* Main Content Areas - Below Hero */}
      <div className="max-w-7xl mx-auto space-y-16">
        {/* Welcome Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <Sparkles className="h-6 w-6 text-muted-foreground" />
            <h1 className="text-2xl font-bold">Welcome back</h1>
          </div>
          <p className="text-muted-foreground">
            Discover inspiration curated just for you
          </p>
        </motion.div>

        {/* For You Section */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">For You</h2>
            <button className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              See all
            </button>
          </div>
          <EmptyGridPlaceholder count={8} />
        </section>

        {/* Selected by Cosmos */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold">Selected by Cosmos</h2>
              <span className="px-2 py-0.5 text-xs font-medium bg-secondary rounded-full">
                New
              </span>
            </div>
            <button className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              See all
            </button>
          </div>
          <EmptyGridPlaceholder count={6} />
        </section>

        {/* Recently Viewed */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Recently Viewed</h2>
            <button className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Clear history
            </button>
          </div>
          <EmptyGridPlaceholder count={4} />
        </section>
      </div>
    </div>
  );
}
