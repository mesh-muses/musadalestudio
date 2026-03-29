import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { ProjectCard, type ProjectItem } from "@/components/project/ProjectCard";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function ClusterView() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [cluster, setCluster] = useState<any>(null);
    const [projects, setProjects] = useState<ProjectItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [isVisitor, setIsVisitor] = useState(false);

    useEffect(() => {
        if (!id) return;
        loadClusterData();
    }, [id]);

    const loadClusterData = async () => {
        setLoading(true);
        try {
            const { data: clusterData, error: cErr } = await supabase
                .from('projects')
                .select('*')
                .eq('id', id)
                .is('is_cluster', true)
                .maybeSingle();

            if (cErr) throw cErr;
            if (!clusterData) {
                toast.error("Cluster not found");
                navigate("/workshelf");
                return;
            }
            setCluster(clusterData);

            const { data: userData } = await supabase.auth.getUser();
            setIsVisitor(userData?.user?.id !== clusterData.user_id);

            const { data: projectsData, error: pErr } = await supabase
                .from('projects')
                .select('*')
                .eq('parent_id', id)
                .is('deleted_at', null)
                .order('created_at', { ascending: false });

            if (pErr) throw pErr;

            if (projectsData) {
                const mapped: ProjectItem[] = projectsData.map(p => ({
                    id: p.id,
                    name: p.title,
                    count: 0,
                    isPrivate: p.is_private ?? false,
                    type: "project",
                    status: p.status,
                    thumbnail: p.thumbnail,
                    deleted_at: p.deleted_at,
                    parent_id: p.parent_id
                }));
                setProjects(mapped);
            }

        } catch (error: any) {
            console.error("Error loading cluster:", error);
            toast.error("Failed to load cluster details");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!loading && window.location.hash) {
            const elementId = window.location.hash.substring(1);
            setTimeout(() => {
                const element = document.getElementById(elementId);
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth' });
                }
            }, 500);
        }
    }, [loading]);

    if (loading) {
        return <div className="p-6 text-center text-muted-foreground animate-pulse">Loading cluster...</div>;
    }

    if (!cluster) return null;

    return (
        <div className="p-6 pb-20 max-w-6xl mx-auto space-y-8">
            <div className="flex items-center">
                <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="text-muted-foreground hover:text-white">
                    <ChevronLeft className="h-4 w-4 mr-1" /> Back to Workshelf
                </Button>
            </div>

            <div className="text-center">
                <h1 className="text-2xl md:text-3xl font-bold text-white tracking-wide">
                    {cluster.title}
                </h1>
            </div>

            {projects.length === 0 ? (
                <div className="py-20 text-center text-muted-foreground">
                    This cluster is empty.
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
                    {projects.map((p, i) => (
                        <div key={p.id} id={`project-${p.id}`}>
                            <ProjectCard 
                                project={p} 
                                index={i} 
                                isVisitor={isVisitor}
                                onRefresh={() => setProjects(prev => prev.filter(item => item.id !== p.id))}
                            />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
