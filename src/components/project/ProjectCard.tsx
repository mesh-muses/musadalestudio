import { motion } from "framer-motion";
import { FolderOpen, Lock, Globe } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export interface ProjectItem {
    id: string;
    name: string;
    count: number;
    isPrivate: boolean;
    type: "project" | "cluster";
    status?: "planning" | "ongoing" | "out_for_call" | "completed";
    thumbnail?: string;
}

export interface ProjectCardProps {
    project: ProjectItem;
    index?: number;
}

export function ProjectCard({ project, index = 0 }: ProjectCardProps) {
    const navigate = useNavigate();

    const getStatusLabel = (status?: string) => {
        switch (status) {
            case "planning": return "Planning";
            case "ongoing": return "On-going";
            case "out_for_call": return "Out for call";
            case "completed": return "Completed";
            default: return "";
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="group cursor-pointer"
            onClick={() => navigate(`/project/${project.id}`)}
        >
            <div className="relative aspect-[3/2] bg-secondary/50 rounded-lg border border-border mb-3 overflow-hidden group-hover:border-muted-foreground/50 transition-all responsive-column-height-square">
                {/* Placeholder Grid / Single Card / Thumbnail */}
                <div className="absolute inset-0 p-1.5">
                    {project.thumbnail ? (
                        <div className="w-full h-full rounded overflow-hidden">
                            <img
                                src={project.thumbnail}
                                alt={project.name}
                                className="w-full h-full object-cover"
                            />
                        </div>
                    ) : (
                        <div className="w-full h-full opacity-50">
                            {project.type === "cluster" ? (
                                <div className="grid grid-cols-2 gap-2 h-full">
                                    {Array.from({ length: 4 }).map((_, j) => (
                                        <div key={j} className="bg-muted rounded animate-pulse" />
                                    ))}
                                </div>
                            ) : (
                                <div className="bg-muted w-full h-full rounded animate-pulse border-2 border-border/30" />
                            )}
                        </div>
                    )}
                </div>

                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-background/80 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-4">
                    <Button
                        variant="outline"
                        size="sm"
                        className="text-[10px] uppercase font-bold px-3 border-white/20 hover:bg-white hover:text-black transition-all"
                        onClick={(e) => {
                            e.stopPropagation();
                            toast.info("Move to cluster", {
                                description: "Select a cluster to move this project into."
                            });
                        }}
                    >
                        MOVE
                    </Button>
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

            <div className="flex flex-col">
                <div className="flex items-center justify-between gap-2">
                    <h3 className="font-medium group-hover:text-primary transition-colors text-sm truncate flex-1">
                        {project.name}
                    </h3>
                    {project.status && (
                        <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[10px] text-muted-foreground/60 uppercase tracking-tighter">
                                {getStatusLabel(project.status)}
                            </span>
                            <div className="flex items-center">
                                {project.status === "planning" && (
                                    <div className="w-2 h-2 rounded-full border border-yellow-400 bg-transparent shadow-[0_0_4px_rgba(250,204,21,0.5)]" />
                                )}
                                {project.status === "ongoing" && (
                                    <div className="w-2 h-2 rounded-full bg-yellow-400 shadow-[0_0_4px_rgba(250,204,21,0.5)]" />
                                )}
                                {project.status === "out_for_call" && (
                                    <div className="w-2 h-2 rounded-full bg-blue-400 shadow-[0_0_4px_rgba(96,165,250,0.5)]" />
                                )}
                                {project.status === "completed" && (
                                    <div className="w-2 h-2 rounded-full bg-green-400 shadow-[0_0_4px_rgba(74,222,128,0.5)]" />
                                )}
                            </div>
                        </div>
                    )}
                </div>
                <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5">
                    {project.type === "cluster" ? `${project.count} PROJECTS` : "INDIVIDUAL PROJECT"}
                </p>
            </div>
        </motion.div>
    );
}
