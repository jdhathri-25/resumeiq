import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const features = [
  { icon: '🤖', title: 'AI-Powered Analysis', desc: 'GPT-4o-mini analyzes your resume and returns 20+ detailed data points including ATS score, skill gaps, and readiness level.' },
  { icon: '📊', title: 'Interactive Charts', desc: 'Radar charts, gauge dials, and breakdown bars visualize your strengths and weaknesses across 6 resume dimensions.' },
  { icon: '🎯', title: 'ATS Optimization', desc: 'Know exactly how applicant tracking systems see your resume. Get specific keyword and formatting recommendations.' },
  { icon: '💼', title: 'Career Matching', desc: 'AI matches your skills to 5 career paths and shows salary ranges in both India and the US with growth outlook.' },
  { icon: '🔍', title: 'Live Job Search', desc: 'Real job listings from Adzuna API filtered to your skills and target role, updated continuously.' },
  { icon: '📄', title: 'Shareable Reports', desc: 'Export your analysis as a PDF or share a public link — no sign-in required for recipients.' },
];

const FeatureCard = ({ feature, index }) => (
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay: index * 0.08 }}
    className="card hover:border-indigo-600/40 transition-all duration-200"
  >
    <div className="text-3xl mb-3">{feature.icon}</div>
    <h3 className="font-bold text-slate-100 text-lg mb-2">{feature.title}</h3>
    <p className="text-slate-400 text-sm leading-relaxed">{feature.desc}</p>
  </motion.div>
);

export default function Landing() {
  return (
    <div className="min-h-screen bg-slate-900">
      {/* Hero */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/20 via-transparent to-emerald-900/10 pointer-events-none" />
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-indigo-600/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto px-4 pt-24 pb-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className="inline-flex items-center gap-2 bg-indigo-600/10 border border-indigo-600/30 text-indigo-400 text-sm font-medium px-4 py-2 rounded-full mb-8">
              <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
              AI-Powered Resume Intelligence
            </div>

            <h1 className="text-5xl sm:text-6xl font-extrabold text-white leading-tight mb-6">
              Your resume,{' '}
              <span className="bg-gradient-to-r from-indigo-400 to-emerald-400 bg-clip-text text-transparent">
                supercharged
              </span>
              <br className="hidden sm:block" /> by AI
            </h1>

            <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
              ResumeIQ scores your resume, identifies skill gaps, recommends careers, and surfaces live job listings — all in under 30 seconds.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/signup" className="btn-primary text-base py-3 px-8">
                Analyze My Resume Free →
              </Link>
              <Link to="/login" className="btn-secondary text-base py-3 px-8">
                Sign In
              </Link>
            </div>

            <p className="text-sm text-slate-500 mt-5">No credit card needed · Works with PDF and DOCX</p>
          </motion.div>

          {/* Demo scores */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.7 }}
            className="mt-16 grid grid-cols-3 gap-4 max-w-sm mx-auto"
          >
            {[
              { label: 'Overall', score: 78, color: 'text-indigo-400' },
              { label: 'ATS Score', score: 72, color: 'text-amber-400' },
              { label: 'Readiness', score: 80, color: 'text-emerald-400' },
            ].map((s) => (
              <div key={s.label} className="card text-center py-4 px-3">
                <div className={`text-3xl font-extrabold ${s.color}`}>{s.score}</div>
                <div className="text-xs text-slate-500 mt-1">{s.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Features */}
      <div className="max-w-6xl mx-auto px-4 py-20">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl font-bold text-white mb-4">Everything you need to land the job</h2>
          <p className="text-slate-400">From resume analysis to live job listings — one platform, zero guesswork.</p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <FeatureCard key={f.title} feature={f} index={i} />
          ))}
        </div>
      </div>

      {/* CTA */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="max-w-3xl mx-auto px-4 py-16 text-center"
      >
        <div className="card bg-gradient-to-br from-indigo-900/40 to-slate-800 border-indigo-700/40">
          <h2 className="text-2xl font-bold text-white mb-3">Ready to optimize your resume?</h2>
          <p className="text-slate-400 mb-6">Join thousands of job seekers who've improved their resumes with ResumeIQ.</p>
          <Link to="/signup" className="btn-primary text-base py-3 px-8 inline-block">
            Get Started Free →
          </Link>
        </div>
      </motion.div>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8 text-center text-slate-500 text-sm">
        © {new Date().getFullYear()} ResumeIQ. Built with ❤️ and AI.
      </footer>
    </div>
  );
}
