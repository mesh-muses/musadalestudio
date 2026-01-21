import { motion } from "framer-motion";

interface ContentGridProps {
  columns?: number;
  children?: React.ReactNode;
}

export function ContentGrid({ children }: ContentGridProps) {
  return (
    <div className="masonry-grid">
      {children}
    </div>
  );
}

export function EmptyGridPlaceholder({ count = 12 }: { count?: number }) {
  return (
    <div className="masonry-grid">
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          className="masonry-item"
        >
          <div 
            className="bg-secondary/50 rounded-lg border border-border animate-pulse"
            style={{ 
              height: `${Math.floor(Math.random() * 200) + 150}px`,
            }}
          />
        </motion.div>
      ))}
    </div>
  );
}

export function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-8 w-48 bg-secondary rounded animate-pulse" />
      <EmptyGridPlaceholder count={8} />
    </div>
  );
}
