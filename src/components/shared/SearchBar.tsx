import { Search, Upload, Palette } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useApp } from "@/contexts/AppContext";

export function SearchBar() {
  const navigate = useNavigate();
  const { setIsCommandPaletteOpen } = useApp();
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <form 
      onSubmit={handleSearch}
      className="w-full max-w-2xl mx-auto mb-8"
    >
      <div 
        className={`
          relative flex items-center gap-2 px-4 py-3 rounded-full 
          bg-secondary/50 border transition-all duration-200
          ${searchFocused ? "border-muted-foreground/50 bg-secondary" : "border-transparent"}
        `}
      >
        <Search className="h-5 w-5 text-muted-foreground shrink-0" />
        <input
          type="text"
          placeholder="Search for inspiration..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        
        {/* Search Options */}
        <div className="flex items-center gap-1">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-full hover:bg-muted"
              >
                <Palette className="h-4 w-4 text-muted-foreground" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-3" align="end">
              <p className="text-sm font-medium mb-2">Search by color</p>
              <div className="grid grid-cols-6 gap-2">
                {["#ef4444", "#f97316", "#eab308", "#22c55e", "#3b82f6", "#8b5cf6", "#ec4899", "#000000", "#ffffff", "#6b7280", "#78716c", "#a3e635"].map((color) => (
                  <button
                    key={color}
                    type="button"
                    className="w-8 h-8 rounded-full border border-border hover:scale-110 transition-transform"
                    style={{ backgroundColor: color }}
                    onClick={() => setSearchQuery(`color:${color}`)}
                  />
                ))}
              </div>
            </PopoverContent>
          </Popover>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-full hover:bg-muted"
          >
            <Upload className="h-4 w-4 text-muted-foreground" />
          </Button>
        </div>

        {/* Keyboard Shortcut */}
        <kbd 
          className="hidden sm:inline-flex h-6 items-center gap-1 rounded border border-border bg-muted px-2 text-[10px] text-muted-foreground cursor-pointer hover:bg-accent"
          onClick={() => setIsCommandPaletteOpen(true)}
        >
          <span className="text-xs">⌘</span>K
        </kbd>
      </div>
    </form>
  );
}
