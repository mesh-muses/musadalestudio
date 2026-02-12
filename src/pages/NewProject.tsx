import { motion } from "framer-motion";
import { CategoryTabs } from "@/components/shared/CategoryTabs";
import { EmptyGridPlaceholder } from "@/components/shared/ContentGrid";
import { useApp } from "@/contexts/AppContext";

export default function NewProject() {
    const { user, setIsLoginModalOpen } = useApp();

    return (
        <div className="p-6 pb-20">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
            >
                <h1 className="text-3xl md:text-4xl font-light tracking-widest text-center uppercase mb-8">
                    NEW PROJECT
                </h1>
                <CategoryTabs />
            </motion.div>

            {/* Featured Section */}
            <section className="mb-10">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold">Trending Now</h2>
                    <button className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                        Refresh
                    </button>
                </div>
                <EmptyGridPlaceholder count={12} />
            </section>

            {/* Curated Collections */}
            <section className="mb-10">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold">Curated Collections</h2>
                    <button
                        onClick={() => {
                            if (user) {
                                // Navigate to full collections view
                            } else {
                                setIsLoginModalOpen(true);
                            }
                        }}
                        className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                        See all
                    </button>
                </div>

                {/* Collection Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                    {["Minimal Aesthetics", "Bold Typography", "Dark Mode UI"].map((title, i) => (
                        <motion.div
                            key={title}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="group cursor-pointer"
                        >
                            <div className="aspect-[4/3] bg-secondary/50 rounded-lg border border-border mb-3 overflow-hidden">
                                <div className="w-full h-full animate-pulse" />
                            </div>
                            <h3 className="font-medium group-hover:text-primary transition-colors">{title}</h3>
                            <p className="text-sm text-muted-foreground">24 elements</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Popular This Week */}
            <section>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold">Popular This Week</h2>
                </div>
                <EmptyGridPlaceholder count={8} />
            </section>
        </div>
    );
}
