import { useState, useCallback } from "react";
import Cropper from "react-easy-crop";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface ProjectThumbnailCropModalProps {
    isOpen: boolean;
    onClose: () => void;
    imageSrc: string;
    aspectRatio: number;
    onCropComplete: (croppedDataUrl: string) => void;
}

export function ProjectThumbnailCropModal({ isOpen, onClose, imageSrc, aspectRatio, onCropComplete }: ProjectThumbnailCropModalProps) {
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);

    const handleCropComplete = useCallback((croppedArea: any, croppedAreaPixels: any) => {
        setCroppedAreaPixels(croppedAreaPixels);
    }, []);

    const createImage = (url: string): Promise<HTMLImageElement> =>
        new Promise((resolve, reject) => {
            const image = new Image();
            image.addEventListener("load", () => resolve(image));
            image.addEventListener("error", (error) => reject(error));
            image.setAttribute('crossOrigin', 'anonymous'); 
            image.src = url;
        });

    const getCroppedImg = async (imageSrc: string, pixelCrop: any): Promise<string> => {
        const image = await createImage(imageSrc);
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        if (!ctx) {
            throw new Error("No 2d context");
        }

        // Set dimensions to crop target
        canvas.width = pixelCrop.width;
        canvas.height = pixelCrop.height;

        ctx.drawImage(
            image,
            pixelCrop.x,
            pixelCrop.y,
            pixelCrop.width,
            pixelCrop.height,
            0,
            0,
            pixelCrop.width,
            pixelCrop.height
        );

        // Convert the scaled crop payload back to base64 keeping extremely high compression efficiency
        return canvas.toDataURL("image/jpeg", 0.92);
    };

    const handleSave = async () => {
        try {
            const croppedImage = await getCroppedImg(imageSrc, croppedAreaPixels);
            onCropComplete(croppedImage);
            onClose();
        } catch (e) {
            console.error("Error cropping image:", e);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="bg-[#0a0a0a] border-white/10 text-white max-w-4xl p-6 md:p-10 shadow-[0_0_100px_rgba(0,0,0,0.8)] backdrop-blur-3xl">
                <DialogHeader>
                    <DialogTitle className="text-xl md:text-2xl font-light tracking-widest uppercase mb-4 text-center">Fit Thumbnail to Project Card</DialogTitle>
                </DialogHeader>
                <div className="relative w-full h-[60vh] bg-black/50 rounded-2xl overflow-hidden mt-4 border border-white/10">
                    <Cropper
                        image={imageSrc}
                        crop={crop}
                        zoom={zoom}
                        aspect={aspectRatio}
                        onCropChange={setCrop}
                        onCropComplete={handleCropComplete}
                        onZoomChange={setZoom}
                        showGrid={false}
                        classes={{ containerClassName: "rounded-2xl" }}
                    />
                </div>
                <div className="flex justify-center mt-6 z-10 w-full relative">
                     <span className="text-[10px] text-muted-foreground/60 uppercase tracking-widest">Pinch or scroll to zoom. Drag to reposition.</span>
                </div>
                <DialogFooter className="mt-8 flex flex-col sm:flex-row justify-center gap-4 w-full">
                    <Button variant="ghost" onClick={onClose} className="h-12 px-8 uppercase tracking-widest text-[10px] font-bold border-white/20 hover:bg-white/5 border rounded-xl">Cancel</Button>
                    <Button onClick={handleSave} className="h-12 px-10 bg-white text-black hover:bg-white/90 font-bold tracking-widest uppercase text-[10px] rounded-xl shadow-xl shadow-white/10 hover:scale-105 transition-all outline-none">Crop & Upload</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
