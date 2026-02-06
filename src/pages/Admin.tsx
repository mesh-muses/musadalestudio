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

    // CMS State
    const [pages, setPages] = useState<WebsitePage[]>([]);
    const [selectedPage, setSelectedPage] = useState<WebsitePage | null>(null);
    const [sections, setSections] = useState<WebsiteSection[]>([]);
    const [isEditing, setIsEditing] = useState(false);
    const [newImageUrl, setNewImageUrl] = useState("");
    const [dbStatus, setDbStatus] = useState<{ pagesTable: boolean; sectionsTable: boolean; hasImageUrls: boolean; hasAlignment: boolean }>({
        pagesTable: true,
        sectionsTable: true,
        hasImageUrls: true,
        hasAlignment: true
    });
    const [currentSection, setCurrentSection] = useState<Partial<WebsiteSection>>({
        title: "",
        content: "",
        image_urls: [],
        alignment: 'left',
        order_index: 0
    });

    const CMS_SETUP_SQL = `-- Run this in Supabase SQL Editor to ensure all tables and columns exist
CREATE TABLE IF NOT EXISTS public.website_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.website_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id UUID NOT NULL REFERENCES public.website_pages(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  image_urls JSONB DEFAULT '[]'::jsonb,
  alignment TEXT DEFAULT 'left',
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- If tables already existed, ensure missing columns are added
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='website_sections' AND column_name='image_urls') THEN
        ALTER TABLE public.website_sections ADD COLUMN image_urls JSONB DEFAULT '[]'::jsonb;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='website_sections' AND column_name='alignment') THEN
        ALTER TABLE public.website_sections ADD COLUMN alignment TEXT DEFAULT 'left';
    END IF;
END $$;

-- Seed initial pages
INSERT INTO public.website_pages (slug, name) VALUES 
('home', 'Home Page'), ('about', 'About Us'), ('gallery', 'Gallery'), ('calls', 'Call for Muses'), ('workshelf', 'My Workshelf')
ON CONFLICT (slug) DO NOTHING;`;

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

    // Check Supabase Connection & Initial Data Load
    useEffect(() => {
        if (!isAuthenticated) return;

        const checkConnection = async () => {
            try {
                if (supabase) {
                    setSupabaseStatus("connected");
                    fetchPages();
                    // Initial check for columns by fetching a dummy or first section
                    const { error: sectionColError } = await (supabase as any)
                        .from('website_sections')
                        .select('image_urls')
                        .limit(1);
                    if (sectionColError && sectionColError.code === '42703') {
                        setDbStatus(prev => ({ ...prev, hasImageUrls: false }));
                    }
                } else {
                    setSupabaseStatus("error");
                }
            } catch (error) {
                console.error("Supabase connection error:", error);
                setSupabaseStatus("error");
            }
        };

        checkConnection();
    }, [isAuthenticated]);

    const fetchPages = async () => {
        const { data, error } = await (supabase as any)
            .from('website_pages')
            .select('*')
            .order('name');

        if (error) {
            console.error("Error fetching pages:", error);
            if (error.code === '42P01') { // Relation does not exist
                setDbStatus(prev => ({ ...prev, pagesTable: false }));
            } else {
                toast.error("Failed to load pages");
            }
        } else {
            setDbStatus(prev => ({ ...prev, pagesTable: true }));
            setPages(data || []);
        }
    };

    const fetchSections = async (pageId: string) => {
        const { data, error } = await (supabase as any)
            .from('website_sections')
            .select('*')
            .eq('page_id', pageId)
            .order('order_index');

        if (error) {
            console.error("Error fetching sections:", error);
            if (error.code === '42P01') {
                setDbStatus(prev => ({ ...prev, sectionsTable: false }));
            } else if (error.code === '42703') { // Column does not exist
                // Check missing column from error message
                const msg = error.message.toLowerCase();
                if (msg.includes('alignment')) {
                    setDbStatus(prev => ({ ...prev, hasAlignment: false }));
                } else if (msg.includes('image_urls')) {
                    setDbStatus(prev => ({ ...prev, hasImageUrls: false }));
                } else {
                    // Fallback: assume both for safety if uncertain
                    setDbStatus(prev => ({ ...prev, hasImageUrls: false, hasAlignment: false }));
                }
            } else {
                toast.error("Failed to load sections");
            }
        } else {
            setDbStatus(prev => ({ ...prev, sectionsTable: true, hasImageUrls: true, hasAlignment: true }));
            setSections(data || []);
        }
    };

    const handleCopySQL = () => {
        navigator.clipboard.writeText(CMS_SETUP_SQL);
        toast.success("SQL copied to clipboard!");
    };

    const handleSelectPage = (page: WebsitePage) => {
        setSelectedPage(page);
        fetchSections(page.id);
    };

    const handleBackToPages = () => {
        setSelectedPage(null);
        setSections([]);
        setIsEditing(false);
    };

    const handleEditSection = (section: WebsiteSection) => {
        setCurrentSection(section);
        setIsEditing(true);
    };

    const handleAddNewSection = () => {
        setCurrentSection({
            title: "",
            content: "",
            alignment: 'left',
            order_index: sections.length,
            page_id: selectedPage?.id
        });
        setIsEditing(true);
    };

    const handleSaveSection = async () => {
        if (!currentSection.title || !currentSection.content || !selectedPage) {
            toast.error("Please fill in all fields");
            return;
        }

        try {
            const sectionData = {
                title: currentSection.title,
                content: currentSection.content,
                image_urls: currentSection.image_urls || [],
                alignment: currentSection.alignment || 'left',
                order_index: currentSection.order_index
            };

            if (currentSection.id) {
                // Update
                const { error } = await (supabase as any)
                    .from('website_sections')
                    .update(sectionData)
                    .eq('id', currentSection.id);

                if (error) throw error;
                toast.success("Section updated");
            } else {
                // Create
                const { error } = await (supabase as any)
                    .from('website_sections')
                    .insert([{
                        ...sectionData,
                        page_id: selectedPage.id
                    }]);

                if (error) throw error;
                toast.success("Section created");
            }

            setIsEditing(false);
            fetchSections(selectedPage.id);
            fetchSections(selectedPage.id);
        } catch (error: any) {
            console.error("Error saving section:", error);
            toast.error(error.message || "Failed to save section");
        }
    };

    const handleAddImage = () => {
        if (!newImageUrl) return;
        if (!newImageUrl.startsWith("http")) {
            toast.error("Please enter a valid Image URL");
            return;
        }
        const currentImages = currentSection.image_urls || [];
        if (currentImages.length >= 4) {
            toast.error("Maximum 4 images allowed per section");
            return;
        }
        const updatedImages = [...currentImages, newImageUrl];
        setCurrentSection({ ...currentSection, image_urls: updatedImages });
        setNewImageUrl("");
    };

    const handleRemoveImage = (index: number) => {
        const updatedImages = [...(currentSection.image_urls || [])];
        updatedImages.splice(index, 1);
        setCurrentSection({ ...currentSection, image_urls: updatedImages });
    };

    const handleDeleteSection = async (id: string) => {
        if (!confirm("Are you sure you want to delete this section?")) return;

        try {
            const { error } = await (supabase as any)
                .from('website_sections')
                .delete()
                .eq('id', id);

            if (error) throw error;
            toast.success("Section deleted");
            if (selectedPage) fetchSections(selectedPage.id);
            if (selectedPage) fetchSections(selectedPage.id);
        } catch (error: any) {
            console.error("Error deleting section:", error);
            toast.error(error.message || "Failed to delete section");
        }
    };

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
                            {(!dbStatus.pagesTable || !dbStatus.sectionsTable || !dbStatus.hasImageUrls || !dbStatus.hasAlignment) ? (
                                <Card className="border-red-500/50 bg-red-500/5 backdrop-blur">
                                    <CardHeader>
                                        <CardTitle className="text-red-500 flex items-center gap-2">
                                            <Database className="h-5 w-5" />
                                            Database Setup Required
                                        </CardTitle>
                                        <CardDescription>
                                            One or more CMS tables or columns are missing from your Supabase instance.
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="text-sm space-y-2">
                                            <p>To enable the CMS, you need to run the setup script in your Supabase SQL Editor:</p>
                                            <ul className="list-disc list-inside text-muted-foreground">
                                                <li className={!dbStatus.pagesTable ? "text-red-400" : "text-green-400"}>website_pages - {!dbStatus.pagesTable ? "Missing" : "Active"}</li>
                                                <li className={!dbStatus.sectionsTable ? "text-red-400" : "text-green-400"}>website_sections - {!dbStatus.sectionsTable ? "Missing" : "Active"}</li>
                                                <li className={!dbStatus.hasImageUrls ? "text-red-400" : "text-green-400"}>image_urls column - {!dbStatus.hasImageUrls ? "Missing" : "Active"}</li>
                                                <li className={!dbStatus.hasAlignment ? "text-red-400" : "text-green-400"}>alignment column - {!dbStatus.hasAlignment ? "Missing" : "Active"}</li>
                                            </ul>
                                        </div>
                                        <div className="flex gap-3">
                                            <Button onClick={handleCopySQL} className="gap-2">
                                                <Save className="h-4 w-4" />
                                                Copy Setup SQL
                                            </Button>
                                            <Button variant="outline" onClick={() => window.open('https://supabase.com/dashboard/project/_/sql/new', '_blank')}>
                                                Go to SQL Editor
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            ) : !selectedPage ? (
                                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                                    {pages.map((page) => (
                                        <Card
                                            key={page.id}
                                            className="bg-card/50 border-border/50 hover:bg-secondary/30 transition-colors cursor-pointer"
                                            onClick={() => handleSelectPage(page)}
                                        >
                                            <CardHeader>
                                                <CardTitle className="text-lg">{page.name}</CardTitle>
                                                <CardDescription>/{page.slug}</CardDescription>
                                            </CardHeader>
                                        </Card>
                                    ))}
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <Button variant="ghost" onClick={handleBackToPages} className="gap-2">
                                            <ChevronLeft className="h-4 w-4" />
                                            Back to Pages
                                        </Button>
                                        <h3 className="text-xl font-bold">{selectedPage.name} Content</h3>
                                        <Button onClick={handleAddNewSection} className="gap-2">
                                            <Plus className="h-4 w-4" />
                                            Add Section
                                        </Button>
                                    </div>

                                    {isEditing ? (
                                        <Card className="bg-card/50 border-border/50">
                                            <CardHeader>
                                                <CardTitle>{currentSection.id ? "Edit Section" : "New Section"}</CardTitle>
                                            </CardHeader>
                                            <CardContent className="space-y-6">
                                                <div className="space-y-2">
                                                    <label className="text-sm font-medium">Section Heading (Rich Text)</label>
                                                    <RichTextEditor
                                                        value={currentSection.title || ""}
                                                        onChange={(val) => setCurrentSection({ ...currentSection, title: val })}
                                                        placeholder="Enter heading..."
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-sm font-medium">Content (Rich Text)</label>
                                                    <RichTextEditor
                                                        value={currentSection.content || ""}
                                                        onChange={(val) => setCurrentSection({ ...currentSection, content: val })}
                                                        placeholder="Enter description..."
                                                    />
                                                </div>

                                                <div className="space-y-3 pt-4 border-t border-border">
                                                    <label className="text-sm font-medium">Section Alignment</label>
                                                    <div className="flex gap-2">
                                                        <Button
                                                            variant={currentSection.alignment === 'left' ? 'secondary' : 'ghost'}
                                                            size="sm"
                                                            className="gap-2"
                                                            onClick={() => setCurrentSection({ ...currentSection, alignment: 'left' })}
                                                        >
                                                            <AlignLeft className="h-4 w-4" />
                                                            Left
                                                        </Button>
                                                        <Button
                                                            variant={currentSection.alignment === 'center' ? 'secondary' : 'ghost'}
                                                            size="sm"
                                                            className="gap-2"
                                                            onClick={() => setCurrentSection({ ...currentSection, alignment: 'center' })}
                                                        >
                                                            <AlignCenter className="h-4 w-4" />
                                                            Center
                                                        </Button>
                                                        <Button
                                                            variant={currentSection.alignment === 'right' ? 'secondary' : 'ghost'}
                                                            size="sm"
                                                            className="gap-2"
                                                            onClick={() => setCurrentSection({ ...currentSection, alignment: 'right' })}
                                                        >
                                                            <AlignRight className="h-4 w-4" />
                                                            Right
                                                        </Button>
                                                    </div>
                                                    <p className="text-[10px] text-muted-foreground">
                                                        * Center and Right alignments are relative to the whole screen.
                                                    </p>
                                                </div>

                                                <div className="space-y-4 pt-4 border-t border-border">
                                                    <label className="text-sm font-medium flex items-center gap-2">
                                                        <ImagePlus className="h-4 w-4" />
                                                        Images (Gallery)
                                                    </label>

                                                    <div className="flex gap-2">
                                                        <Input
                                                            value={newImageUrl}
                                                            onChange={(e) => setNewImageUrl(e.target.value)}
                                                            placeholder="Paste image URL here..."
                                                            className="bg-secondary/30"
                                                        />
                                                        <Button onClick={handleAddImage} variant="secondary">
                                                            Add
                                                        </Button>
                                                    </div>

                                                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                                        {(currentSection.image_urls || []).map((url, idx) => (
                                                            <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border border-border group">
                                                                <img src={url} alt={`Section img ${idx}`} className="w-full h-full object-cover" />
                                                                <button
                                                                    onClick={() => handleRemoveImage(idx)}
                                                                    className="absolute top-1 right-1 p-1 bg-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                                                >
                                                                    <X className="h-3 w-3 text-white" />
                                                                </button>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div className="flex justify-end gap-2 pt-6 border-t border-border">
                                                    <Button variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
                                                    <Button onClick={handleSaveSection} className="gap-2">
                                                        <Save className="h-4 w-4" />
                                                        Save Changes
                                                    </Button>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ) : (
                                        <div className="grid gap-4">
                                            {sections.length === 0 ? (
                                                <div className="p-12 text-center rounded-xl border-2 border-dashed border-border/50 bg-secondary/10">
                                                    <p className="text-muted-foreground">No sections found for this page.</p>
                                                </div>
                                            ) : (
                                                sections.map((section) => (
                                                    <Card key={section.id} className="bg-card/50 border-border/50">
                                                        <CardHeader className="flex flex-row items-center justify-between py-4">
                                                            <div>
                                                                <CardTitle className="text-base">{section.title}</CardTitle>
                                                                <CardDescription className="line-clamp-1">{section.content}</CardDescription>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <Button variant="ghost" size="icon" onClick={() => handleEditSection(section)}>
                                                                    <Edit2 className="h-4 w-4" />
                                                                </Button>
                                                                <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600 hover:bg-red-500/10" onClick={() => handleDeleteSection(section.id)}>
                                                                    <Trash2 className="h-4 w-4" />
                                                                </Button>
                                                            </div>
                                                        </CardHeader>
                                                    </Card>
                                                ))
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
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
