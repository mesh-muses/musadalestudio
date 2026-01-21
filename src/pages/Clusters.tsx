import { motion } from "framer-motion";
import { Plus, FolderOpen, Lock, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";

const clusters = [
  { name: "UI Inspiration", count: 48, isPrivate: false },
  { name: "Color Palettes", count: 23, isPrivate: false },
  { name: "Typography", count: 31, isPrivate: true },
  { name: "Brand References", count: 15, isPrivate: true },
  { name: "Mobile Designs", count: 67, isPrivate: false },
  { name: "Dark Mode UIs", count: 42, isPrivate: false },
];

export default function Clusters() {
  const { setIsCreateClusterModalOpen } = useApp();

  return (
    <div className="p-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-6"
      >
        <div>
          <h1 className="text-2xl font-bold mb-1">My Clusters</h1>
          <p className="text-muted-foreground">
            Organize your saved inspiration into collections
          </p>
        </div>
        <Button onClick={() => setIsCreateClusterModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          New Cluster
        </Button>
      </motion.div>

      {/* Clusters Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {clusters.map((cluster, i) => (
          <motion.div
            key={cluster.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="group cursor-pointer"
          >
            <div className="relative aspect-[4/3] bg-secondary/50 rounded-lg border border-border mb-3 overflow-hidden group-hover:border-muted-foreground/50 transition-all">
              {/* Placeholder Grid */}
              <div className="absolute inset-0 grid grid-cols-2 gap-1 p-2 opacity-50">
                {Array.from({ length: 4 }).map((_, j) => (
                  <div
                    key={j}
                    className="bg-muted rounded animate-pulse"
                  />
                ))}
              </div>

              {/* Hover Overlay */}
              <div className="absolute inset-0 bg-background/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <FolderOpen className="h-8 w-8 text-muted-foreground" />
              </div>

              {/* Privacy Badge */}
              <div className="absolute top-2 right-2">
                {cluster.isPrivate ? (
                  <div className="p-1.5 rounded-full bg-background/80 backdrop-blur">
                    <Lock className="h-3 w-3 text-muted-foreground" />
                  </div>
                ) : (
                  <div className="p-1.5 rounded-full bg-background/80 backdrop-blur">
                    <Globe className="h-3 w-3 text-muted-foreground" />
                  </div>
                )}
              </div>
            </div>

            <h3 className="font-medium group-hover:text-primary transition-colors">
              {cluster.name}
            </h3>
            <p className="text-sm text-muted-foreground">
              {cluster.count} elements
            </p>
          </motion.div>
        ))}

        {/* Create New Cluster Card */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: clusters.length * 0.05 }}
          onClick={() => setIsCreateClusterModalOpen(true)}
          className="aspect-[4/3] rounded-lg border-2 border-dashed border-border hover:border-muted-foreground/50 transition-colors flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-foreground"
        >
          <Plus className="h-8 w-8" />
          <span className="text-sm font-medium">Create Cluster</span>
        </motion.button>
      </div>
    </div>
  );
}
