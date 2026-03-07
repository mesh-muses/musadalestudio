import { useState } from "react";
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
    const [activeTab, setActiveTab] = useState<"finished" | "work-in-progress">("work-in-progress");
    const { setIsCreateClusterModalOpen } = useApp();

    return (
        <div className="p-6 pb-20">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center text-center mb-8 relative"
            >
                <h1 className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-light tracking-widest uppercase mb-4">
                    MY WORKSHELF
                </h1>
                <p className="text-muted-foreground mb-6">
                    Manage your creative projects and collaborations
                </p>

                {/* Toggle Menu */}
                <div className="mb-8 w-full max-w-md">
                    <div className="grid grid-cols-2 bg-muted/30 rounded-xl h-9 md:h-10 items-center overflow-hidden p-0.5">
                        <button
                            onClick={() => setActiveTab("finished")}
                            className={`relative h-full px-4 md:px-5 text-[10px] md:text-xs font-medium uppercase tracking-widest transition-all whitespace-nowrap flex items-center justify-center ${activeTab === "finished"
                                ? "bg-white text-black shadow-sm rounded-md"
                                : "text-muted-foreground hover:text-foreground hover:bg-white/5 rounded-md"
                                }`}
                        >
                            FINISHED
                        </button>
                        <button
                            onClick={() => setActiveTab("work-in-progress")}
                            className={`relative h-full px-4 md:px-5 text-[10px] md:text-xs font-medium uppercase tracking-widest transition-all whitespace-nowrap flex items-center justify-center gap-2 ${activeTab === "work-in-progress"
                                ? "bg-white text-black shadow-sm rounded-lg"
                                : "text-muted-foreground hover:text-foreground hover:bg-white/5 rounded-lg"
                                }`}
                        >
                            WORK IN PROGRESS
                            <Lock className="h-3 w-3" />
                        </button>
                    </div>
                </div>
            </motion.div>

            {/* Section Heading */}
            <div className="mb-6">
                <h2 className="text-base md:text-lg lg:text-xl xl:text-2xl font-semibold">
                    {activeTab === "finished" ? "My finished projects" : "Brainstorming project ideas"}
                </h2>
            </div>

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
                        <div className="relative aspect-[4/3] bg-secondary/50 rounded-lg border border-border mb-3 overflow-hidden group-hover:border-muted-foreground/50 transition-all responsive-column-height-square">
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
                    className="aspect-[4/3] rounded-lg border-2 border-dashed border-border hover:border-muted-foreground/50 transition-colors flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-foreground responsive-column-height-square"
                >
                    <Plus className="h-8 w-8" />
                    <span className="text-sm font-medium">Create Project</span>
                </motion.button>
            </div>
        </div>
    );
}
