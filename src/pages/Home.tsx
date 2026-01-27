import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { SearchBar } from "@/components/shared/SearchBar";
import { EmptyGridPlaceholder } from "@/components/shared/ContentGrid";
import { TopNav } from "@/components/layout/TopNav";
import { cn } from "@/lib/utils";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section */}
      <section className="grid grid-cols-1 md:grid-cols-2 min-h-[90vh]">
        {/* Left Side: Navbar + Text Content */}
        <div className="flex flex-col p-6 h-full">
          <TopNav isHero className="relative top-0 left-0 right-0 border-none bg-transparent backdrop-blur-none p-0 h-auto" />

          <div className="flex-1 flex flex-col items-start justify-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="flex items-center gap-3 mb-6">
                <Sparkles className="h-8 w-8 text-primary" />
                <h1 className="text-4xl lg:text-5xl font-bold tracking-tight">mesh.muses</h1>
              </div>

              <h2 className="text-2xl lg:text-3xl font-semibold mb-4">
                Discover inspiration curated just for you
              </h2>

              <p className="text-lg text-muted-foreground mb-8">
                The ultimate platform for creative minds to connect, share, and explore endless possibilities.
              </p>

              <div className="max-w-md">
                <SearchBar />
              </div>
            </motion.div>
          </div>
        </div>

        {/* Right Side: Square Placeholder */}
        <div className="relative flex items-start justify-end p-6 h-full overflow-hidden">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="h-full aspect-square rounded-lg bg-gradient-to-br from-secondary/30 to-secondary/10 border-2 border-dashed border-border flex items-center justify-center relative"
          >
            <div className="text-center">
              <div className="w-24 h-24 rounded-2xl bg-muted/50 mx-auto mb-6 flex items-center justify-center">
                <div className="w-14 h-14 border-2 border-dashed border-muted-foreground/40 rounded-xl" />
              </div>
              <p className="text-muted-foreground font-medium text-2xl">Visual inspiration</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* For You Section & Others */}
      <div className="p-8 lg:p-12">

        {/* For You Section */}
        <section className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">For You</h2>
            <button className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              See all
            </button>
          </div>
          <EmptyGridPlaceholder count={8} />
        </section>

        {/* Selected by Cosmos */}
        <section className="mb-10">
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
