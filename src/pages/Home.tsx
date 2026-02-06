import { motion } from "framer-motion";
import { SearchBar } from "@/components/shared/SearchBar";
import { EmptyGridPlaceholder } from "@/components/shared/ContentGrid";
import { useCMS } from "@/hooks/useCMS";

export default function Home() {
  const { sections, loading } = useCMS("home");

  return (
    <div className="p-[24px] max-w-[2000px] mx-auto min-h-screen">
      {/* Hero Section - Balanced margins for 24px spacing */}
      <div className="flex flex-col-reverse lg:flex-row gap-[24px] lg:min-h-[calc(100vh-144px)] mb-[24px] items-start">
        {/* Left Hero: Search Bar and text */}
        <div className="flex-1 w-full">
          <div className="mb-[40px]">
            <SearchBar />
          </div>

          <div className="mt-[40px] lg:mt-[60px] space-y-[20px] lg:space-y-[30px]">
            <h1 className="text-[32px] md:text-[45px] lg:text-[55px] font-bold text-white leading-[1.1]">
              What happens to <br /> ideas <br /> that never come to life?
            </h1>
            <p className="text-[25px] text-brand-grey leading-relaxed">
              <span className="font-bold text-white">mesh.muses</span> is a studio that brings creators across diverse creative mediums together to find collaborators, work on projects, and turn unfinished ideas into something real.
            </p>
          </div>
        </div>

        {/* Right Hero: Large Sticky Image Placeholder - Above text on mobile */}
        <div className="w-full lg:w-auto">
          <div className="lg:sticky lg:top-[128px]">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="aspect-square w-full lg:h-[calc(100vh-220px)] lg:w-auto rounded-lg bg-gradient-to-br from-secondary/30 to-secondary/10 border border-border flex items-center justify-center"
            >
              <div className="text-center p-[40px]">
                <div className="w-[60px] h-[60px] rounded-lg bg-muted/50 mx-auto mb-[20px] flex items-center justify-center">
                  <div className="w-[40px] h-[40px] border-2 border-dashed border-muted-foreground/30 rounded" />
                </div>
                <p className="text-muted-foreground text-[16px]">Hero Section</p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Main Content Areas - Below Hero */}
      <div className="max-w-[1600px] mx-auto space-y-[48px]">
        {/* Dynamic CMS Sections */}
        {!loading && sections.map((section) => (
          <section
            key={section.id}
            className={`space-y-6 transition-all duration-500 w-full ${section.alignment === 'center' ? 'max-w-4xl mx-auto text-center' :
              section.alignment === 'right' ? 'lg:max-w-[75%] ml-auto text-right' :
                'lg:max-w-[75%]'
              }`}
          >
            <div
              className={`text-[22.5px] lg:text-[25px] font-normal uppercase tracking-wider prose prose-invert max-w-none [&_h1]:text-white [&_h2]:text-white [&_p]:text-white ${section.alignment === 'center' ? '[&_*]:mx-auto' :
                section.alignment === 'right' ? '[&_*]:ml-auto' : ''
                }`}
              dangerouslySetInnerHTML={{ __html: section.title }}
            />

            <div
              className="text-brand-grey text-lg whitespace-pre-wrap prose prose-invert max-w-none [&_strong]:text-white [&_b]:text-white"
              dangerouslySetInnerHTML={{ __html: section.content }}
            />

            {section.image_urls && section.image_urls.length > 0 && (
              <div
                className={`grid gap-[24px] ${section.alignment === 'center' ? 'justify-items-center' :
                  section.alignment === 'right' ? 'justify-items-end' : ''
                  }`}
                style={{
                  gridTemplateColumns: `repeat(${section.image_urls.length}, 1fr)`
                }}
              >
                {section.image_urls.map((url, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="h-[400px] w-full rounded-lg overflow-hidden border border-border bg-secondary/10 group cursor-pointer"
                  >
                    <img
                      src={url}
                      alt={`Gallery item ${idx}`}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </motion.div>
                ))}
              </div>
            )}
            {!section.image_urls?.length && <EmptyGridPlaceholder count={4} />}
          </section>
        ))}

        {/* For You Section */}
        <section>
          <div className="flex items-center justify-between mb-[20px]">
            <h2 className="text-[22.5px] lg:text-[25px] font-normal uppercase tracking-wider">
              <span className="text-white">GALLERY — </span>
              <span className="text-brand-grey">VIEW OTHERS' MASTERPIECES</span>
            </h2>
            <button className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              See all
            </button>
          </div>
          <EmptyGridPlaceholder count={8} />
        </section>

        {/* Selected by Cosmos */}
        <section>
          <div className="flex items-center justify-between mb-[20px]">
            <div className="flex items-center gap-[10px]">
              <h2 className="text-lg font-semibold">Selected by Cosmos</h2>
              <span className="px-[10px] py-[2.5px] text-xs font-medium bg-secondary rounded-full">
                New
              </span>
            </div>
            <button className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              See all
            </button>
          </div>
          <EmptyGridPlaceholder count={6} />
        </section>

        {/* Recently Viewed */}
        <section>
          <div className="flex items-center justify-between mb-[20px]">
            <h2 className="text-lg font-semibold">Recently Viewed</h2>
            <button className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Clear history
            </button>
          </div>
          <EmptyGridPlaceholder count={4} />
        </section>
      </div>
    </div>
  );
}
