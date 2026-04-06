import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, FolderOpen, Lock, Globe, Trash2, Search, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { useSearchParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { EmptyGridPlaceholder } from "@/components/shared/ContentGrid";
import { ProjectCard, type ProjectItem } from "@/components/project/ProjectCard";
import { Input } from "@/components/ui/input";

export default function Workshelf() {
    const [searchParams, setSearchParams] = useSearchParams();
    const tabParam = searchParams.get("tab");
    const isNew = searchParams.get("new") === "true";

    const [activeTab, setActiveTab] = useState<"my-projects" | "work-in-progress" | "recycle-bin">(
        (tabParam === "finished" || tabParam === "my-projects") ? "my-projects" : "work-in-progress"
    );
    const navigate = useNavigate();
    const { setIsCreateClusterModalOpen, setActiveWorkshelfTab } = useApp();

    useEffect(() => {
        if (activeTab) {
            setActiveWorkshelfTab(activeTab);
            setSearchParams({ tab: activeTab }, { replace: true });
        }
    }, [activeTab, setActiveWorkshelfTab, setSearchParams]);

    const [projects, setProjects] = useState<ProjectItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [showSearchDropdown, setShowSearchDropdown] = useState(false);
    const searchContainerRef = useRef<HTMLDivElement>(null);

    const passedTitle = searchParams.get("title");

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
                    count: data.filter(inner => inner.parent_id === p.id && !inner.deleted_at).length,
                    isPrivate: (p.status === "planning" || !p.status) ? true : false,
                    type: p.is_cluster ? "cluster" : "project",
                    status: p.status,
                    thumbnail: p.thumbnail,
                    deleted_at: p.deleted_at,
                    parent_id: p.parent_id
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

    useEffect(() => {
        fetchProjects();
    }, []);

    // Filter projects based on the active tab
    const displayProjects = projects.filter(p => {
        const isDeleted = !!p.deleted_at;
        if (activeTab === "recycle-bin") {
            return isDeleted;
        }
        if (isDeleted) return false; // Hide from standard tabs

        if (activeTab === "my-projects") {
            return (p.status === "ongoing" || p.status === "completed") && !p.parent_id;
        }
        return (p.status === "planning" || !p.status) && !p.parent_id;
    });

    const searchResults = projects.filter(p => {
        const isDeleted = !!p.deleted_at;
        if (activeTab === "recycle-bin") {
            if (!isDeleted) return false;
        } else {
            if (isDeleted) return false;
        }

        if (activeTab === "my-projects") {
            if (!(p.status === "ongoing" || p.status === "completed")) return false;
        } else {
            if (!(p.status === "planning" || !p.status)) return false;
        }

        return p.name.toLowerCase().includes(searchQuery.toLowerCase());
    });

    const handleSearchSubmit = (item: ProjectItem) => {
        if (item.parent_id) {
            navigate(`/cluster/${item.parent_id}#project-${item.id}`);
        } else {
            const element = document.getElementById(`project-${item.id}`);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
            }
        }
        setShowSearchDropdown(false);
        setSearchQuery("");
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
                setShowSearchDropdown(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        if (!isLoading && window.location.hash) {
            const elementId = window.location.hash.substring(1);
            setTimeout(() => {
                const element = document.getElementById(elementId);
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth' });
                }
            }, 600);
        }
    }, [isLoading]);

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
                <h1 className="text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-light tracking-widest uppercase mb-8">
                    MY WORKSHELF <span className="text-muted-foreground font-thin">{activeTab.replace(/-/g, " ").toUpperCase()}</span>
                </h1>

                {/* Toggle Menu + Add Project CTA */}
                {/* Toggle Menu + Add Project CTA */}
                <div className="mb-12 max-w-[1000px] mx-auto flex flex-col md:flex-row gap-4 items-center w-full" ref={searchContainerRef}>
                    {/* Search Form - Left, takes remaining space */}
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            if (searchResults.length > 0) handleSearchSubmit(searchResults[0]);
                        }}
                        className="relative z-50 text-left flex-1 w-full order-2 md:order-1"
                    >
                        <Input
                            type="text"
                            placeholder="Search projects..."
                            value={searchQuery}
                            onChange={(e) => {
                                setSearchQuery(e.target.value);
                                if (e.target.value.trim().length > 0) setShowSearchDropdown(true);
                            }}
                            onFocus={() => {
                                if (searchQuery.trim().length > 0) setShowSearchDropdown(true);
                            }}
                            className="pl-4 pr-10 h-9 md:h-10 py-1 text-sm md:text-base bg-secondary/50 border-border focus:bg-background transition-all w-full rounded-xl"
                        />
                        <button
                            type="submit"
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 hover:bg-secondary rounded-full transition-colors"
                        >
                            <Search className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                        </button>

                        {/* Dropdown Results */}
                        <AnimatePresence>
                            {showSearchDropdown && searchQuery.trim().length > 0 && (
                                <motion.div
                                    initial={{ opacity: 0, y: -5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -5 }}
                                    transition={{ duration: 0.15 }}
                                    className="absolute top-full left-0 right-0 mt-2 bg-background border border-border rounded-xl shadow-2xl z-[100] max-h-[300px] overflow-y-auto text-left"
                                >
                                    {searchResults.length > 0 ? (
                                        <div className="py-2">
                                            {searchResults.map((result) => (
                                                <button
                                                    key={result.id}
                                                    onClick={() => handleSearchSubmit(result)}
                                                    className="w-full px-4 py-2 flex items-center gap-3 hover:bg-secondary/50 transition-colors text-left"
                                                >
                                                    <div className="w-8 h-8 rounded-md overflow-hidden bg-secondary flex-shrink-0">
                                                        {result.thumbnail ? (
                                                            <img src={result.thumbnail} alt={result.name} className="w-full h-full object-cover" />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center bg-muted/30">
                                                                <FolderOpen className="h-4 w-4 text-muted-foreground" />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <span className="font-medium text-foreground truncate text-sm block">{result.name}</span>
                                                        {result.parent_id && (
                                                            <span className="text-[10px] text-muted-foreground">Inside Cluster</span>
                                                        )}
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="p-4 text-center text-muted-foreground text-sm">No results found</div>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </form>

                    {/* Toggle Menu - Right, fixed width or auto */}
                    <div className="w-full md:w-auto flex-1 md:flex-initial order-1 md:order-2 flex-shrink-0 flex items-center gap-3">
                        <div className="grid grid-cols-2 bg-muted/30 rounded-xl h-9 md:h-10 items-center overflow-hidden p-0.5 flex-1 w-full">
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

                        <button
                            onClick={() => setActiveTab("recycle-bin")}
                            className={`h-9 md:h-10 px-3 md:px-4 text-[10px] md:text-xs font-medium uppercase tracking-widest rounded-xl border transition-all whitespace-nowrap flex items-center justify-center ${activeTab === "recycle-bin"
                                ? "bg-red-500 text-white font-bold border-red-500 shadow-sm"
                                : "border-red-500 text-red-500 bg-transparent hover:bg-red-500 hover:text-white"
                                }`}
                            title="Recycle bin"
                        >
                            <Trash2 className="h-4 w-4" />
                        </button>
                    </div>
                </div>

                {activeTab === "recycle-bin" && (
                    <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-base text-muted-foreground/80 text-center mt-[-10px] mb-8 max-w-[1000px] w-full mx-auto font-medium"
                    >
                        NOTE: Deleted projects stay in the Recycle Bin for 30 days before they are permanently removed.
                    </motion.p>
                )}
            </motion.div>

            {/* Split Clusters and Projects */}
            {isLoading ? (
                <div className="mt-6">
                    <EmptyGridPlaceholder
                        count={8}
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                    />
                </div>
            ) : (
                <div className="space-y-12 mt-6">
                    {/* Clusters Section */}
                    {(displayProjects.filter(p => p.type === "cluster").length > 0 || activeTab !== "recycle-bin") && (
                        <div className="space-y-4">
                            <h3 className="text-xs md:text-sm font-medium tracking-widest uppercase text-muted-foreground">
                                PROJECT CLUSTERS
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pt-6">
                                {displayProjects.filter(p => p.type === "cluster").map((project, i) => (
                                    <div key={project.id} id={`project-${project.id}`}>
                                        <ProjectCard
                                            project={project}
                                            index={i}
                                            onRefresh={fetchProjects}
                                        />
                                    </div>
                                ))}

                                {/* Create New Cluster Card */}
                                {activeTab !== "recycle-bin" && (
                                    <motion.button
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: displayProjects.filter(p => p.type === "cluster").length * 0.05 }}
                                        onClick={() => setIsCreateClusterModalOpen(true)}
                                        className="aspect-[3/2] w-[80%] mx-auto rounded-lg border-2 border-dashed border-border hover:border-muted-foreground/50 transition-colors flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-foreground relative z-20 cursor-pointer"
                                    >
                                        <Plus className="h-8 w-8" />
                                        <span className="text-xs font-semibold uppercase tracking-widest">Create Cluster</span>
                                    </motion.button>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Divider */}
                    {(activeTab !== "recycle-bin" || (displayProjects.filter(p => p.type === "cluster").length > 0 && displayProjects.filter(p => p.type === "project").length > 0)) && (
                        <hr className="border-white/10" />
                    )}

                    {/* Projects Section */}
                    {true && (
                        <div className="space-y-4">
                            <h3 className="text-xs md:text-sm font-medium tracking-widest uppercase text-muted-foreground">
                                {activeTab === "recycle-bin" ? "ARCHIVED PROJECTS" : "PROJECTS"}
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {displayProjects.filter(p => p.type === "project").map((project, i) => (
                                    <div key={project.id} id={`project-${project.id}`}>
                                        <ProjectCard
                                            project={project}
                                            index={i + displayProjects.filter(p => p.type === "cluster").length}
                                            onRefresh={fetchProjects}
                                        />
                                    </div>
                                ))}

                                {/* Add Project Card */}
                                {activeTab !== "recycle-bin" && (
                                    <motion.button
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: (displayProjects.filter(p => p.type === "project").length + 1) * 0.05 }}
                                        onClick={() => navigate("/project/new")}
                                        className="aspect-[3/2] w-full rounded-lg border-2 border-dashed border-border hover:border-muted-foreground/50 transition-colors flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-foreground relative z-20 cursor-pointer"
                                    >
                                        <Plus className="h-8 w-8" />
                                        <span className="text-xs font-semibold uppercase tracking-widest">ADD PROJECT</span>
                                    </motion.button>
                                )}

                                {/* Empty State Box for Recycle Bin */}
                                {activeTab === "recycle-bin" && displayProjects.length === 0 && (
                                    <div className="aspect-[3/2] w-full rounded-lg border-2 border-dashed border-border" />
                                )}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div >
    );
}
