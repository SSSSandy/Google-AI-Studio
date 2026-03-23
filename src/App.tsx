import { motion } from "motion/react";
import { SCRIPT_TITLE, SCRIPT_CONTENT } from "./constants";
import NarrationPlayer from "./components/NarrationPlayer";
import { Shield, Globe, TrendingUp, AlertCircle } from "lucide-react";
import { useRef, useEffect } from "react";

export default function App() {
  const contentRef = useRef<HTMLDivElement>(null);

  const handleProgress = (progress: number) => {
    if (contentRef.current) {
      const scrollHeight = contentRef.current.scrollHeight;
      const clientHeight = contentRef.current.clientHeight;
      const maxScroll = scrollHeight - clientHeight;
      
      // We want to scroll smoothly to the position corresponding to the progress
      // Adding a small offset so the current text is roughly in the middle
      const targetScroll = maxScroll * progress;
      
      contentRef.current.scrollTo({
        top: targetScroll,
        behavior: progress === 0 ? "auto" : "smooth"
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] selection:bg-white/20 flex flex-col">
      {/* Background Atmosphere */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-red-900/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-900/10 blur-[120px] rounded-full" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.03]" />
      </div>

      <main className="relative z-10 max-w-6xl mx-auto px-6 py-12 flex-1 flex flex-col w-full">
        {/* Header Section */}
        <header className="mb-8 shrink-0">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <span className="px-3 py-1 text-[10px] font-mono uppercase tracking-[0.2em] border border-white/20 rounded-full text-white/60">
                Strategic Analysis
              </span>
              <div className="h-[1px] flex-1 bg-gradient-to-r from-white/20 to-transparent" />
            </div>
            
            <h1 className="text-4xl md:text-6xl font-serif font-medium tracking-tight mb-6 text-gradient">
              {SCRIPT_TITLE}
            </h1>

            <NarrationPlayer text={SCRIPT_CONTENT} onProgress={handleProgress} />
          </motion.div>
        </header>

        {/* Content Section */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 flex-1 min-h-0">
          <div className="md:col-span-8 flex flex-col min-h-0">
            <motion.div 
              ref={contentRef}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 1 }}
              className="narrative-text whitespace-pre-wrap font-sans overflow-y-auto pr-6 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent"
            >
              {SCRIPT_CONTENT.split('\n\n').map((paragraph, idx) => (
                <p key={idx} className="transition-opacity duration-500">
                  {paragraph}
                </p>
              ))}
            </motion.div>
          </div>

          {/* Sidebar / Key Points */}
          <aside className="md:col-span-4 space-y-6 hidden md:block">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
              className="glass-panel p-6"
            >
              <h3 className="text-xs font-mono uppercase tracking-widest text-white/40 mb-6 flex items-center gap-2">
                <Shield className="w-3 h-3" /> Key Factors
              </h3>
              
              <ul className="space-y-6">
                <li className="group">
                  <div className="flex items-start gap-4">
                    <div className="mt-1 p-2 rounded-lg bg-white/5 group-hover:bg-white/10 transition-colors">
                      <Globe className="w-4 h-4 text-white/60" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold mb-1">Geopolitical Impact</h4>
                      <p className="text-xs text-white/40 leading-relaxed">
                        The conflict has reshaped global alliances and the role of NATO.
                      </p>
                    </div>
                  </div>
                </li>

                <li className="group">
                  <div className="flex items-start gap-4">
                    <div className="mt-1 p-2 rounded-lg bg-white/5 group-hover:bg-white/10 transition-colors">
                      <TrendingUp className="w-4 h-4 text-white/60" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold mb-1">Economic Warfare</h4>
                      <p className="text-xs text-white/40 leading-relaxed">
                        SWIFT disconnection and asset freezing as strategic weapons.
                      </p>
                    </div>
                  </div>
                </li>

                <li className="group">
                  <div className="flex items-start gap-4">
                    <div className="mt-1 p-2 rounded-lg bg-white/5 group-hover:bg-white/10 transition-colors">
                      <AlertCircle className="w-4 h-4 text-white/60" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold mb-1">Future Outlook</h4>
                      <p className="text-xs text-white/40 leading-relaxed">
                        A shift towards a multi-polar financial system and long-term attrition.
                      </p>
                    </div>
                  </div>
                </li>
              </ul>

              <div className="mt-8 pt-8 border-t border-white/10">
                <p className="text-[10px] font-mono text-white/20 uppercase tracking-widest leading-loose">
                  Analysis based on current geopolitical trends and strategic military doctrines.
                </p>
              </div>
            </motion.div>
          </aside>
        </div>

        {/* Footer */}
        <footer className="mt-8 pt-6 border-t border-white/5 text-center shrink-0">
          <p className="text-white/20 text-xs font-mono tracking-widest uppercase">
            &copy; 2026 Strategic Analysis Bureau • जय श्री राम
          </p>
        </footer>
      </main>
    </div>
  );
}
