import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Input from '../components/common/Input';
import Button from '../components/common/Button';

const Register = () => {
  const { signUp } = useAuth();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name: '', email: '', password: '', college: '', targetRole: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validateStep1 = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email) errs.email = 'Email is required';
    if (!form.password || form.password.length < 8) errs.password = 'Minimum 8 characters';
    return errs;
  };

  const handleNext = (e) => {
    e.preventDefault();
    const errs = validateStep1();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signUp(form);
    } catch (_) {}
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-surface-1 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <span className="font-heading font-bold text-2xl text-white">Testy<span className="text-brand-400">Checker</span></span>
          <h2 className="text-xl font-heading font-semibold text-white mt-4 mb-1">Create your account</h2>
          <div className="flex items-center justify-center gap-2 mt-3">
            {[1, 2].map((s) => (
              <div key={s} className={`h-1.5 rounded-full transition-all ${step >= s ? 'w-8 bg-brand-500' : 'w-4 bg-slate-700'}`} />
            ))}
          </div>
        </div>

        <div className="bg-surface-2 border border-slate-700/50 rounded-2xl p-8">
          {step === 1 ? (
            <form onSubmit={handleNext} className="space-y-4" noValidate>
              <Input label="Full Name" placeholder="John Doe" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} autoComplete="name" />
              <Input label="Email" type="email" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} autoComplete="email" />
              <Input label="Password" type="password" placeholder="Min 8 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} error={errors.password} autoComplete="new-password" />
              <Button type="submit" className="w-full mt-2">Continue</Button>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <p className="text-slate-400 text-sm mb-2">Optional — helps personalize your experience</p>
              <Input label="College / University" placeholder="IIT Bombay (optional)" value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} />
              <Input label="Target Role" placeholder="Full Stack Developer (optional)" value={form.targetRole} onChange={(e) => setForm({ ...form, targetRole: e.target.value })} />
              <div className="flex gap-3 mt-2">
                <Button type="button" variant="secondary" className="flex-1" onClick={() => setStep(1)}>Back</Button>
                <Button type="submit" className="flex-1" loading={loading}>Create Account</Button>
              </div>
            </form>
          )}

          <p className="text-center text-sm text-slate-400 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-400 hover:text-brand-300 font-medium transition-colors">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
