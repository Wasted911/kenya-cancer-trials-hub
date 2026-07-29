import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

/**
 * AboutPage — route: /about
 * Information about the platform and data sources with scroll-reveal animations.
 */
export default function AboutPage() {
  const fadeInUp = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  return (
    <div className="h-full w-full flex flex-col glass-panel overflow-y-auto">
      <div className="flex-1 w-full max-w-[1200px] mx-auto p-8 lg:p-12">
        
        {/* Hero Section */}
        <motion.div 
          initial="hidden" 
          animate="visible" 
          variants={staggerContainer}
          className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center min-h-[70vh] mb-24"
        >
          {/* Left: Typography */}
          <div className="space-y-6">
            <motion.div variants={fadeInUp} className="inline-block px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-medium text-white/80 tracking-wide uppercase">
              Kenya's Leading Healthcare AI
            </motion.div>
            
            <motion.h1 variants={fadeInUp} className="text-5xl lg:text-7xl font-bold text-white leading-[1.1] tracking-tight">
              Revolutionizing Cancer Research <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-blue-400">
                with Data.
              </span>
            </motion.h1>
            
            <motion.p variants={fadeInUp} className="text-lg text-white/60 leading-relaxed max-w-lg">
              Redefine healthcare with insights! Experience the power of faster diagnostics and precisely tailored treatments. 
              Bridge the gap between cutting-edge clinical trials and holistic wellness.
            </motion.p>
            
            <motion.div variants={fadeInUp} className="flex gap-4 pt-4">
              <Link to="/trials" className="px-6 py-3 rounded-xl bg-accent hover:bg-accent-hover text-white font-medium transition-smooth shadow-[0_0_20px_rgba(29,158,117,0.3)]">
                Explore Trials
              </Link>
              <Link to="/" className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-white font-medium transition-smooth">
                View Dashboard
              </Link>
            </motion.div>
          </div>

          {/* Right: Graphic & Floating Cards */}
          <motion.div variants={fadeInUp} className="relative h-full w-full flex items-center justify-center">
            {/* The generated hero image */}
            <div className="relative w-full max-w-md aspect-square rounded-full flex items-center justify-center animate-pulse-glow">
               <img src="/hero-about.png" alt="Medical AI Brain" className="w-[120%] h-[120%] object-contain drop-shadow-2xl mix-blend-screen" />
            </div>
            
            {/* Floating Glass Card 1 */}
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              className="absolute top-1/4 -right-8 lg:-right-12 glass-card p-4 flex items-center gap-4 border border-white/20"
            >
              <div className="flex -space-x-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 border border-white/20"></div>
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 border border-white/20"></div>
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent to-emerald-500 border border-white/20"></div>
              </div>
              <div>
                <p className="text-sm font-bold text-white">300+</p>
                <p className="text-[10px] text-white/50 uppercase tracking-wide">Expert Clinicians</p>
              </div>
            </motion.div>

            {/* Floating Glass Card 2 */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.8 }}
              className="absolute -bottom-8 left-0 lg:-left-12 glass-card p-4 border border-white/20"
            >
              <p className="text-lg font-bold text-white">22,000+</p>
              <p className="text-xs text-white/50">Patients Supported</p>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Scroll Sections */}
        <div className="space-y-32 pb-32">
          
          {/* Overview Section */}
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center"
          >
            <motion.div variants={fadeInUp} className="order-2 md:order-1 glass-card p-8 h-full flex flex-col justify-center">
              <h2 className="text-3xl font-semibold text-white mb-6">Overview</h2>
              <p className="text-white/70 leading-relaxed mb-4">
                Kenya Cancer Trials Hub is an open-source web platform built to close the information gap
                between cancer clinical trials and the patients, clinicians, and researchers who need them.
              </p>
              <p className="text-white/70 leading-relaxed">
                Cancer is the third leading cause of death in Kenya, yet Africa accounts for less than 2.5%
                of global clinical trial activity. We aggregate every trial registered for Kenya, presenting it through an accessible spatial dashboard.
              </p>
            </motion.div>
            <motion.div variants={fadeInUp} className="order-1 md:order-2 text-center text-8xl opacity-10">
              📊
            </motion.div>
          </motion.div>

          {/* KNH Section */}
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center"
          >
            <motion.div variants={fadeInUp} className="text-center text-8xl opacity-10">
              🏥
            </motion.div>
            <motion.div variants={fadeInUp} className="glass-card p-8 h-full flex flex-col justify-center bg-gradient-to-br from-white/5 to-blue-500/10">
              <h2 className="text-3xl font-semibold text-white mb-6">Kenyatta National Hospital</h2>
              <p className="text-white/70 leading-relaxed">
                The platform is anchored to Kenyatta National Hospital (KNH) — Kenya's largest public
                referral hospital, receiving more than 22,000 cancer patients annually — and covers
                trials nationwide.
              </p>
            </motion.div>
          </motion.div>

          {/* Data Source & Ack */}
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-2 gap-8"
          >
            <motion.div variants={fadeInUp} className="glass-card p-8 bg-gradient-to-br from-white/5 to-purple-500/10">
              <h2 className="text-xl font-semibold text-white mb-4">Data Source</h2>
              <p className="text-sm text-white/70 leading-relaxed mb-4">
                All clinical trial data is sourced from <a href="https://clinicaltrials.gov" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">ClinicalTrials.gov</a>.
                This platform is not affiliated with or endorsed by the U.S. NIH.
              </p>
              <div className="inline-block px-3 py-1 rounded-full bg-white/10 text-xs text-white/60 border border-white/10">
                🔄 Data refreshes automatically every 6 hours
              </div>
            </motion.div>

            <motion.div variants={fadeInUp} className="glass-card p-8 bg-gradient-to-br from-white/5 to-emerald-500/10">
              <h2 className="text-xl font-semibold text-white mb-4">Acknowledgements</h2>
              <ul className="space-y-3 text-sm text-white/70">
                <li className="flex gap-3"><span className="text-accent">▪</span> Kenyatta National Hospital Research and Ethics Committee</li>
                <li className="flex gap-3"><span className="text-accent">▪</span> Aga Khan University Hospital Clinical Research Unit</li>
                <li className="flex gap-3"><span className="text-accent">▪</span> Kenya Medical Research Institute (KEMRI)</li>
              </ul>
            </motion.div>
          </motion.div>

        </div>
      </div>
    </div>
  );
}
