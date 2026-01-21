import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Search as SearchIcon, X, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CategoryTabs } from "@/components/shared/CategoryTabs";
import { EmptyGridPlaceholder } from "@/components/shared/ContentGrid";

const recentSearches = ["minimal design", "dark ui", "typography", "gradients", "3d illustration"];
const suggestedSearches = ["portfolio websites", "landing pages", "mobile apps", "dashboards"];

export default function Search() {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const [query, setQuery] = useState(initialQuery);
  const [hasSearched, setHasSearched] = useState(!!initialQuery);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setHasSearched(true);
    }
  };

  const handleQuickSearch = (term: string) => {
    setQuery(term);
    setHasSearched(true);
  };

  return (
    <div className="p-6">
      {/* Search Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-2xl font-bold mb-4">Search</h1>
        
        <form onSubmit={handleSearch} className="relative max-w-2xl">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search for anything..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-12 pr-12 py-6 text-lg bg-secondary border-border"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setHasSearched(false);
              }}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </form>
      </motion.div>

      {hasSearched ? (
        <>
          {/* Filters */}
          <div className="flex items-center justify-between mb-6">
            <CategoryTabs />
            <Button variant="outline" size="sm" className="gap-2 shrink-0 ml-4">
              <SlidersHorizontal className="h-4 w-4" />
              Filters
            </Button>
          </div>

          {/* Search Results */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <p className="text-muted-foreground">
                Showing results for <span className="text-foreground font-medium">"{query}"</span>
              </p>
              <p className="text-sm text-muted-foreground">0 results</p>
            </div>
            <EmptyGridPlaceholder count={12} />
          </section>
        </>
      ) : (
        <>
          {/* Recent Searches */}
          <section className="mb-8">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Recent Searches
              </h2>
              <button className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Clear all
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {recentSearches.map((term) => (
                <button
                  key={term}
                  onClick={() => handleQuickSearch(term)}
                  className="px-4 py-2 rounded-full bg-secondary text-sm hover:bg-accent transition-colors"
                >
                  {term}
                </button>
              ))}
            </div>
          </section>

          {/* Suggested Searches */}
          <section className="mb-8">
            <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3">
              Suggested Searches
            </h2>
            <div className="flex flex-wrap gap-2">
              {suggestedSearches.map((term) => (
                <button
                  key={term}
                  onClick={() => handleQuickSearch(term)}
                  className="px-4 py-2 rounded-full border border-border text-sm hover:bg-secondary transition-colors"
                >
                  {term}
                </button>
              ))}
            </div>
          </section>

          {/* Trending */}
          <section>
            <h2 className="text-lg font-semibold mb-4">Trending Now</h2>
            <EmptyGridPlaceholder count={8} />
          </section>
        </>
      )}
    </div>
  );
}
