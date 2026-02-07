import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Lock, Database, Activity, LayoutDashboard, Settings, BarChart3, Palette, Plus, ChevronLeft, Save, Trash2, Edit2, LogOut, ImagePlus, X, AlignLeft, AlignCenter, AlignRight } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { RichTextEditor } from "@/components/shared/RichTextEditor";

type AdminTab = "edit-view" | "database-metrics" | "color-theme" | "settings";

interface WebsitePage {
    id: string;
    slug: string;
    name: string;
}

interface WebsiteSection {
    id: string;
    page_id: string;
    title: string;
    content: string;
    image_urls: string[];
    alignment: 'left' | 'center' | 'right';
    order_index: number;
}

export default function Admin() {
    const navigate = useNavigate();
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [password, setPassword] = useState("");
    const [supabaseStatus, setSupabaseStatus] = useState<"connecting" | "connected" | "error">("connecting");
    const [activeTab, setActiveTab] = useState<AdminTab>("edit-view");
    const [isValidating, setIsValidating] = useState(false);
    const [userEmail, setUserEmail] = useState<string | null>(null);
    const [isCheckingAuth, setIsCheckingAuth] = useState(true);

    // CMS State
    // CMS State has been cleared as per instructions
    const [dbStatus, setDbStatus] = useState<{ pagesTable: boolean; sectionsTable: boolean; hasImageUrls: boolean; hasAlignment: boolean }>({
        pagesTable: true,
        sectionsTable: true,
        hasImageUrls: true,
        hasAlignment: true
    });

    const ADMIN_EMAIL = "srijaa.raani@gmail.com";

    // Check if user is authenticated and has admin email
    useEffect(() => {
        const checkAdminAccess = async () => {
            try {
                const { data: { session } } = await supabase.auth.getSession();

                if (!session) {
                    // Not logged in at all - redirect to home with message
                    toast.error("Please log in first");
                    navigate("/home");
                    return;
                }

                const email = session.user.email;
                setUserEmail(email || null);

                // Check if user has admin email
                if (email !== ADMIN_EMAIL) {
                    // Wrong user - redirect to 404
                    toast.error("Access denied");
                    navigate("/404");
                    return;
                }

                setIsCheckingAuth(false);
            } catch (error) {
                console.error("Error checking admin access:", error);
                navigate("/home");
            }
        };

        checkAdminAccess();
    }, [navigate]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!password) {
            toast.error("Please enter the admin password");
            return;
        }

        setIsValidating(true);

        try {
            // Call Supabase RPC function to validate password
            const { data, error } = await supabase.rpc('verify_admin_password', {
                user_email: userEmail,
                plain_password: password
            });

            if (error) {
                console.error("RPC error:", error);
                toast.error("Authentication failed. Please try again.");
                setIsValidating(false);
                return;
            }

            if (data === true) {
                setIsAuthenticated(true);
                toast.success("Welcome back, Admin");
                setSupabaseStatus("connected");
            } else {
                toast.error("Invalid admin password");
                setPassword("");
            }
        } catch (error) {
            console.error("Error validating admin password:", error);
            toast.error("Authentication error. Please try again.");
        } finally {
            setIsValidating(false);
        }
    };

    // Show loading while checking auth
    if (isCheckingAuth) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background p-4">
                <Card className="w-full max-w-md border-border/50 bg-background/95 backdrop-blur">
                    <CardContent className="pt-6">
                        <p className="text-center text-muted-foreground">Verifying access...</p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (!isAuthenticated) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background p-4">
                <Card className="w-full max-w-md border-border/50 bg-background/95 backdrop-blur">
                    <CardHeader className="text-center space-y-2">
                        <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">
                            <Lock className="h-6 w-6 text-primary" />
                        </div>
                        <CardTitle className="text-2xl">Admin Access</CardTitle>
                        <CardDescription>Enter admin password to continue</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleLogin} className="space-y-4">
                            <Input
                                type="password"
                                placeholder="Admin Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="bg-secondary/50"
                                disabled={isValidating}
                            />
                            <Button type="submit" className="w-full" disabled={isValidating}>
                                {isValidating ? "Validating..." : "Enter Dashboard"}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background flex">
            {/* Sidebar */}
            <aside className="w-64 border-r border-border bg-card/30 hidden md:block relative">
                <div className="p-6">
                    <h1 className="text-xl font-bold tracking-tight mb-8">mesh.admin</h1>
                    <nav className="space-y-2">
                        <Button
                            variant="ghost"
                            className={`w-full justify-start gap-2 ${activeTab === 'edit-view' ? 'bg-secondary/50' : ''}`}
                            onClick={() => setActiveTab('edit-view')}
                        >
                            <LayoutDashboard className="h-4 w-4" />
                            Edit View
                        </Button>
                        <Button
                            variant="ghost"
                            className={`w-full justify-start gap-2 ${activeTab === 'database-metrics' ? 'bg-secondary/50' : ''}`}
                            onClick={() => setActiveTab('database-metrics')}
                        >
                            <BarChart3 className="h-4 w-4" />
                            Database Metrics
                        </Button>
                        <Button
                            variant="ghost"
                            className={`w-full justify-start gap-2 ${activeTab === 'color-theme' ? 'bg-secondary/50' : ''}`}
                            onClick={() => setActiveTab('color-theme')}
                        >
                            <Palette className="h-4 w-4" />
                            Color Theme
                        </Button>
                        <Button
                            variant="ghost"
                            className={`w-full justify-start gap-2 ${activeTab === 'settings' ? 'bg-secondary/50' : ''}`}
                            onClick={() => setActiveTab('settings')}
                        >
                            <Settings className="h-4 w-4" />
                            Settings
                        </Button>
                        <div className="pt-4 mt-4 border-t border-border">
                            <Button
                                variant="ghost"
                                className="w-full justify-start gap-2 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                                onClick={() => navigate("/home")}
                            >
                                <LogOut className="h-4 w-4" />
                                Exit Admin
                            </Button>
                        </div>
                    </nav>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-8 overflow-y-auto">
                <div className="max-w-5xl mx-auto">
                    <header className="flex items-center justify-between mb-8">
                        <div>
                            <h2 className="text-3xl font-bold tracking-tight">
                                {activeTab === 'edit-view' && "Edit View"}
                                {activeTab === 'database-metrics' && "Database Metrics"}
                            </h2>
                            <p className="text-muted-foreground mt-1">
                                {activeTab === 'edit-view' && "Manage and edit website content hierarchy."}
                                {activeTab === 'database-metrics' && "Platform performance insights and metrics."}
                            </p>
                        </div>
                    </header>

                    {activeTab === 'edit-view' && (
                        <div className="space-y-6">
                            {/* Content cleared as per instructions */}
                            <div className="p-12 text-center rounded-xl border-2 border-dashed border-border/50 bg-secondary/10">
                                <p className="text-muted-foreground">Edit View is currently disabled.</p>
                            </div>
                        </div>
                    )}

                    {activeTab === 'database-metrics' && (
                        <div className="space-y-6">
                            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                                <Card className="bg-card/50 border-border/50">
                                    <CardHeader className="pb-2">
                                        <CardTitle className="text-sm font-medium text-muted-foreground">Total Users</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-2xl font-bold">--</div>
                                    </CardContent>
                                </Card>
                                {/* Other metric cards... */}
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
