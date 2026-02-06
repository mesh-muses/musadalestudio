import { motion } from "framer-motion";
import { Plus, FolderOpen, Lock, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";

const projects = [
    { name: "Summer Collection", count: 12, isPrivate: false },
    { name: "Brand Guidelines", count: 5, isPrivate: true },
    { name: "Photography Assets", count: 28, isPrivate: false },
    { name: "Mood Boards", count: 15, isPrivate: false },
    { name: "Social Media Kits", count: 42, isPrivate: true },
    { name: "Archive 2024", count: 8, isPrivate: true },
];

export default function Workshelf() {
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
                    <h1 className="text-2xl font-bold mb-1">My Workshelf</h1>
                    <p className="text-muted-foreground">
                        Manage your creative projects and collaborations
                    </p>
                </div>
                <Button onClick={() => setIsCreateClusterModalOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    New Project
                </Button>
            </motion.div>

            {/* Projects Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {projects.map((project, i) => (
                    <motion.div
                        key={project.name}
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
                                {project.isPrivate ? (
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
                            {project.name}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                            {project.count} items
                        </p>
                    </motion.div>
                ))}

                {/* Create New Project Card */}
                <motion.button
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: projects.length * 0.05 }}
                    onClick={() => setIsCreateClusterModalOpen(true)}
                    className="aspect-[4/3] rounded-lg border-2 border-dashed border-border hover:border-muted-foreground/50 transition-colors flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-foreground"
                >
                    <Plus className="h-8 w-8" />
                    <span className="text-sm font-medium">Create Project</span>
                </motion.button>
            </div>
        </div>
    );
}
