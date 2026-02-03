import { motion } from "framer-motion";
import { SearchBar } from "@/components/shared/SearchBar";
import { EmptyGridPlaceholder } from "@/components/shared/ContentGrid";

export default function Home() {
  return (
    <div className="p-[24px] max-w-[2000px] mx-auto min-h-screen">
      {/* Hero Section - Balanced margins for 24px spacing */}
      <div className="flex flex-col-reverse lg:flex-row gap-[40px] lg:min-h-[calc(100vh-144px)] mb-[24px] items-start">
        {/* Left Hero: Search Bar and text */}
        <div className="flex-1 w-full">
          <div className="mb-[40px]">
            <SearchBar />
          </div>

          <div className="mt-[40px] lg:mt-[60px] space-y-[20px] lg:space-y-[30px]">
            <h1 className="text-[32px] lg:text-[48px] font-bold text-white leading-[1.1]">
              Where Creativity <br className="hidden lg:block" /> Meets Connection
            </h1>
            <p className="text-lg lg:text-xl text-white/65 max-w-[640px] leading-relaxed">
              Experience the next generation of creative collaboration.
              Built for muses, collectors, and the visionaries of tomorrow.
            </p>
          </div>
        </div>

        {/* Right Hero: Large Sticky Image Placeholder - Above text on mobile */}
        <div className="w-full lg:w-auto">
          <div className="lg:sticky lg:top-[128px]">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="aspect-square w-full lg:h-[calc(100vh-220px)] lg:w-auto rounded-lg bg-gradient-to-br from-secondary/30 to-secondary/10 border border-border flex items-center justify-center"
            >
              <div className="text-center p-[40px]">
                <div className="w-[60px] h-[60px] rounded-lg bg-muted/50 mx-auto mb-[20px] flex items-center justify-center">
                  <div className="w-[40px] h-[40px] border-2 border-dashed border-muted-foreground/30 rounded" />
                </div>
                <p className="text-muted-foreground text-[16px]">Hero Section</p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Main Content Areas - Below Hero */}
      <div className="max-w-[1600px] mx-auto space-y-[24px]">

        {/* For You Section */}
        <section>
          <div className="flex items-center justify-between mb-[20px]">
            <h2 className="text-[22.5px] lg:text-[25px] font-normal uppercase tracking-wider">
              <span className="text-white">GALLERY — </span>
              <span className="text-white/60">VIEW OTHERS' MASTERPIECES</span>
            </h2>
            <button className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              See all
            </button>
          </div>
          <EmptyGridPlaceholder count={8} />
        </section>

        {/* Selected by Cosmos */}
        <section>
          <div className="flex items-center justify-between mb-[20px]">
            <div className="flex items-center gap-[10px]">
              <h2 className="text-lg font-semibold">Selected by Cosmos</h2>
              <span className="px-[10px] py-[2.5px] text-xs font-medium bg-secondary rounded-full">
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
          <div className="flex items-center justify-between mb-[20px]">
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
