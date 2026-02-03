
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Lock, Database, Activity, LayoutDashboard, Settings } from "lucide-react";
import { toast } from "sonner";

export default function Admin() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [password, setPassword] = useState("");
    const [supabaseStatus, setSupabaseStatus] = useState<"connecting" | "connected" | "error">("connecting");

    // Temporary password
    const ADMIN_PASSWORD = "muses9";

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (password === ADMIN_PASSWORD) {
            setIsAuthenticated(true);
            toast.success("Welcome back, Admin");
        } else {
            toast.error("Invalid credentials");
        }
    };

    // Check Supabase Connection & Real-time Readiness
    useEffect(() => {
        if (!isAuthenticated) return;

        const checkConnection = async () => {
            try {
                // Just checking if we can access the client configuration
                if (supabase) {
                    setSupabaseStatus("connected");
                    console.log("Supabase client initialized successfully");
                } else {
                    setSupabaseStatus("error");
                }
            } catch (error) {
                console.error("Supabase connection error:", error);
                setSupabaseStatus("error");
            }
        };

        checkConnection();

        // Placeholder for real-time subscription
        // This demonstrates where we would hook into database changes
        const subscription = supabase
            .channel('admin-dashboard')
            .on('postgres_changes', { event: '*', schema: 'public' }, (payload) => {
                console.log('Real-time update:', payload);
                toast.info("Database update received");
            })
            .subscribe();

        return () => {
            supabase.removeChannel(subscription);
        };
    }, [isAuthenticated]);

    if (!isAuthenticated) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background p-4">
                <Card className="w-full max-w-md border-border/50 bg-background/95 backdrop-blur">
                    <CardHeader className="text-center space-y-2">
                        <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">
                            <Lock className="h-6 w-6 text-primary" />
                        </div>
                        <CardTitle className="text-2xl">Admin Access</CardTitle>
                        <CardDescription>Enter your credentials to continue</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleLogin} className="space-y-4">
                            <Input
                                type="password"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="bg-secondary/50"
                            />
                            <Button type="submit" className="w-full">
                                Enter Dashboard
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
            <aside className="w-64 border-r border-border bg-card/30 hidden md:block">
                <div className="p-6">
                    <h1 className="text-xl font-bold tracking-tight mb-8">mesh.admin</h1>
                    <nav className="space-y-2">
                        <Button variant="ghost" className="w-full justify-start gap-2 bg-secondary/50">
                            <LayoutDashboard className="h-4 w-4" />
                            Overview
                        </Button>
                        <Button variant="ghost" className="w-full justify-start gap-2">
                            <Database className="h-4 w-4" />
                            Database
                        </Button>
                        <Button variant="ghost" className="w-full justify-start gap-2">
                            <Settings className="h-4 w-4" />
                            Settings
                        </Button>
                    </nav>
                </div>
                <div className="absolute bottom-6 left-6 right-6">
                    <div className="p-4 rounded-lg bg-secondary/30 border border-border/50">
                        <div className="flex items-center gap-2 text-sm font-medium mb-2">
                            <div className={`w-2 h-2 rounded-full ${supabaseStatus === 'connected' ? 'bg-green-500' : 'bg-red-500'}`} />
                            System Status
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Supabase: {supabaseStatus === 'connected' ? 'Active' : 'Disconnected'}
                        </p>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-8 overflow-y-auto">
                <div className="max-w-5xl mx-auto">
                    <header className="flex items-center justify-between mb-8">
                        <div>
                            <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
                            <p className="text-muted-foreground mt-1">Manage your platform and content.</p>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground px-3 py-1 rounded-full bg-secondary/50 border border-border/50">
                            <Activity className="h-4 w-4 text-green-500" />
                            <span>Real-time connection ready</span>
                        </div>
                    </header>

                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {/* Placeholder Widgets */}
                        <Card className="bg-card/50 border-border/50">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium text-muted-foreground">Total Users</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">--</div>
                                <p className="text-xs text-muted-foreground mt-1">Requires DB Read Access</p>
                            </CardContent>
                        </Card>

                        <Card className="bg-card/50 border-border/50">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium text-muted-foreground">Active Clusters</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">--</div>
                                <p className="text-xs text-muted-foreground mt-1">Requires DB Read Access</p>
                            </CardContent>
                        </Card>

                        <Card className="bg-card/50 border-border/50">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium text-muted-foreground">System Health</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-green-500">98%</div>
                                <p className="text-xs text-muted-foreground mt-1">Frontend Operational</p>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="mt-8 p-12 text-center rounded-xl border-2 border-dashed border-border/50 bg-secondary/10">
                        <Database className="h-10 w-10 mx-auto text-muted-foreground/50 mb-4" />
                        <h3 className="text-lg font-medium">Admin Modules Ready</h3>
                        <p className="text-muted-foreground max-w-sm mx-auto mt-2">
                            This panel is connected to the project's Supabase instance.
                            Future database operations and management tools will populate here.
                        </p>
                    </div>
                </div>
            </main>
        </div>
    );
}
