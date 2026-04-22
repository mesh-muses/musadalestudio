import { Sun, Moon } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <Button variant="ghost" size="icon" className="shrink-0 w-[2rem] h-[2rem] lg:w-[2.25rem] lg:h-[2.25rem] rounded-full">
        <div className="w-[1.25rem] h-[1.25rem]" />
      </Button>
    );
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="shrink-0 w-[2rem] h-[2rem] lg:w-[2.25rem] lg:h-[2.25rem] rounded-full bg-white/10 hover:bg-white/20 dark:bg-white/10 dark:hover:bg-white/20 transition-all text-white dark:text-white"
    >
      {theme === "dark" ? (
        <Sun className="w-[1rem] h-[1rem] lg:w-[1.25rem] lg:h-[1.25rem]" />
      ) : (
        <Moon className="w-[1rem] h-[1rem] lg:w-[1.25rem] lg:h-[1.25rem] text-black" />
      )}
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}
