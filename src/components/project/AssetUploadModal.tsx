import { useState, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Image, Video, Link, Upload, Loader2, X, Plus, FileUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface AssetUploadModalProps {
    isOpen: boolean;
    onClose: () => void;
    projectId: string;
    onUploadComplete: () => void;
}

const generateVideoThumbnail = (file: File): Promise<Blob> => {
    return new Promise((resolve, reject) => {
        const video = document.createElement('video');
        video.preload = 'metadata';
        video.src = URL.createObjectURL(file);
        video.muted = true;
        video.playsInline = true;

        video.onloadedmetadata = () => {
            video.currentTime = 1; // Seek to 1 second
        };

        video.onseeked = () => {
            const canvas = document.createElement('canvas');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
            canvas.toBlob((blob) => {
                if (blob) resolve(blob);
                else reject(new Error('Canvas toBlob failed'));
                URL.revokeObjectURL(video.src);
            }, 'image/jpeg', 0.8);
        };

        video.onerror = () => {
            reject(new Error('Video load error'));
            URL.revokeObjectURL(video.src);
        };
    });
};

export function AssetUploadModal({ isOpen, onClose, projectId, onUploadComplete }: AssetUploadModalProps) {
    const [isUploading, setIsUploading] = useState(false);
    const [linkTitle, setLinkTitle] = useState("");
    const [linkUrl, setLinkUrl] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (projectId === "new") {
            toast.warning("Please save the project first before uploading assets.");
            if (fileInputRef.current) fileInputRef.current.value = "";
            return;
        }

        const files = e.target.files;
        if (!files || files.length === 0) return;

        setIsUploading(true);
        try {
            for (const file of Array.from(files)) {
                // 1. Upload to storage
                const fileExt = file.name.split('.').pop();
                const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
                const filePath = `${projectId}/${fileName}`;

                const { error: uploadError } = await supabase.storage
                    .from('project-assets')
                    .upload(filePath, file);

                if (uploadError) throw uploadError;

                // 2. Get Public URL
                const { data: { publicUrl } } = supabase.storage
                    .from('project-assets')
                    .getPublicUrl(filePath);

                // 3. Handle Video Thumbnail
                let thumbnailUrl = null;
                if (file.type.startsWith('video/')) {
                    try {
                        const thumbnailBlob = await generateVideoThumbnail(file);
                        const thumbFileName = `thumb_${fileName.replace(/\.[^/.]+$/, "")}.jpg`;
                        const thumbPath = `${projectId}/${thumbFileName}`;

                        const { error: thumbUploadError } = await supabase.storage
                            .from('project-assets')
                            .upload(thumbPath, thumbnailBlob);

                        if (!thumbUploadError) {
                            const { data: { publicUrl: thumbPublicUrl } } = supabase.storage
                                .from('project-assets')
                                .getPublicUrl(thumbPath);
                            thumbnailUrl = thumbPublicUrl;
                        }
                    } catch (thumbError) {
                        console.error("Failed to generate thumbnail:", thumbError);
                    }
                }

                // 4. Save to database
                const { error: dbError } = await supabase
                    .from('project_assets')
                    .insert({
                        project_id: projectId,
                        type: 'media',
                        url: publicUrl,
                        thumbnail_url: thumbnailUrl,
                        mime_type: file.type
                    });

                if (dbError) throw dbError;
            }

            toast.success("Media uploaded successfully");
            onUploadComplete();
            onClose();
        } catch (error: any) {
            console.error("Upload error:", error);
            toast.error(`Upload failed: ${error.message}`);
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    };

    const handleLinkSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (projectId === "new") {
            toast.warning("Please save the project first before adding links.");
            return;
        }

        if (!linkUrl.trim()) return;

        setIsUploading(true);
        try {
            const { error: dbError } = await supabase
                .from('project_assets')
                .insert({
                    project_id: projectId,
                    type: 'link',
                    url: linkUrl,
                    title: linkTitle || linkUrl
                });

            if (dbError) throw dbError;

            toast.success("External link added successfully");
            setLinkTitle("");
            setLinkUrl("");
            onUploadComplete();
            onClose();
        } catch (error: any) {
            console.error("Link error:", error);
            toast.error(`Failed to add link: ${error.message}`);
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-md bg-[#0a0a0a] border-border/60 text-white">
                <DialogHeader>
                    <DialogTitle className="text-xl font-semibold tracking-wide flex items-center gap-2">
                        <Upload className="h-5 w-5 text-primary" />
                        ADD ASSETS
                    </DialogTitle>
                </DialogHeader>

                <Tabs defaultValue="media" className="mt-4">
                    <TabsList className="grid grid-cols-2 bg-white/5 border border-white/10 p-1">
                        <TabsTrigger value="media" className="data-[state=active]:bg-white data-[state=active]:text-black gap-2">
                            <Image className="h-4 w-4" />
                            MEDIA
                        </TabsTrigger>
                        <TabsTrigger value="link" className="data-[state=active]:bg-white data-[state=active]:text-black gap-2">
                            <Link className="h-4 w-4" />
                            LINK
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="media" className="mt-6 space-y-6">
                        <div className="flex flex-col items-center justify-center border-2 border-dashed border-border/40 rounded-2xl p-8 bg-white/[0.02] hover:bg-white/[0.04] transition-colors cursor-pointer"
                             onClick={() => !isUploading && fileInputRef.current?.click()}>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/png, image/jpeg, video/mp4"
                                multiple
                                className="hidden"
                                onChange={handleFileUpload}
                                disabled={isUploading}
                            />
                            {isUploading ? (
                                <Loader2 className="h-10 w-10 text-primary animate-spin" />
                            ) : (
                                <div className="text-center">
                                    <FileUp className="h-10 w-10 text-muted-foreground/40 mx-auto mb-4" />
                                    <p className="text-sm font-medium mb-1">Upload Images or Videos</p>
                                    <p className="text-xs text-muted-foreground/60">png, jpeg, mp4 supported</p>
                                </div>
                            )}
                        </div>
                    </TabsContent>

                    <TabsContent value="link" className="mt-6">
                        <form onSubmit={handleLinkSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="linkTitle" className="text-xs uppercase tracking-widest text-muted-foreground">Link preview title</Label>
                                <Input
                                    id="linkTitle"
                                    placeholder="e.g. Portfolio Website"
                                    value={linkTitle}
                                    onChange={(e) => setLinkTitle(e.target.value)}
                                    className="bg-white/5 border-white/10 text-sm h-11"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="linkUrl" className="text-xs uppercase tracking-widest text-muted-foreground">Link address</Label>
                                <Input
                                    id="linkUrl"
                                    placeholder="https://example.com"
                                    value={linkUrl}
                                    onChange={(e) => setLinkUrl(e.target.value)}
                                    required
                                    className="bg-white/5 border-white/10 text-sm h-11"
                                />
                            </div>
                            <Button 
                                type="submit" 
                                disabled={isUploading}
                                className="w-full h-11 gap-2 mt-4"
                            >
                                {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                                ADD LINK
                            </Button>
                        </form>
                    </TabsContent>
                </Tabs>
            </DialogContent>
        </Dialog>
    );
}
