import { motion } from "framer-motion";
import { FolderOpen, Lock, Globe, ArrowRight, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/contexts/AppContext";

export interface ProjectItem {
    id: string;
    name: string;
    count: number;
    isPrivate: boolean;
    type: "project" | "cluster";
    status?: "planning" | "ongoing" | "out_for_call" | "completed";
    thumbnail?: string;
    deleted_at?: string;
    parent_id?: string | null;
}

export interface ProjectCardProps {
    project: ProjectItem;
    index?: number;
    isVisitor?: boolean;
}

export function ProjectCard({ project, index, isVisitor = false, onRefresh }: { project: ProjectItem, index: number, isVisitor?: boolean, onRefresh?: () => void }) {
    const navigate = useNavigate();
    const { setIsCreateClusterModalOpen, setEditingCluster, activeWorkshelfTab } = useApp();
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [confirmTitle, setConfirmTitle] = useState("");

    const [isMoveModalOpen, setIsMoveModalOpen] = useState(false);
    const [clusters, setClusters] = useState<any[]>([]);
    const [isLoadingClusters, setIsLoadingClusters] = useState(false);
    const [selectedClusterId, setSelectedClusterId] = useState<string | null>(null);
    const [deleteSubProjects, setDeleteSubProjects] = useState(false);
    
    // Restore conflict modal state
    const [isRestoreConflictModalOpen, setIsRestoreConflictModalOpen] = useState(false);
    const [conflictRenameValue, setConflictRenameValue] = useState("");

    const isDeleted = !!project.deleted_at;

    const getStatusLabel = (status?: string) => {
        switch (status) {
            case "planning": return "Planning";
            case "ongoing": return "On-going";
            case "out_for_call": return "Out for call";
            case "completed": return "Completed";
            default: return "";
        }
    };

    const handleRestore = async (e?: React.MouseEvent, titleToUse?: string, forceSameName: boolean = false) => {
        if (e) e.stopPropagation();
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const finalTitle = titleToUse || project.name;

            if (!forceSameName) {
                // Check if a project with the same name exists in workshelf (not deleted)
                const { data: existingProject, error: checkErr } = await supabase
                    .from('projects')
                    .select('id')
                    .ilike('title', finalTitle.trim())
                    .eq('user_id', user.id)
                    .is('deleted_at', null)
                    .neq('id', project.id);

                if (checkErr) throw checkErr;

                if (existingProject && existingProject.length > 0) {
                    if (!titleToUse) {
                        // Initial restore attempt, open conflict modal
                        setConflictRenameValue(project.name);
                        setIsRestoreConflictModalOpen(true);
                        return;
                    } else {
                        // Trying to rename but name still clashes
                        toast.error("A project with this name already exists in your workshelf.");
                        return;
                    }
                }
            }

            const { error } = await supabase
                .from('projects')
                .update({ 
                    title: finalTitle.trim(),
                    deleted_at: null 
                })
                .eq('id', project.id);

            if (error) throw error;
            toast.success("Project restored successfully");
            setIsRestoreConflictModalOpen(false);
            
            // Auto routing
            const targetTab = (project.status === "ongoing" || project.status === "completed") ? "my-projects" : "work-in-progress";
            navigate(`/workshelf?tab=${targetTab}`);

            if (onRefresh) onRefresh();
        } catch (error) {
            toast.error("Failed to restore project");
            console.error(error);
        }
    };

    useEffect(() => {
        const loadClusters = async () => {
            setIsLoadingClusters(true);
            try {
                const { data: { user } } = await supabase.auth.getUser();
                if (!user) return;

                let query = supabase
                    .from('projects')
                    .select('id, title, status')
                    .eq('user_id', user.id)
                    .is('deleted_at', null)
                    .eq('is_cluster', true);

                if (project.parent_id) {
                    query = query.neq('id', project.parent_id);
                }

                const activeTab = (activeWorkshelfTab as string) || "work-in-progress";

                if (activeTab === "my-projects") {
                    query = query.or('status.eq.ongoing,status.eq.completed');
                } else {
                    query = query.or('status.eq.planning,status.is.null');
                }

                const { data } = await query;
                if (data) setClusters(data);
            } catch (error) {
                console.error("Error loading clusters:", error);
            } finally {
                setIsLoadingClusters(false);
            }
        };

        if (isMoveModalOpen) loadClusters();
    }, [isMoveModalOpen, activeWorkshelfTab]);

    const handleMove = async (clusterId: string) => {
        try {
            const { error } = await supabase
                .from('projects')
                .update({ parent_id: clusterId === "standalone" ? null : clusterId })
                .eq('id', project.id);

            if (error) throw error;
            toast.success("Moved to cluster successfully");
            setIsMoveModalOpen(false);
            if (onRefresh) onRefresh();
        } catch (error) {
            toast.error("Failed to move project");
            console.error(error);
        }
    };

    const handleDelete = async () => {
        try {
            if (project.type === "cluster") {
                if (deleteSubProjects) {
                    // Soft delete all inner projects
                    const { error: subErr } = await supabase
                        .from('projects')
                        .update({ deleted_at: new Date().toISOString() })
                        .eq('parent_id', project.id);
                    if (subErr) throw subErr;
                } else {
                    // Ungroup items
                    const { error: upErr } = await supabase
                        .from('projects')
                        .update({ parent_id: null })
                        .eq('parent_id', project.id);
                    if (upErr) throw upErr;
                }

                // 2. Hard delete cluster
                const { error: delErr } = await supabase
                    .from('projects')
                    .delete()
                    .eq('id', project.id);
                if (delErr) throw delErr;

                toast.success(deleteSubProjects ? "Cluster and inner projects deleted" : "Cluster deleted, projects ungrouped");
            } else if (isDeleted) {
                // Permanent Delete
                const { error } = await supabase
                    .from('projects')
                    .delete()
                    .eq('id', project.id);
                if (error) throw error;
                toast.success("Project permanently deleted");
            } else {
                // Soft Delete (Recycle Bin)
                const { error } = await supabase
                    .from('projects')
                    .update({ 
                        deleted_at: new Date().toISOString(),
                        parent_id: null
                    })
                    .eq('id', project.id);
                if (error) throw error;
                toast.success("Project moved to Recycle Bin");
            }
            setIsDeleteModalOpen(false);
            if (onRefresh) onRefresh();
        } catch (error) {
            toast.error("An error occurred during deletion");
            console.error(error);
        }
    };

    return (
        <>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="group cursor-pointer relative"
                onClick={() => {
                    if (isVisitor) {
                        navigate(`/public/project/${project.id}`);
                    } else {
                        navigate(project.type === "cluster" ? `/cluster/${project.id}` : `/project/${project.id}`);
                    }
                }}
            >
                {/* Stack Effect for Clusters */}
                {project.type === "cluster" && (
                    <>
                        {/* Card 3 (Back) */}
                        <div className="absolute top-0 w-[80%] left-1/2 -translate-x-1/2 aspect-[3/2] bg-secondary/30 border border-border/10 rounded-lg translate-y-[-24px] scale-[0.92] z-10 transition-all duration-300 group-hover:translate-y-[-32px]" />
                        {/* Card 2 (Middle) */}
                        <div className="absolute top-0 w-[80%] left-1/2 -translate-x-1/2 aspect-[3/2] bg-secondary/50 border border-border/20 rounded-lg translate-y-[-12px] scale-[0.96] z-20 transition-all duration-300 group-hover:translate-y-[-16px]" />
                    </>
                )}

                <div className={`relative aspect-[3/2] rounded-lg border border-border mb-3 overflow-hidden group-hover:border-muted-foreground/50 transition-all responsive-column-height-square z-30 ${
                    project.type === "cluster" ? "w-[80%] mx-auto bg-secondary/50" : "w-full bg-transparent"
                }`}>
                    {/* Placeholder Grid / Single Card / Thumbnail */}
                    <div className={`absolute inset-0 ${project.type === "cluster" ? "p-0" : "p-1"}`}>
                        {project.thumbnail ? (
                            <div className={`w-full h-full overflow-hidden ${project.type === "cluster" ? "rounded-lg" : "rounded-md"}`}>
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

                    {/* Hover Overlay - Only display actions if NOT a visitor */}
                    {!isVisitor && (
                        <div className="absolute inset-0 bg-background/80 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-4">
                            <div className="flex gap-2">
                                {isDeleted ? (
                                <>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="text-[10px] uppercase font-bold px-3 border-white/20 hover:bg-green-500 hover:text-white hover:border-green-500 transition-all text-green-500 hover:scale-105"
                                        onClick={handleRestore}
                                    >
                                        RESTORE
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="text-[10px] uppercase font-bold px-3 border-white/20 hover:bg-red-500 hover:text-white hover:border-red-500 transition-all"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setIsDeleteModalOpen(true);
                                            setConfirmTitle("");
                                        }}
                                    >
                                        DELETE
                                    </Button>
                                </>
                            ) : (
                                <>
                                    {project.type === "cluster" ? (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="text-[10px] uppercase font-bold px-3 border-white/20 hover:bg-white hover:text-black transition-all"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setEditingCluster(project);
                                                setIsCreateClusterModalOpen(true);
                                            }}
                                        >
                                            EDIT
                                        </Button>
                                    ) : (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="text-[10px] uppercase font-bold px-3 border-white/20 hover:bg-white hover:text-black transition-all"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setIsMoveModalOpen(true);
                                            }}
                                        >
                                            MOVE
                                        </Button>
                                    )}
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="text-[10px] uppercase font-bold px-3 border-white/20 hover:bg-red-500 hover:text-white hover:border-red-500 transition-all"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setIsDeleteModalOpen(true);
                                            setConfirmTitle("");
                                        }}
                                    >
                                        DELETE
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>
                    )}

                    {/* Privacy Badge */}
                    <div className="absolute top-2 right-2">
                        <div className="px-2 py-1 rounded-md bg-background/90 backdrop-blur text-[9px] font-bold uppercase tracking-widest text-muted-foreground border border-white/5 select-none shadow-sm group-hover:bg-white group-hover:text-black transition-all duration-300">
                            {project.isPrivate ? "Private" : "Public"}
                        </div>
                    </div>
                </div>

                {/* Info Section */}
                <div className={`flex flex-col ${project.type === "cluster" ? "w-[80%] mx-auto" : "w-full"}`}>
                    <div className="flex items-center justify-between gap-2">
                        <h3 className="font-medium group-hover:text-primary transition-colors text-sm truncate flex-1">
                            {project.name}
                        </h3>
                        {project.status && project.type !== "cluster" && (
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

            <AlertDialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
                <AlertDialogContent className="bg-[#0a0a0a] border-white/10 text-white max-w-[500px] p-8 flex flex-col items-center text-center">
                    <AlertDialogHeader className="items-center w-full text-center sm:text-center">
                        <AlertDialogTitle className="text-xl md:text-2xl font-semibold text-white mb-2">
                            {project.type === "cluster" 
                                ? "Are you sure you want to delete this cluster?" 
                                : isDeleted 
                                    ? "Would you like to permanently delete the project?" 
                                    : "Are you sure you want to delete this project?"}
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-muted-foreground text-sm md:text-base leading-relaxed text-center">
                            {project.type === "cluster"
                                ? "By default this will ungroup all projects inside this cluster back to projects' section, check the box if otherwise"
                                : isDeleted 
                                    ? "Deleting this project from the Recycle bin will PERMANENTLY delete this project from your account." 
                                    : "You can recycle your project from the bin within 30 days."}
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    {project.type === "cluster" && (
                         <div className="flex items-center space-x-2 mt-4 select-none cursor-pointer w-full justify-center mb-2" onClick={() => setDeleteSubProjects(!deleteSubProjects)}>
                             <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${deleteSubProjects ? "bg-red-500 border-red-500" : "border-white/30 bg-white/5"}`}>
                                  {deleteSubProjects && <Check className="h-2.5 w-2.5 text-white" />}
                             </div>
                             <Label className="text-xs uppercase tracking-wider text-muted-foreground/80 cursor-pointer">
                                  Delete the projects within the cluster as well
                             </Label>
                         </div>
                    )}

                    <div className="w-full mt-6 space-y-3 text-left">
                        <Label htmlFor="confirmTitle" className="text-xs uppercase tracking-widest text-muted-foreground/80">
                            Type your project title to initiate deletion
                        </Label>
                        <div className="relative flex items-center justify-center border border-white/10 rounded-xl bg-white/5 h-12 px-4 cursor-text group focus-within:border-white/30 transition-all mt-1">
                            <input
                                id="confirmTitle"
                                type="text"
                                value={confirmTitle}
                                onChange={(e) => setConfirmTitle(e.target.value)}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-text z-10"
                                maxLength={project.name.length}
                                autoFocus
                                autoComplete="off"
                                spellCheck="false"
                            />
                            <div className="flex gap-0 items-center flex-wrap justify-center select-none">
                                {project.name.split("").map((char, index) => {
                                    const isTyped = index < confirmTitle.length;
                                    const isCorrect = isTyped && confirmTitle[index] === char;
                                    return (
                                        <span
                                            key={index}
                                            className={`text-sm md:text-base font-bold transition-colors duration-150 ${
                                                isCorrect 
                                                    ? "text-white" 
                                                    : isTyped 
                                                        ? "text-red-500" 
                                                        : "text-white/20"
                                            }`}
                                        >
                                            {char === " " ? "\u00A0" : char}
                                        </span>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 mt-8 w-full justify-center">
                        <AlertDialogCancel
                            onClick={() => setIsDeleteModalOpen(false)}
                            className="bg-transparent border-white/20 text-white hover:bg-white/5 uppercase text-[10px] tracking-widest h-11 px-8 rounded-xl transition-all w-full sm:w-auto"
                        >
                            Cancel
                        </AlertDialogCancel>
                        <button
                            disabled={confirmTitle !== project.name}
                            onClick={handleDelete}
                            className="bg-red-500 text-white hover:bg-red-600 disabled:opacity-30 disabled:pointer-events-none rounded-xl uppercase font-bold text-[10px] h-11 px-10 tracking-widest transition-all active:scale-95 w-full sm:w-auto"
                        >
                            {isDeleted ? "DELETE PERMANENTLY" : "DELETE"}
                        </button>
                    </div>
                </AlertDialogContent>
            </AlertDialog>

            <AlertDialog open={isMoveModalOpen} onOpenChange={(open) => {
                setIsMoveModalOpen(open);
                if (!open) setSelectedClusterId(null);
            }}>
                <AlertDialogContent className="bg-[#0a0a0a] border-white/10 text-white max-w-[500px] p-8 flex flex-col items-center text-center">
                    <AlertDialogHeader className="items-center w-full text-center sm:text-center">
                        <AlertDialogTitle className="text-xl md:text-2xl font-semibold text-white mb-2">
                             Move "{project.name}"
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-muted-foreground text-sm text-center">
                             Select a cluster from your {activeWorkshelfTab === "my-projects" ? "My Projects" : "Work In Progress"} workspace.
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    <div className="w-full mt-6 space-y-2 max-h-[300px] overflow-y-auto custom-scrollbar">
                        {project.parent_id && (
                             <button
                                 type="button"
                                 onClick={(e) => {
                                     e.stopPropagation();
                                     setSelectedClusterId("standalone");
                                 }}
                                 className={`w-full p-4 rounded-xl border transition-all flex items-center justify-between text-left group mb-2 ${
                                     selectedClusterId === "standalone" 
                                         ? "bg-[#13315e] border-[#13315e] text-white hover:bg-[#13315e]/90" 
                                         : "border-[#13315e]/60 bg-[#13315e]/10 hover:bg-[#13315e]/30 text-white/80"
                                 }`}
                             >
                                 <span className={`text-sm font-medium ${selectedClusterId === "standalone" ? "text-white" : "text-white/80 group-hover:text-white"}`}>
                                      Move back to project section
                                 </span>
                                 <ArrowRight className={`h-4 w-4 ${selectedClusterId === "standalone" ? "text-white" : "text-white/60 group-hover:text-white"}`} />
                             </button>
                        )}

                        {isLoadingClusters ? (
                             <div className="text-sm text-muted-foreground animate-pulse">Loading clusters...</div>
                        ) : clusters.length === 0 ? (
                             <div className="text-sm text-muted-foreground">No clusters found in this tab.</div>
                        ) : clusters.map(c => {
                             const isSelected = selectedClusterId === c.id;
                             return (
                                 <button
                                     key={c.id}
                                     type="button"
                                     onClick={(e) => {
                                         e.stopPropagation();
                                         setSelectedClusterId(c.id);
                                     }}
                                     className={`w-full p-4 rounded-xl border transition-all flex items-center justify-between text-left group ${
                                         isSelected 
                                             ? "bg-white border-white text-black hover:bg-white" 
                                             : "border-white/5 bg-white/5 hover:bg-white/10 hover:border-white/20 text-white"
                                     }`}
                                 >
                                     <span className={`text-sm font-medium transition-colors ${isSelected ? "text-black" : "group-hover:text-primary"}`}>
                                         {c.title}
                                     </span>
                                     <ArrowRight className={`h-4 w-4 transition-transform ${isSelected ? "text-black" : "text-muted-foreground group-hover:translate-x-1"}`} />
                                 </button>
                             );
                        })}
                    </div>

                    <div className="flex gap-3 w-full mt-8">
                        <AlertDialogCancel 
                            onClick={() => setSelectedClusterId(null)}
                            className="bg-transparent border-white/20 text-white hover:bg-white/5 uppercase text-[10px] tracking-widest h-11 px-8 rounded-xl transition-all flex-1"
                        >
                            Cancel
                        </AlertDialogCancel>
                        <button
                            disabled={!selectedClusterId}
                            onClick={() => selectedClusterId && handleMove(selectedClusterId)}
                            className="bg-white text-black hover:bg-white/90 disabled:opacity-30 disabled:pointer-events-none rounded-xl uppercase font-bold text-[10px] h-11 px-10 tracking-widest transition-all active:scale-95 flex-1"
                        >
                            MOVE
                        </button>
                    </div>
                </AlertDialogContent>
            </AlertDialog>

            {/* Restore Conflict Modal */}
            <AlertDialog open={isRestoreConflictModalOpen} onOpenChange={setIsRestoreConflictModalOpen}>
                <AlertDialogContent className="bg-[#0a0a0a] border-white/10 text-white max-w-[600px] md:max-w-[700px] p-8 flex flex-col items-center text-center">
                    <AlertDialogHeader className="items-center w-full text-center sm:text-center">
                        <AlertDialogTitle className="text-xl md:text-2xl font-semibold text-white mb-2">
                             A project with this name exists in your workshelf.
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-muted-foreground text-sm text-center">
                             What would you like to do?
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    <div className="w-full mt-6 space-y-3 text-left">
                        <Label htmlFor="conflictRenameValue" className="text-xs uppercase tracking-widest text-muted-foreground/80">
                            Rename before restoring
                        </Label>
                        <Input
                            id="conflictRenameValue"
                            value={conflictRenameValue}
                            onChange={(e) => setConflictRenameValue(e.target.value)}
                            className="bg-white/5 border-white/10 text-white placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-white/20 h-11"
                            placeholder="Enter new project title"
                            autoComplete="off"
                        />
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2 mt-8 w-full justify-center">
                        <AlertDialogCancel 
                            onClick={() => setIsRestoreConflictModalOpen(false)}
                            className="bg-transparent border-white/20 text-white hover:bg-white/5 uppercase text-[10px] tracking-widest h-11 px-4 rounded-xl transition-all w-full sm:w-auto"
                        >
                            Cancel
                        </AlertDialogCancel>
                        <button
                            onClick={() => handleRestore(undefined, project.name, true)}
                            className="bg-white/10 text-white hover:bg-white/20 rounded-xl uppercase font-bold text-[10px] h-11 px-4 tracking-widest transition-all active:scale-95 w-full sm:w-auto"
                        >
                            Restore with same name
                        </button>
                        <button
                            disabled={!conflictRenameValue.trim()}
                            onClick={() => handleRestore(undefined, conflictRenameValue, false)}
                            className="bg-white text-black hover:bg-white/90 disabled:opacity-30 disabled:pointer-events-none rounded-xl uppercase font-bold text-[10px] h-11 px-4 tracking-widest transition-all active:scale-95 w-full sm:w-auto"
                        >
                            Rename before restoring
                        </button>
                    </div>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
