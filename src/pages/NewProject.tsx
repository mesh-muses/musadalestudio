import { useState, useEffect, useRef } from "react";
import { Save, Eye } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useNavigate, useParams, useBlocker } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { ProjectOverview } from "@/components/project/ProjectOverview";
import { ProjectBrainstorm } from "@/components/project/ProjectBrainstorm";
import { ProjectCrew } from "@/components/project/ProjectCrew";
import { ProjectAssets } from "@/components/project/ProjectAssets";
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

export interface Requirement {
    id: string;
    text: string;
    done?: boolean;
}

export interface ChecklistItem {
    id: number;
    text: string;
    done: boolean;
}

export interface MoodImage {
    id: number;
    src: string;
    name: string;
}

type ProjectTab = "OVERVIEW" | "BRAINSTORM" | "CREW" | "ASSETS";

const SAVE_MESSAGE = { title: "Project Saved", description: "All your changes across all tabs have been captured." };


export default function NewProject() {
    const [activeTab, setActiveTab] = useState<ProjectTab>("OVERVIEW");

    // Lifted State
    const [projectTitle, setProjectTitle] = useState("");
    const [brief, setBrief] = useState("");
    const [description, setDescription] = useState("");
    const [status, setStatus] = useState<"planning" | "ongoing" | "out_for_call" | "completed">("planning");

    const [notes, setNotes] = useState("");
    const [thumbnail, setThumbnail] = useState("");
    const [banner, setBanner] = useState("");
    const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>([]);
    const [moodImages, setMoodImages] = useState<MoodImage[]>([]);

    const [crewRequirements, setCrewRequirements] = useState<Requirement[]>([]);
    const [resourceRequirements, setResourceRequirements] = useState<Requirement[]>([]);
    const [primaryMedium, setPrimaryMedium] = useState("");
    const [secondaryMedium, setSecondaryMedium] = useState<string[]>([]);

    const [isSaving, setIsSaving] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [parentId, setParentId] = useState<string | null>(null);
    const isProgrammaticSaveNav = useRef(false);

    const navigate = useNavigate();
    const { id: urlId, tab: urlTab } = useParams();
    const isNewRequest = urlId === "new";
    const [projectId, setProjectId] = useState<string | null>(isNewRequest ? null : (urlId || null));

    // Sync activeTab with URL parameter
    useEffect(() => {
        if (urlTab) {
            const tabMap: Record<string, ProjectTab> = {
                brainstorm: "BRAINSTORM",
                crew: "CREW",
                assets: "ASSETS"
            };
            const upperTab = tabMap[urlTab.toLowerCase()];
            if (upperTab) {
                if (upperTab !== activeTab) {
                    setActiveTab(upperTab);
                }
            } else if (urlTab.toLowerCase() === "overview") {
                // Redirect /overview to base project path
                navigate(isNewRequest ? `/project/new` : `/project/${urlId}`, { replace: true });
            }
        } else if (urlId && activeTab !== "OVERVIEW") {
            // Default to OVERVIEW if on /project/:id without sub-tab
            setActiveTab("OVERVIEW");
        }
    }, [urlTab, urlId, isNewRequest, activeTab, navigate]);

    const handleTabChange = (tab: ProjectTab) => {
        const base = isNewRequest ? "/project/new" : `/project/${urlId}`;
        const targetPath = tab === "OVERVIEW" ? base : `${base}/${tab.toLowerCase()}`;

        // Use replace: true so tab switching doesn't pollute history stack
        navigate(targetPath, { replace: true });
    };

    // Fetch existing project if editing, or reset if new
    useEffect(() => {
        if (isNewRequest || !urlId) {
            // Reset to default empty state if we're on /project/new
            // But only if we aren't already mid-session (checked via title/other fields if needed, 
            // but usually a direct navigation to /new should clear)
            if (isNewRequest && projectId !== null) {
                setProjectId(null);
                setProjectTitle("");
                setBrief("");
                setDescription("");
                setStatus("planning");
                setThumbnail("");
                setBanner("");
                setNotes("");
                setChecklistItems([]);
                setMoodImages([]);
                setCrewRequirements([]);
                setResourceRequirements([]);
                setPrimaryMedium("");
                setSecondaryMedium([]);
                setActiveTab("OVERVIEW");
            }
            return;
        }

        const fetchProject = async () => {
            setIsLoading(true);
            try {
                const { data, error } = await supabase
                    .from('projects')
                    .select('*')
                    .eq('id', urlId)
                    .single();

                if (error) throw error;

                const { data: userData } = await supabase.auth.getUser();
                if (data && userData?.user && data.user_id !== userData.user.id) {
                    toast.info("Read-only Mode", { description: "Redirecting to public view since you don't own this project." });
                    navigate(`/public/project/${data.id}`, { replace: true });
                    return;
                }

                if (data) {
                    setProjectId(data.id);
                    setProjectTitle(data.title || "");
                    setBrief(data.brief || "");
                    setDescription(data.description || "");
                    if (data.status) setStatus(data.status as any);
                    setThumbnail(data.thumbnail || "");
                    setBanner(data.banner_url || "");
                    setNotes(data.notes || "");
                    if (data.checklist) setChecklistItems(data.checklist as any);
                    if (data.moodboard) setMoodImages(data.moodboard as any);
                    if (data.crew_requirements) setCrewRequirements(data.crew_requirements as any);
                    if (data.resource_requirements) setResourceRequirements(data.resource_requirements as any);
                    if (data.primary_medium) setPrimaryMedium(data.primary_medium);
                    if (data.secondary_medium) {
                        if (Array.isArray(data.secondary_medium)) {
                            setSecondaryMedium(data.secondary_medium);
                        } else if (typeof data.secondary_medium === 'string') {
                            const cleaned = data.secondary_medium.trim();
                            if (cleaned.startsWith('[') && cleaned.endsWith(']')) {
                                try { setSecondaryMedium(JSON.parse(cleaned)); } catch(e) { setSecondaryMedium([cleaned]); }
                            } else if (cleaned.startsWith('{') && cleaned.endsWith('}')) {
                                setSecondaryMedium(cleaned.slice(1, -1).split(',').map(s => s.trim().replace(/^"|"$/g, '')));
                            } else {
                                setSecondaryMedium([cleaned]);
                            }
                        }
                    }
                    if (data.parent_id) setParentId(data.parent_id);
                }
            } catch (error) {
                console.error("Error fetching project:", error);
                toast.error("Failed to load project details");
                navigate("/workshelf");
            } finally {
                setIsLoading(false);
            }
        };

        fetchProject();
    }, [urlId, isNewRequest]);

    const handleSave = async () => {
        let savedId = projectId;
        // Validation: Empty title check
        if (!projectTitle.trim()) {
            toast.error("Project Title is required", {
                description: "Please enter a title for your project before adding it.",
                duration: 4000
            });
            return;
        }

        setIsSaving(true);

        try {
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                toast.error("Authentication required", {
                    description: "You must be logged in to create a project."
                });
                return;
            }

            // Validation: Duplicate Title Check (Case-Insensitive)
            let checkQuery = supabase
                .from('projects')
                .select('id')
                .ilike('title', projectTitle.trim())
                .eq('user_id', user.id)
                .is('deleted_at', null);

            if (projectId) {
                checkQuery = checkQuery.neq('id', projectId);
            }

            const { data: existingProject, error: checkErr } = await checkQuery;

            if (checkErr) throw checkErr;

            if (existingProject && existingProject.length > 0) {
                toast.error("A project with this name already exists.");
                setIsSaving(false);
                return;
            }

            const projectData = {
                user_id: user.id,
                title: projectTitle,
                brief,
                description,
                status,
                thumbnail,
                banner_url: banner,
                notes,
                checklist: checklistItems as any,
                moodboard: moodImages as any,
                crew_requirements: crewRequirements as any,
                resource_requirements: resourceRequirements as any,
                primary_medium: primaryMedium,
                secondary_medium: secondaryMedium
            };

            let saveError;

            if (projectId) {
                // Update existing project
                const { error } = await supabase
                    .from('projects')
                    .update(projectData)
                    .eq('id', projectId);
                saveError = error;
            } else {
                // Insert new project
                const { data, error } = await supabase
                    .from('projects')
                    .insert(projectData)
                    .select()
                    .single();

                if (data) {
                    setProjectId(data.id);
                    savedId = data.id;
                    isProgrammaticSaveNav.current = true;
                    // Use navigate instead of replaceState to sync with React Router
                    navigate(`/project/${data.id}`, { replace: true });
                }
                saveError = error;
            }

            if (saveError) throw saveError;

            toast.success(SAVE_MESSAGE.title, { description: SAVE_MESSAGE.description, duration: 3000 });
            // After successful save, reset the "baseline" to current state
            setLastSavedData(JSON.stringify(getCurrentData()));

            setTimeout(() => {
                const targetTab = status === "ongoing" || status === "completed" ? "my-projects" : "work-in-progress";
                if (parentId) {
                    navigate(`/cluster/${parentId}#project-${savedId}`);
                } else {
                    navigate(`/workshelf?tab=${targetTab}#project-${savedId}`);
                }
            }, 1000);
        } catch (error: any) {
            console.error('Error saving project:', error);
            toast.error("Failed to save project", {
                description: error.message || "An unexpected error occurred."
            });
        } finally {
            setIsSaving(false);
        }
    };

    // --- Unsaved Changes Protection Logic ---
    const [lastSavedData, setLastSavedData] = useState<string>("");

    const getCurrentData = () => ({
        projectTitle, brief, description, status, notes, thumbnail, banner,
        checklistItems, moodImages, crewRequirements, resourceRequirements,
        primaryMedium, secondaryMedium
    });

    const isDirty = lastSavedData !== "" && lastSavedData !== JSON.stringify(getCurrentData());

    // Live Preview Sync
    useEffect(() => {
        if (!projectId) return;
        localStorage.setItem(`preview_${projectId}`, JSON.stringify({
            title: projectTitle,
            brief,
            description,
            status,
            thumbnail,
            banner_url: banner,
            crew_requirements: crewRequirements,
            resource_requirements: resourceRequirements,
            primary_medium: primaryMedium,
            secondary_medium: secondaryMedium
        }));
    }, [projectId, projectTitle, brief, description, status, thumbnail, banner, crewRequirements, resourceRequirements, primaryMedium, secondaryMedium]);

    // Initialize baseline after fetch or for new project
    useEffect(() => {
        if (!isLoading) {
            setLastSavedData(JSON.stringify(getCurrentData()));
        }
    }, [isLoading]);

    // Browser-level alert (tab close/refresh)
    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (isDirty) {
                e.preventDefault();
                e.returnValue = "";
            }
        };
        window.addEventListener("beforeunload", handleBeforeUnload);
        return () => window.removeEventListener("beforeunload", handleBeforeUnload);
    }, [isDirty]);

    // In-app navigation blocker
    const blocker = useBlocker(
        ({ currentLocation, nextLocation }) => {
            if (isProgrammaticSaveNav.current) return false;
            if (!isDirty) return false;

            // Define the base path for this project session
            const projectBase = isNewRequest ? "/project/new" : `/project/${urlId}`;

            // Only block if the next location is NOT within this project's base path
            return !nextLocation.pathname.startsWith(projectBase);
        }
    );

    const handleProceed = () => {
        if (blocker.state === "blocked") {
            blocker.proceed();
        }
    };

    const handleCancel = () => {
        if (blocker.state === "blocked") {
            blocker.reset();
        }
    };



    return (
        <div className="p-6 pb-24 max-w-[1200px] mx-auto min-h-screen">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <h1 className="text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-light tracking-widest text-center uppercase mb-8">
                    {activeTab === "OVERVIEW" ? (projectId ? "PROJECT — OVERVIEW" : "NEW PROJECT") : `PROJECT — ${activeTab}`}
                </h1>

                {/* Toggle Menu + Save */}
                <div className="mb-8 flex items-center justify-between gap-3 md:grid md:grid-cols-3">
                    <div className="hidden md:block" /> {/* Left Spacer to center tabs */}

                    <div className="grid grid-cols-4 bg-muted/30 rounded-xl h-9 md:h-10 items-center overflow-hidden p-0.5 flex-1 max-w-lg md:mx-auto w-full">
                        {(["OVERVIEW", "BRAINSTORM", "CREW", "ASSETS"] as ProjectTab[]).map((tab) => (
                            <button
                                key={tab}
                                onClick={() => handleTabChange(tab)}
                                className={`relative h-full px-2 md:px-5 text-[9px] md:text-xs font-medium uppercase tracking-widest transition-all whitespace-nowrap flex items-center justify-center ${activeTab === tab
                                    ? "bg-white text-black shadow-sm rounded-md"
                                    : "text-muted-foreground hover:text-foreground hover:bg-white/5 rounded-md"
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    <div className="flex justify-end shrink-0 gap-2">
                        {projectId && (
                            <button
                                onClick={() => window.open(`/public/project/${projectId}`, '_blank')}
                                className="h-9 w-9 md:h-10 md:w-10 flex-shrink-0 rounded-xl border border-white/60 bg-transparent text-white hover:bg-white hover:text-black transition-all flex items-center justify-center"
                                title="Public Preview"
                            >
                                <Eye className="h-4 w-4 md:h-4 md:w-4" />
                            </button>
                        )}
                        <button
                            onClick={handleSave}
                            disabled={isSaving || isLoading}
                            className="h-9 md:h-10 px-3.5 md:px-5 text-[10px] md:text-xs font-medium uppercase tracking-widest rounded-xl border border-white/60 bg-transparent text-white hover:bg-white hover:text-black transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed aspect-square sm:aspect-auto"
                            title={isSaving ? "Saving..." : (projectId ? "Save Changes" : "Save Project")}
                        >
                            <Save className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">
                                {isSaving ? "SAVING..." : (projectId ? "SAVE CHANGES" : "SAVE PROJECT")}
                            </span>
                        </button>
                    </div>
                </div>

            </motion.div>

            {/* Tab Content */}
            <div className="mt-8">
                {activeTab === "OVERVIEW" && (
                    <ProjectOverview
                        onTabChange={handleTabChange}
                        onSave={handleSave}
                        title={projectTitle}
                        onTitleChange={setProjectTitle}
                        brief={brief}
                        onBriefChange={setBrief}
                        description={description}
                        onDescriptionChange={setDescription}
                        status={status}
                        onStatusChange={setStatus}
                        thumbnail={thumbnail}
                        onThumbnailChange={setThumbnail}
                        banner={banner}
                        onBannerChange={setBanner}
                        primaryMedium={primaryMedium}
                        onPrimaryMediumChange={setPrimaryMedium}
                        secondaryMedium={secondaryMedium}
                        onSecondaryMediumChange={setSecondaryMedium}
                    />
                )}
                {activeTab === "BRAINSTORM" && (
                    <ProjectBrainstorm
                        onSave={handleSave}
                        notes={notes}
                        setNotes={setNotes}
                        checklistItems={checklistItems}
                        setChecklistItems={setChecklistItems}
                        moodImages={moodImages}
                        setMoodImages={setMoodImages}
                        crewRequirements={crewRequirements}
                        setCrewRequirements={setCrewRequirements}
                        resourceRequirements={resourceRequirements}
                        setResourceRequirements={setResourceRequirements}
                    />
                )}
                {activeTab === "CREW" && (
                    <ProjectCrew
                        onSave={handleSave}
                        crewRequirements={crewRequirements}
                        resourceRequirements={resourceRequirements}
                    />
                )}
                {activeTab === "ASSETS" && <ProjectAssets projectId={projectId || undefined} onSave={handleSave} />}
            </div>

            {/* Unsaved Changes Confirmation Dialog */}
            <AlertDialog open={blocker.state === "blocked"}>
                <AlertDialogContent className="bg-[#0a0a0a] border-white/10 text-white max-w-[550px] p-10 flex flex-col items-center text-center">
                    <AlertDialogHeader className="items-center">
                        <AlertDialogTitle className="text-xl md:text-2xl tracking-[0.2em] uppercase font-light mb-2 text-center">Unsaved Changes</AlertDialogTitle>
                        <AlertDialogDescription className="text-muted-foreground text-sm md:text-base leading-relaxed max-w-[400px] text-center">
                            You have unsaved changes in your project. Do you want to save them before leaving?
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    <div className="flex flex-col sm:flex-row gap-3 mt-10 w-full justify-center">
                        <AlertDialogCancel
                            onClick={handleCancel}
                            className="bg-transparent border-white/20 text-white hover:bg-white/5 uppercase text-[10px] tracking-widest h-12 px-8 rounded-xl transition-all"
                        >
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleProceed}
                            className="bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500 hover:text-white uppercase text-[10px] tracking-widest h-12 px-8 rounded-xl transition-all"
                        >
                            LEAVE WITHOUT SAVING
                        </AlertDialogAction>
                        <button
                            onClick={async () => {
                                await handleSave();
                                handleProceed();
                            }}
                            className="bg-white text-black hover:bg-white/90 rounded-xl uppercase font-bold text-[10px] h-12 px-10 tracking-widest transition-all active:scale-95 whitespace-nowrap shadow-xl shadow-white/5"
                        >
                            SAVE & LEAVE
                        </button>
                    </div>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
