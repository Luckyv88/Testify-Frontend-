import { useNavigate } from 'react-router-dom';
import { Zap, BarChart2, Brain, Award } from 'lucide-react';
import Button from '../components/common/Button';
import { SUBJECTS } from '../utils/constants';

const features = [
  { icon: <Brain size={22} />, title: '14 Subjects', desc: 'Languages, databases, OS, networks and more' },
  { icon: <BarChart2 size={22} />, title: 'Deep Analytics', desc: 'Track performance with charts and heatmaps' },
  { icon: <Zap size={22} />, title: 'Spaced Repetition', desc: 'Smart reviews to fix your weak areas' },
  { icon: <Award size={22} />, title: 'Certificates', desc: 'Earn shareable certificates on hard difficulty' },
];

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-surface-1 font-body">
      {/* Nav */}
      <nav className="border-b border-slate-800 px-6 py-4 flex items-center justify-between max-w-6xl mx-auto">
        <span className="font-heading font-bold text-xl text-white">Testy<span className="text-brand-400">Checker</span></span>
        <div className="flex gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>Login</Button>
          <Button size="sm" onClick={() => navigate('/register')}>Get Started</Button>
        </div>
      </nav>

      {/* Hero */}
      <main className="max-w-4xl mx-auto px-6 py-24 text-center">
        <div className="inline-flex items-center gap-2 bg-brand-500/10 border border-brand-500/30 rounded-full px-4 py-1.5 text-sm text-brand-300 mb-8">
          <span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse" />
          MCQ Assessment Platform for CS Students
        </div>

        <h1 className="font-heading font-extrabold text-5xl sm:text-6xl text-white leading-tight mb-6">
          Know What You Know.<br />
          <span className="text-brand-400">Master What You Don't.</span>
        </h1>

        <p className="text-slate-400 text-lg max-w-2xl mx-auto mb-10">
          Take randomized tests across 14 CS subjects, get instant feedback with explanations, and track your improvement with smart analytics.
        </p>

        <div className="flex flex-wrap gap-4 justify-center mb-20">
          <Button size="lg" onClick={() => navigate('/register')}>Start Testing Free</Button>
          <Button size="lg" variant="secondary" onClick={() => navigate('/login')}>Login</Button>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-16">
          {features.map((f) => (
            <div key={f.title} className="bg-surface-2 border border-slate-700/50 rounded-2xl p-6 text-left hover:border-brand-500/40 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-brand-500/20 text-brand-400 flex items-center justify-center mb-3">{f.icon}</div>
              <h3 className="font-heading font-semibold text-white mb-1">{f.title}</h3>
              <p className="text-sm text-slate-400">{f.desc}</p>
            </div>
          ))}
        </div>

        {/* Subject grid */}
        <div>
          <p className="text-slate-500 text-sm mb-4 uppercase tracking-widest">Available Subjects</p>
          <div className="flex flex-wrap gap-2 justify-center">
            {SUBJECTS.map((s) => (
              <span key={s.id} className={`px-3 py-1.5 rounded-full text-sm font-medium ${s.color} border border-current/20`}>
                {s.icon} {s.label}
              </span>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Landing;
