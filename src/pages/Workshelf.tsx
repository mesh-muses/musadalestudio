import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Plus, FolderOpen, Lock, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { useSearchParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { EmptyGridPlaceholder } from "@/components/shared/ContentGrid";
import { ProjectCard, type ProjectItem } from "@/components/project/ProjectCard";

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
        if (activeTab === "my-projects") {
            return p.status === "ongoing" || p.status === "completed";
        }
        // Work in progress should show "planning" status projects,
        // and also handle projects with no status yet as WIP.
        return p.status === "planning" || !p.status;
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
            {isLoading ? (
                <EmptyGridPlaceholder 
                    count={8} 
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" 
                />
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {displayProjects.map((project, i) => (
                        <ProjectCard
                            key={`${project.id}-${i}`}
                            project={project}
                            index={i}
                        />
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
            )}
        </div >
    );
}
