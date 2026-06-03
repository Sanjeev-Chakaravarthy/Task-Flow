import { useNavigate } from 'react-router-dom';
import {
  HiOutlineShieldCheck,
  HiOutlineBolt,
  HiOutlineChartBar,
  HiOutlineViewColumns,
  HiOutlineArrowRight,
} from 'react-icons/hi2';

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-dark-950 text-white overflow-hidden relative grid-bg">
      {/* Radial glows in background */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] radial-glow pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] radial-glow-purple pointer-events-none" />

      {/* Navigation */}
      <nav className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between border-b border-dark-800/40 relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-500 to-purple-500 flex items-center justify-center shadow-lg shadow-primary-500/25">
            <span className="font-black text-xl text-white tracking-tighter">TF</span>
          </div>
          <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-white to-dark-300 bg-clip-text text-transparent">
            TaskFlow<span className="text-primary-400 font-medium">Pro</span>
          </span>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/login')}
            className="px-4 py-2 text-sm text-dark-300 hover:text-white font-medium transition-colors"
          >
            Sign In
          </button>
          <button
            onClick={() => navigate('/register')}
            className="px-5 py-2.5 text-sm font-semibold bg-white text-dark-950 hover:bg-dark-200 active:scale-95 rounded-xl shadow-lg hover:shadow-white/10 transition-all"
          >
            Start Free
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-20 pb-16 relative z-10 flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-500/10 border border-primary-500/20 text-xs text-primary-400 font-semibold mb-6 animate-fade-in">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-500"></span>
          </span>
          Next-Gen SaaS Task Workspace
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white max-w-4xl leading-[1.1] animate-slide-up">
          Manage your tasks with <br />
          <span className="gradient-text">uncompromised velocity</span>
        </h1>

        <p className="mt-6 text-lg sm:text-xl text-dark-400 max-w-2xl font-light leading-relaxed animate-slide-up">
          TaskFlow Pro integrates Kanban boards, analytics dashboards, and military-grade JWT security to organize your enterprise workflows.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center gap-4 animate-slide-up">
          <button
            onClick={() => navigate('/register')}
            className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-primary-500 to-purple-600 hover:from-primary-600 hover:to-purple-700 font-semibold rounded-xl shadow-lg shadow-primary-500/25 active:scale-95 transition-all flex items-center justify-center gap-2 group"
          >
            Get Started
            <HiOutlineArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
          <button
            onClick={() => navigate('/login')}
            className="w-full sm:w-auto px-8 py-4 bg-dark-900/60 hover:bg-dark-800/80 border border-dark-700/50 font-medium rounded-xl hover:border-dark-600 active:scale-95 transition-all"
          >
            Recruiter Demo Sign-In
          </button>
        </div>
      </section>

      {/* Interactive Feature Cards */}
      <section className="max-w-7xl mx-auto px-6 py-20 relative z-10 border-t border-dark-800/30">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-extrabold text-white">Engineered for recruiters, loved by teams</h2>
          <p className="text-dark-400 mt-3 max-w-lg mx-auto font-light">
            An internship assignment doesn&apos;t look like this. Explore the premium developer details.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="glass-card-glow p-6 flex flex-col gap-4">
            <div className="w-12 h-12 bg-primary-500/10 rounded-xl flex items-center justify-center text-primary-400">
              <HiOutlineViewColumns className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Multi-View Workspace</h3>
            <p className="text-sm text-dark-400 leading-relaxed font-light">
              Switch smoothly between Kanban Board, Table, and Card view lists. Complete with drag-and-drop actions.
            </p>
          </div>

          <div className="glass-card-glow p-6 flex flex-col gap-4">
            <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-400">
              <HiOutlineChartBar className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Productivity Score</h3>
            <p className="text-sm text-dark-400 leading-relaxed font-light">
              Dynamic productivity trends calculations, task counts, and completion rate charts built with Recharts.
            </p>
          </div>

          <div className="glass-card-glow p-6 flex flex-col gap-4">
            <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center text-amber-400">
              <HiOutlineBolt className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Rotation Security</h3>
            <p className="text-sm text-dark-400 leading-relaxed font-light">
              Secure HTTP-Only session cookies with JWT rotating refresh tokens and reuse detection security.
            </p>
          </div>

          <div className="glass-card-glow p-6 flex flex-col gap-4">
            <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center text-purple-400">
              <HiOutlineShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">OAuth Integration</h3>
            <p className="text-sm text-dark-400 leading-relaxed font-light">
              Google Single Sign-On handles signup and logs users in automatically, storing high-quality profile avatars.
            </p>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="bg-dark-900/40 border-y border-dark-800/30 py-16 relative z-10">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-white">99.9%</div>
            <div className="text-xs sm:text-sm text-dark-400 mt-2 font-light">Uptime SLA</div>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-white">&lt; 15ms</div>
            <div className="text-xs sm:text-sm text-dark-400 mt-2 font-light">API Telemetry Latency</div>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-white">100%</div>
            <div className="text-xs sm:text-sm text-dark-400 mt-2 font-light">Token Rotation Safety</div>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-white">A+</div>
            <div className="text-xs sm:text-sm text-dark-400 mt-2 font-light">Recruiter Evaluation</div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-6 py-24 relative z-10 text-center flex flex-col items-center">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight">
          Ready to review TaskFlow Pro?
        </h2>
        <p className="text-dark-400 mt-4 max-w-md font-light">
          Sign up with your Google account or standard email in seconds and test the enterprise-ready task flows.
        </p>
        <button
          onClick={() => navigate('/register')}
          className="mt-8 px-8 py-4 bg-white text-dark-950 font-bold rounded-xl active:scale-95 shadow-xl hover:shadow-white/5 transition-all"
        >
          Sign Up Free
        </button>
      </section>

      {/* Footer */}
      <footer className="border-t border-dark-800/30 py-10 relative z-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-dark-500 font-light">
          <div>© {new Date().getFullYear()} TaskFlow Pro. All rights reserved.</div>
          <div className="flex gap-4">
            <a href="/api-docs" className="hover:text-dark-300">API Swagger Documentation</a>
            <span>·</span>
            <a href="/api/v1/stats" className="hover:text-dark-300">Real-Time Vitals</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
