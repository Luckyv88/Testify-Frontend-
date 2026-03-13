import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { testsAPI } from '../services/api';
import { useTestStore } from '../store/testStore';
import { SUBJECTS, DIFFICULTIES, QUESTION_COUNTS, MODES } from '../utils/constants';
import Button from '../components/common/Button';
import { clsx } from 'clsx';

const TestConfig = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setSession } = useTestStore();

  const [config, setConfig] = useState({
    subject: location.state?.subject || '',
    difficulty: 'easy',
    count: 10,
    mode: 'practice',
  });
  const [loading, setLoading] = useState(false);

  const handleStart = async () => {
    if (!config.subject) { toast.error('Please select a subject'); return; }
    setLoading(true);
    try {
      const res = await testsAPI.start({ subject: config.subject, difficulty: config.difficulty, count: config.count, mode: config.mode });
      const data = res.data.data;
      setSession(data);
      navigate(`/test/${data.sessionId}`);
    } catch (_) {}
    setLoading(false);
  };

  const Select = ({ label, options, value, onChange, renderOption }) => (
    <div>
      <p className="text-sm font-medium text-slate-300 mb-3">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const id = typeof opt === 'object' ? opt.id : opt;
          const isSelected = value === id;
          return (
            <button
              key={id}
              onClick={() => onChange(id)}
              className={clsx(
                'px-4 py-2.5 rounded-xl border text-sm font-medium transition-all',
                isSelected ? 'bg-brand-500 border-brand-400 text-white' : 'bg-surface-3 border-slate-700 text-slate-300 hover:border-brand-500/50'
              )}
            >
              {renderOption ? renderOption(opt) : opt}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 animate-page-enter">
      <h1 className="font-heading font-bold text-2xl text-white mb-2">Configure Your Test</h1>
      <p className="text-slate-400 text-sm mb-8">Choose your subject, difficulty, and preferences</p>

      <div className="bg-surface-2 border border-slate-700/50 rounded-2xl p-6 space-y-8">
        {/* Subject */}
        <div>
          <p className="text-sm font-medium text-slate-300 mb-3">Subject</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {SUBJECTS.map((s) => (
              <button
                key={s.id}
                onClick={() => setConfig({ ...config, subject: s.id })}
                className={clsx(
                  'flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all',
                  config.subject === s.id
                    ? 'bg-brand-500/20 border-brand-400 text-brand-200'
                    : 'bg-surface-3 border-slate-700 text-slate-300 hover:border-brand-500/40'
                )}
              >
                <span>{s.icon}</span> {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Difficulty */}
        <Select
          label="Difficulty"
          options={DIFFICULTIES}
          value={config.difficulty}
          onChange={(v) => setConfig({ ...config, difficulty: v })}
          renderOption={(d) => `${d.label} — ${d.multiplier}`}
        />

        {/* Count */}
        <Select
          label="Number of Questions"
          options={QUESTION_COUNTS}
          value={config.count}
          onChange={(v) => setConfig({ ...config, count: v })}
          renderOption={(c) => `${c} questions`}
        />

        {/* Mode */}
        <div>
          <p className="text-sm font-medium text-slate-300 mb-3">Mode</p>
          <div className="grid grid-cols-2 gap-3">
            {MODES.map((m) => (
              <button
                key={m.id}
                onClick={() => setConfig({ ...config, mode: m.id })}
                className={clsx(
                  'p-4 rounded-xl border text-left transition-all',
                  config.mode === m.id ? 'bg-brand-500/20 border-brand-400' : 'bg-surface-3 border-slate-700 hover:border-brand-500/40'
                )}
              >
                <p className="text-xl mb-1">{m.icon}</p>
                <p className="font-medium text-white text-sm">{m.label}</p>
                <p className="text-xs text-slate-400 mt-0.5">{m.desc}</p>
              </button>
            ))}
          </div>
        </div>

        <Button className="w-full" size="lg" onClick={handleStart} loading={loading} disabled={!config.subject}>
          Start Test
        </Button>
      </div>
    </div>
  );
};

export default TestConfig;
