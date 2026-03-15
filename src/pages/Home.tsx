import { motion } from "framer-motion";
import { UserSearch } from "@/components/search/UserSearch";
import { EmptyGridPlaceholder } from "@/components/shared/ContentGrid";
import { useCMS } from "@/hooks/useCMS";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/contexts/AppContext";

export default function Home() {
  const { sections, loading } = useCMS("home");
  const navigate = useNavigate();
  const { user, setIsLoginModalOpen } = useApp();

  return (
    <div className="p-[24px] pb-20 max-w-[2000px] mx-auto min-h-screen">
      {/* Hero Section - Balanced margins for 24px spacing */}
      <div className="flex flex-col-reverse lg:flex-row gap-[24px] lg:min-h-[calc(100vh-144px)] mb-[24px] items-start">
        {/* Left Hero: Search Bar and text */}
        <div className="flex-1 w-full">
          <div className="mb-[40px]">
            <UserSearch />
          </div>

          <div className="mt-[30px] lg:mt-[60px] space-y-[16px] lg:space-y-[30px]">
            <h1 className="text-3xl md:text-4xl lg:text-5xl xl:text-8xl font-normal tracking-tight leading-[0.9] text-white">
              What happens to <br /> ideas <br /> that never come to life?
            </h1>
            <p className="text-base md:text-lg xl:text-2xl [@media(max-aspect-ratio:4/3)]:text-xl [@media(max-aspect-ratio:1/1)]:text-2xl font-light italic text-brand-grey leading-relaxed">
              <span className="font-bold text-white not-italic">mesh.muses</span> is a studio that brings creators across diverse creative mediums together to find collaborators, work on projects, and turn unfinished ideas into something real.
            </p>
            <button
              onClick={() => navigate("/about")}
              className="w-full lg:w-auto bg-white text-black hover:bg-white/90 rounded-lg uppercase font-medium text-[0.875rem] h-[2.25rem] px-[1rem] tracking-widest transition-all active:scale-95"
            >
              KNOW MORE OF THE STUDIO
            </button>
          </div>
        </div>

        {/* Right Hero: Large Sticky Image Placeholder - Above text on mobile */}
        <div className="w-full lg:w-auto">
          <div className="lg:sticky lg:top-[128px]">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="aspect-square w-full lg:h-[calc(100vh-220px)] lg:w-auto rounded-lg bg-gradient-to-br from-secondary/30 to-secondary/10 border border-white/5 flex items-center justify-center overflow-hidden"
            >
              {/* CLEAN RESET: Removed development placeholder text */}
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
              className={`text-xl md:text-2xl lg:text-3xl xl:text-5xl font-normal uppercase tracking-wider prose prose-invert max-w-none [&_h1]:text-white [&_h2]:text-white [&_p]:text-white ${section.alignment === 'center' ? '[&_*]:mx-auto' :
                section.alignment === 'right' ? '[&_*]:ml-auto' : ''
                }`}
              dangerouslySetInnerHTML={{ __html: section.title }}
            />

            <div
              className="text-brand-grey text-[16px] lg:text-lg whitespace-pre-wrap prose prose-invert max-w-none [&_strong]:text-white [&_b]:text-white"
              dangerouslySetInnerHTML={{ __html: section.content }}
            />

            {section.image_urls && section.image_urls.length > 0 && (
              <div
                className={`grid grid-cols-2 md:grid-cols-3 gap-6 ${section.alignment === 'center' ? 'justify-items-center' :
                  section.alignment === 'right' ? 'justify-items-end' : ''
                  }`}
              >
                {section.image_urls.slice(0, 6).map((url, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="aspect-[3/2] w-full rounded-lg overflow-hidden border border-border bg-secondary/10 group cursor-pointer responsive-column-height-tall p-1.5"
                  >
                    <div className="w-full h-full rounded overflow-hidden">
                      <img
                        src={url}
                        alt={`Gallery item ${idx}`}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
            {!section.image_urls?.length && <EmptyGridPlaceholder count={4} imageAspectRatioClassName="responsive-column-height-tall" />}
          </section>
        ))}

        {/* For You Section */}
        <section>
          <div className="flex items-center justify-between mb-[20px]">
            <h2 className="text-base md:text-lg lg:text-xl xl:text-2xl font-normal uppercase tracking-wider">
              <span className="text-white">GALLERY — </span>
              <span className="text-brand-grey">VIEW OTHERS' MASTERPIECES</span>
            </h2>
          </div>
          <EmptyGridPlaceholder count={6} imageAspectRatioClassName="responsive-column-height-tall" />
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mt-6">
            <button
              onClick={() => {
                if (user) {
                  navigate("/gallery");
                } else {
                  setIsLoginModalOpen(true);
                }
              }}
              className="col-span-2 md:col-span-1 md:col-start-2 w-full bg-white text-black hover:bg-white/90 rounded-lg uppercase font-medium text-[14px] h-10 px-6 tracking-widest transition-colors shadow-lg hover:scale-105 transform duration-200"
            >
              See all
            </button>
          </div>
        </section>

        {/* Selected by mesh.muses */}
        <section>
          <div className="flex items-center justify-between mb-[20px]">
            <div className="flex items-center gap-[10px]">
              <h2 className="text-base md:text-lg lg:text-xl xl:text-2xl font-semibold">Selected by mesh.muses</h2>
              <span className="px-[10px] py-[2.5px] text-[10px] md:text-xs font-medium bg-secondary rounded-full">
                New
              </span>
            </div>
          </div>
          <EmptyGridPlaceholder count={6} imageAspectRatioClassName="responsive-column-height-tall" />
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mt-6">
            <button
              onClick={() => {
                if (user) {
                  // Navigate to full view
                } else {
                  setIsLoginModalOpen(true);
                }
              }}
              className="col-span-2 md:col-span-1 md:col-start-2 w-full bg-white text-black hover:bg-white/90 rounded-lg uppercase font-medium text-[14px] h-10 px-6 tracking-widest transition-colors shadow-lg hover:scale-105 transform duration-200"
            >
              See all
            </button>
          </div>
        </section>

        {/* Recently Viewed */}
        <section>
          <div className="flex items-center justify-between mb-[20px]">
            <h2 className="text-base md:text-lg lg:text-xl xl:text-2xl font-semibold">Recently Viewed</h2>
          </div>
          <EmptyGridPlaceholder count={6} imageAspectRatioClassName="responsive-column-height-tall" />
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mt-6">
            <button
              onClick={() => {
                if (user) {
                  // Navigate to full view
                } else {
                  setIsLoginModalOpen(true);
                }
              }}
              className="col-span-2 md:col-span-1 md:col-start-2 w-full bg-white text-black hover:bg-white/90 rounded-lg uppercase font-medium text-[14px] h-10 px-6 tracking-widest transition-colors shadow-lg hover:scale-105 transform duration-200"
            >
              See all
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
