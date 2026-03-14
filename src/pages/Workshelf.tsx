import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Plus, FolderOpen, Lock, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { useSearchParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface ProjectItem {
    id: string;
    name: string;
    count: number;
    isPrivate: boolean;
    type: "project" | "cluster";
    status?: "planning" | "ongoing" | "out_for_call" | "completed";
    thumbnail?: string;
}

export default function Workshelf() {
    const [searchParams] = useSearchParams();
    const tabParam = searchParams.get("tab");
    const isNew = searchParams.get("new") === "true";

    const [activeTab, setActiveTab] = useState<"my-projects" | "work-in-progress">(
        (tabParam === "finished" || tabParam === "my-projects") ? "my-projects" : "work-in-progress"
    );
    const navigate = useNavigate();
    const { setIsCreateClusterModalOpen } = useApp();

    const [projects, setProjects] = useState<ProjectItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const passedTitle = searchParams.get("title");

    useEffect(() => {
        const fetchProjects = async () => {
            setIsLoading(true);
            try {
                const { data: { user } } = await supabase.auth.getUser();
                if (!user) return;

                const { data, error } = await supabase
                    .from('projects')
                    .select('*')
                    .eq('user_id', user.id)
                    .order('created_at', { ascending: false });

                if (error) throw error;

                if (data) {
                    const mappedProjects: ProjectItem[] = data.map(p => ({
                        id: p.id,
                        name: p.title,
                        count: 0,
                        isPrivate: true, // Assuming internal for now
                        type: "project",
                        status: p.status,
                        thumbnail: p.thumbnail
                    }));
                    setProjects(mappedProjects);
                }
            } catch (error) {
                console.error('Error fetching projects:', error);
                toast.error("Failed to load projects");
            } finally {
                setIsLoading(false);
            }
        };

        fetchProjects();
    }, []);

    // Filter projects based on the active tab
    const displayProjects = projects.filter(p => {
        if (activeTab === "my-projects") return p.status === "completed";
        return p.status !== "completed"; // WIP gets everything else
    });

    useEffect(() => {
        if (tabParam === "finished" || tabParam === "my-projects") {
            setActiveTab("my-projects");
        } else if (tabParam === "work-in-progress" || tabParam === "wip") {
            setActiveTab("work-in-progress");
        }
    }, [tabParam]);

    return (
        <div className="p-6 pb-20">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center text-center mb-8 relative"
            >
                <h1 className="text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-light tracking-widest uppercase mb-4">
                    MY WORKSHELF
                </h1>
                <p className="text-muted-foreground mb-6">
                    Manage your creative projects and collaborations
                </p>

                {/* Toggle Menu + Add Project CTA */}
                <div className="mb-8 relative flex items-center justify-center w-full">
                    <div className="w-full max-w-md">
                        <div className="grid grid-cols-2 bg-muted/30 rounded-xl h-9 md:h-10 items-center overflow-hidden p-0.5">
                            <button
                                onClick={() => setActiveTab("my-projects")}
                                className={`relative h-full px-4 md:px-5 text-[10px] md:text-xs font-medium uppercase tracking-widest transition-all whitespace-nowrap flex items-center justify-center ${activeTab === "my-projects"
                                    ? "bg-white text-black shadow-sm rounded-md"
                                    : "text-muted-foreground hover:text-foreground hover:bg-white/5 rounded-md"
                                    }`}
                            >
                                MY PROJECTS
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
                    <button
                        onClick={() => navigate("/newproject")}
                        className="absolute right-0 h-9 md:h-10 px-4 md:px-5 text-[10px] md:text-xs font-medium uppercase tracking-widest rounded-xl border border-white/60 bg-transparent text-white hover:bg-[#4A7BB0] hover:border-[#4A7BB0] hover:text-white transition-all whitespace-nowrap flex items-center gap-1.5"
                    >
                        <Plus className="h-3 w-3" />
                        ADD PROJECT
                    </button>
                </div>
            </motion.div>

            {/* Section Heading */}
            <div className="mb-6">
                <h2 className="text-base md:text-lg lg:text-xl xl:text-2xl font-semibold">
                    {activeTab === "my-projects" ? "My projects" : "Brainstorming project ideas"}
                </h2>
            </div>

            {/* Projects Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {displayProjects.map((project, i) => (
                    <motion.div
                        key={`${project.id}-${i}`}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="group cursor-pointer"
                        onClick={() => navigate(`/project/${project.id}`)}
                    >
                        <div className="relative aspect-[3/2] bg-secondary/50 rounded-lg border border-border mb-3 overflow-hidden group-hover:border-muted-foreground/50 transition-all responsive-column-height-square">
                            {/* Placeholder Grid / Single Card / Thumbnail */}
                            <div className="absolute inset-0 p-3">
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
                                <FolderOpen className="h-8 w-8 text-muted-foreground" />
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="text-[10px] uppercase font-bold px-3 border-white/20 hover:bg-white hover:text-black transition-all"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            navigate(`/project/${project.id}`);
                                        }}
                                    >
                                        OPEN
                                    </Button>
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
                            <h3 className="font-medium group-hover:text-primary transition-colors text-sm truncate">
                                {project.name}
                            </h3>
                            <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5">
                                {project.type === "cluster" ? `${project.count} PROJECTS` : "INDIVIDUAL PROJECT"}
                            </p>
                        </div>
                    </motion.div>
                ))}

                {/* Create New Cluster Card */}
                <motion.button
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: displayProjects.length * 0.05 }}
                    onClick={() => setIsCreateClusterModalOpen(true)}
                    className="aspect-[3/2] rounded-lg border-2 border-dashed border-border hover:border-muted-foreground/50 transition-colors flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-foreground responsive-column-height-square"
                >
                    <Plus className="h-8 w-8" />
                    <span className="text-xs font-semibold uppercase tracking-widest">Create Cluster</span>
                </motion.button>
            </div >
        </div >
    );
}
