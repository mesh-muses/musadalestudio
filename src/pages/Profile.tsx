import { useState } from "react";
import { motion } from "framer-motion";
import { Settings, Link as LinkIcon, Twitter, Instagram, MapPin, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { EmptyGridPlaceholder } from "@/components/shared/ContentGrid";

const tabs = ["Elements", "Clusters", "Connected", "Likes"];

export default function Profile() {
  const [activeTab, setActiveTab] = useState("Elements");
  const { setIsSettingsModalOpen } = useApp();

  return (
    <div className="p-6">
      {/* Profile Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          {/* Avatar */}
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shrink-0">
            <span className="text-white text-3xl font-bold">U</span>
          </div>

          {/* Info */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold">Username</h1>
              <span className="px-2 py-0.5 text-xs font-medium bg-secondary rounded-full">
                Pro
              </span>
            </div>
            <p className="text-muted-foreground mb-3 max-w-md">
              Creative designer and visual artist. Collecting inspiration for the next big thing.
            </p>
            
            {/* Meta Info */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                San Francisco, CA
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                Joined March 2024
              </span>
              <a href="#" className="flex items-center gap-1 hover:text-foreground transition-colors">
                <LinkIcon className="h-4 w-4" />
                portfolio.design
              </a>
            </div>

            {/* Social Links */}
            <div className="flex items-center gap-2 mt-3">
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Twitter className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Instagram className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setIsSettingsModalOpen(true)}>
              <Settings className="h-4 w-4 mr-2" />
              Edit Profile
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-6 mt-6 pt-6 border-t border-border">
          <div>
            <p className="text-2xl font-bold">248</p>
            <p className="text-sm text-muted-foreground">Elements</p>
          </div>
          <div>
            <p className="text-2xl font-bold">12</p>
            <p className="text-sm text-muted-foreground">Clusters</p>
          </div>
          <div>
            <p className="text-2xl font-bold">1.2k</p>
            <p className="text-sm text-muted-foreground">Followers</p>
          </div>
          <div>
            <p className="text-2xl font-bold">342</p>
            <p className="text-sm text-muted-foreground">Following</p>
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="border-b border-border mb-6">
        <div className="flex items-center gap-1">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`relative px-4 py-3 text-sm font-medium transition-colors ${
                activeTab === tab
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab}
              {activeTab === tab && (
                <motion.div
                  layoutId="activeProfileTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-foreground"
                  transition={{ type: "spring", damping: 25, stiffness: 300 }}
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        {activeTab === "Clusters" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="group cursor-pointer"
              >
                <div className="aspect-[4/3] bg-secondary/50 rounded-lg border border-border mb-3 overflow-hidden group-hover:border-muted-foreground/50 transition-colors">
                  <div className="w-full h-full animate-pulse" />
                </div>
                <div className="h-4 w-2/3 bg-secondary rounded animate-pulse mb-1" />
                <div className="h-3 w-1/3 bg-secondary rounded animate-pulse" />
              </motion.div>
            ))}
          </div>
        ) : (
          <EmptyGridPlaceholder count={12} />
        )}
      </motion.div>
    </div>
  );
}
