import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { SearchBar } from "@/components/shared/SearchBar";
import { EmptyGridPlaceholder } from "@/components/shared/ContentGrid";

export default function Home() {
  return (
    <div className="p-6">
      {/* Search Bar - Below Header */}
      <div className="flex justify-center mb-8">
        <SearchBar />
      </div>

      {/* Hero Section Placeholder */}
      <div className="mx-auto max-w-full mb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full h-96 rounded-lg bg-gradient-to-br from-secondary/30 to-secondary/10 border border-border flex items-center justify-center"
        >
          <div className="text-center">
            <div className="w-12 h-12 rounded-lg bg-muted/50 mx-auto mb-4 flex items-center justify-center">
              <div className="w-8 h-8 border-2 border-dashed border-muted-foreground/30 rounded" />
            </div>
            <p className="text-muted-foreground text-sm">Hero Section</p>
          </div>
        </motion.div>
      </div>

      {/* Welcome Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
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
  );
}
