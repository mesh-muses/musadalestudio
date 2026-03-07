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
    <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
        >
          <div
            className="bg-secondary/50 rounded-lg border border-border animate-pulse aspect-[3/4] md:aspect-[3/2] responsive-column-height-tall"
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
