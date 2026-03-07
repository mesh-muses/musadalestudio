import { motion } from "framer-motion";

export default function NewProject() {
    return (
        <div className="p-6 pb-20">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
            >
                <h1 className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-light tracking-widest text-center uppercase mb-8">
                    NEW PROJECT
                </h1>
            </motion.div>
        </div>
    );
}
