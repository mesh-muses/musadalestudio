import { motion } from "framer-motion";
import { useCMS } from "@/hooks/useCMS";

export default function About() {
    const { sections, loading } = useCMS("about");

    return (
        <div className="p-6 lg:p-10">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-12"
            >
                <h1 className="text-[32px] md:text-[40px] lg:text-[45px] font-normal leading-tight mb-8">
                    <span className="text-white uppercase">ABOUT — </span>
                    <span className="text-brand-grey uppercase">A STUDIO FOR CREATORS</span>
                </h1>

                <div className="space-y-12">
                    {loading ? (
                        <p className="text-muted-foreground animate-pulse">Loading content...</p>
                    ) : sections.length > 0 ? (
                        sections.map(section => (
                            <div
                                key={section.id}
                                className={`space-y-6 transition-all duration-500 w-full ${section.alignment === 'center' ? 'max-w-4xl mx-auto text-center' :
                                    section.alignment === 'right' ? 'lg:max-w-[75%] ml-auto text-right' :
                                        'lg:max-w-[75%]'
                                    }`}
                            >
                                {section.title && (
                                    <div
                                        className={`text-xl font-semibold text-white/90 prose prose-invert max-w-none ${section.alignment === 'center' ? '[&_*]:mx-auto' :
                                            section.alignment === 'right' ? '[&_*]:ml-auto' : ''
                                            }`}
                                        dangerouslySetInnerHTML={{ __html: section.title }}
                                    />
                                )}
                                <div
                                    className="text-brand-grey text-lg leading-relaxed whitespace-pre-wrap prose prose-invert max-w-none [&_strong]:text-white [&_b]:text-white"
                                    dangerouslySetInnerHTML={{ __html: section.content }}
                                />

                                {section.image_urls && section.image_urls.length > 0 && (
                                    <div
                                        className={`grid gap-6 pt-4 ${section.alignment === 'center' ? 'justify-items-center' :
                                            section.alignment === 'right' ? 'justify-items-end' : ''
                                            }`}
                                        style={{
                                            gridTemplateColumns: `repeat(${section.image_urls.length}, 1fr)`
                                        }}
                                    >
                                        {section.image_urls.map((url, idx) => (
                                            <motion.div
                                                key={idx}
                                                initial={{ opacity: 0, scale: 0.95 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                transition={{ delay: idx * 0.1 }}
                                                className="h-[350px] w-full rounded-lg overflow-hidden border border-border bg-secondary/10 group cursor-pointer"
                                            >
                                                <img
                                                    src={url}
                                                    alt={`About gallery ${idx}`}
                                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                />
                                            </motion.div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))
                    ) : (
                        <div className="w-full lg:max-w-[75%] space-y-6">
                            <p className="text-muted-foreground text-lg leading-relaxed">
                                mesh.muses is a collaborative ecosystem designed for creators, designers, and visionaries.
                                We believe in the power of shared inspiration and the seamless connection between ideas and execution.
                            </p>
                            <p className="text-muted-foreground text-lg leading-relaxed">
                                Started with a simple goal: to create a space where inspiration isn't just saved, but transformed into reality.
                            </p>
                        </div>
                    )}
                </div>
            </motion.div>
        </div>
    );
}
