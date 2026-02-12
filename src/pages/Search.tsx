import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Search as SearchIcon, User, ArrowRight, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "@/contexts/AppContext";

interface SearchResult {
  id: string;
  muse_name: string;
  photo_url: string | null;
}

export default function Search() {
  const [activeTab, setActiveTab] = useState<"muses" | "projects">("muses");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]); // Grid results
  const [dropdownResults, setDropdownResults] = useState<SearchResult[]>([]); // Dropdown results
  const [loading, setLoading] = useState(false);
  const [dropdownLoading, setDropdownLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { user, setIsLoginModalOpen } = useApp();

  // Debounced search for dropdown
  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.trim().length > 0 && activeTab === "muses") {
        performDropdownSearch(query);
      } else {
        setDropdownResults([]);
        setShowDropdown(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query, activeTab]);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const performDropdownSearch = async (searchQuery: string) => {
    if (activeTab === "projects") return;

    setDropdownLoading(true);
    try {
      const { data, error } = await (supabase as any).rpc("search_users_by_muse_name", {
        search_query: searchQuery,
      });

      if (error) throw error;
      setDropdownResults(data || []);
      setShowDropdown(true);
    } catch (error) {
      console.error("Dropdown search error:", error);
    } finally {
      setDropdownLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    if (activeTab === "projects") return;

    setShowDropdown(false); // Close dropdown on full search
    setLoading(true);
    setHasSearched(true);
    setResults([]);

    try {
      const { data, error } = await (supabase as any).rpc("search_users_by_muse_name", {
        search_query: query,
      });

      if (error) throw error;
      setResults(data || []);
    } catch (error) {
      console.error("Full search error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleProfileClick = (userId: string) => {
    if (!user) {
      setIsLoginModalOpen(true);
      return;
    }
    navigate(`/profile/${userId}`);
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-20" onClick={() => setShowDropdown(false)}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-[1200px] mx-auto px-6 lg:px-10 pt-20 lg:pt-32 space-y-12"
        onClick={(e) => e.stopPropagation()} // Prevent close when clicking inside content
      >
        <div className="w-full mx-auto text-center relative" ref={searchContainerRef}>
          <h1 className="text-3xl md:text-4xl font-light tracking-widest text-center uppercase mb-8">
            SEARCH MUSES
          </h1>

          {/* Toggle Menu */}
          <div className="mb-8 w-full">
            <div className="grid grid-cols-2 bg-muted/30 p-1 rounded-xl">
              <button
                onClick={() => {
                  setActiveTab("muses");
                  setQuery("");
                  setResults([]);
                  setHasSearched(false);
                }}
                className={`relative py-2 md:py-3 text-xs md:text-sm font-medium uppercase tracking-widest transition-all rounded-lg ${activeTab === "muses"
                  ? "bg-white text-black shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                  }`}
              >
                MUSES
              </button>
              <button
                onClick={() => {
                  setActiveTab("projects");
                  setQuery("");
                  setResults([]);
                  setHasSearched(false);
                }}
                className={`relative py-2 md:py-3 text-xs md:text-sm font-medium uppercase tracking-widest transition-all rounded-lg ${activeTab === "projects"
                  ? "bg-white text-black shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                  }`}
              >
                PROJECTS
              </button>
            </div>
          </div>

          <form onSubmit={handleSearch} className="relative z-50 text-left">
            <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder={activeTab === "muses" ? "Search by muse name..." : "Search projects..."}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (e.target.value.trim().length > 0) setShowDropdown(true);
              }}
              onFocus={() => {
                if (query.trim().length > 0) setShowDropdown(true);
              }}
              className="pl-12 pr-12 py-6 text-lg bg-secondary/50 border-border focus:bg-background transition-all"
              disabled={activeTab === "projects"}
            />
            <button
              type="submit"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 hover:bg-secondary rounded-full transition-colors"
              disabled={loading || activeTab === "projects"}
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              ) : (
                <ArrowRight className="h-5 w-5 text-muted-foreground hover:text-foreground" />
              )}
            </button>
          </form>

          {/* Dropdown Results */}
          <AnimatePresence>
            {showDropdown && (query.trim().length > 0) && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
                className="absolute top-full left-0 right-0 mt-2 bg-background border border-border rounded-xl shadow-2xl z-[100] max-h-[300px] overflow-y-auto text-left"
              >
                {dropdownLoading ? (
                  <div className="p-4 text-center text-muted-foreground text-sm">Searching...</div>
                ) : dropdownResults.length > 0 ? (
                  <div className="py-2">
                    {dropdownResults.map((result) => (
                      <button
                        key={result.id}
                        onClick={() => handleProfileClick(result.id)}
                        className="w-full px-4 py-3 flex items-center gap-3 hover:bg-secondary/50 transition-colors text-left"
                      >
                        <div className="w-8 h-8 rounded-full overflow-hidden bg-secondary flex-shrink-0">
                          {result.photo_url ? (
                            <img src={result.photo_url} alt={result.muse_name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-500 to-pink-500">
                              <User className="h-4 w-4 text-white" />
                            </div>
                          )}
                        </div>
                        <span className="font-medium text-foreground truncate">{result.muse_name}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 text-center text-muted-foreground text-sm">No results found</div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Full Grid Results */}
        <div className="mt-12">
          {activeTab === "projects" ? (
            <div className="py-20 text-center">
              <p className="text-xl text-muted-foreground mb-2">Project Search Coming Soon</p>
              <p className="text-sm text-muted-foreground/60">We are building this feature to help you find amazing projects.</p>
            </div>
          ) : loading ? (
            <div className="flex items-center justify-center py-20 text-muted-foreground">
              Searching the cosmos...
            </div>
          ) : hasSearched && results.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-xl text-muted-foreground mb-2">No muses found</p>
              <p className="text-sm text-muted-foreground/60">Try searching for a different name</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {results.map((result, index) => (
                <motion.div
                  key={result.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => handleProfileClick(result.id)}
                  className="group relative bg-secondary/20 hover:bg-secondary/40 border border-white/5 rounded-xl p-4 cursor-pointer transition-all hover:scale-[1.02] hover:border-white/10"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 md:w-14 md:h-14 rounded-full overflow-hidden bg-secondary flex-shrink-0 border border-white/10">
                      {result.photo_url ? (
                        <img
                          src={result.photo_url}
                          alt={result.muse_name}
                          className="w-full h-full object-cover transition-transform group-hover:scale-110"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-900/50 to-pink-900/50">
                          <User className="h-6 w-6 text-white/50" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base md:text-lg font-bold text-white group-hover:text-primary transition-colors truncate">
                        {result.muse_name}
                      </h3>
                      <p className="text-xs md:text-sm text-muted-foreground truncate">View Profile</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
