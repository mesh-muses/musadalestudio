import { useState } from "react";
import { Lock, Globe, Image } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

export function CreateClusterModal() {
  const { isCreateClusterModalOpen, setIsCreateClusterModalOpen, addWorkshelfItem } = useApp();
  const [name, setName] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (name.trim()) {
      addWorkshelfItem({
        id: Math.random().toString(36).substr(2, 9),
        name: name.trim(),
        count: 0,
        isPrivate: isPrivate,
        type: "cluster",
      });
      setIsCreateClusterModalOpen(false);
      setName("");
      setIsPrivate(false);
    }
  };

  return (
    <Dialog open={isCreateClusterModalOpen} onOpenChange={setIsCreateClusterModalOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create a new cluster</DialogTitle>
          <DialogDescription>
            Clusters help you organize your saved inspiration.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          {/* Cover Image Placeholder */}
          <div className="aspect-video rounded-lg border-2 border-dashed border-border flex items-center justify-center bg-secondary/50 cursor-pointer hover:bg-secondary transition-colors">
            <div className="text-center">
              <Image className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">
                Click to add cover image
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="cluster-name">Cluster name</Label>
            <Input
              id="cluster-name"
              placeholder="My inspiration"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-secondary border-border"
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {isPrivate ? (
                <Lock className="h-5 w-5 text-muted-foreground" />
              ) : (
                <Globe className="h-5 w-5 text-muted-foreground" />
              )}
              <div>
                <p className="text-sm font-medium">
                  {isPrivate ? "Private" : "Public"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {isPrivate
                    ? "Only you can see this cluster"
                    : "Anyone can view this cluster"}
                </p>
              </div>
            </div>
            <Switch
              checked={isPrivate}
              onCheckedChange={setIsPrivate}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setIsCreateClusterModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={!name.trim()}>
              Create Cluster
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
