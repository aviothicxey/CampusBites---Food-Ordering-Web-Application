import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signUp } from '../api/services';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function SignupPage() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const passwordStrength = () => {
    const p = form.password;
    if (!p) return 0;
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    return score;
  };
  const strength = passwordStrength();
  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][strength];
  const strengthColor = ['', 'bg-error', 'bg-yellow-400', 'bg-blue-400', 'bg-green-500'][strength];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) { toast.error('Passwords do not match'); return; }
    setLoading(true);
    try {
      const res = await signUp({ name: form.name, email: form.email, password: form.password });
      const { token, user } = res.data;
      localStorage.setItem('token', token);
      setUser(user);
      toast.success('Account created!');
      navigate('/outlets');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = () => {
    const base = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    window.location.href = `${base}/auth/google`;
  };

  return (
    <div className="bg-background text-on-background min-h-screen flex flex-col md:flex-row">
      {/* Left — branding (desktop only) */}
      <aside className="hidden md:flex md:w-1/2 lg:w-3/5 bg-primary relative overflow-hidden flex-col justify-end p-10">
        <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/40 to-transparent z-10" />
        <div className="absolute inset-0">
          <div className="w-full h-full bg-gradient-to-br from-primary via-tertiary to-primary-container opacity-80" />
        </div>
        {/* Decorative circles */}
        <div className="absolute top-20 right-20 w-64 h-64 border border-white/10 rounded-full" />
        <div className="absolute top-32 right-32 w-40 h-40 border border-white/10 rounded-full" />
        <div className="absolute -bottom-10 -left-10 w-80 h-80 bg-white/5 rounded-full" />
        <div className="relative z-20 space-y-4">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
              <span className="material-symbols-outlined text-white text-2xl">lunch_dining</span>
            </div>
            <span className="font-extrabold text-2xl text-white tracking-tight">CampusBites</span>
          </div>
          <h1 className="font-extrabold text-4xl text-white max-w-lg leading-tight">Fueling the next generation of campus leaders.</h1>
          <p className="text-primary-fixed text-base max-w-md">Join thousands of students getting fast food ready for pickup straight on campus.</p>
          <div className="flex items-center gap-6 pt-4">
            {[['5000+','Students'], ['11','Outlets'], ['10min','Avg pickup']].map(([v, l]) => (
              <div key={l}>
                <p className="font-extrabold text-2xl text-white">{v}</p>
                <p className="text-primary-fixed text-xs font-bold uppercase tracking-wider">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* Right — form */}
      <main className="flex-1 flex items-center justify-center p-5 md:p-10 overflow-y-auto">
        <div className="w-full max-w-[480px] space-y-6">
          {/* Mobile branding */}
          <header className="flex flex-col items-center md:items-start space-y-2">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-10 h-10 bg-primary-container rounded-xl flex items-center justify-center shadow-lg">
                <span className="material-symbols-outlined text-on-primary-container font-bold">lunch_dining</span>
              </div>
              <span className="font-extrabold text-xl text-primary tracking-tight">CampusBites</span>
            </div>
            <h2 className="font-bold text-2xl text-on-surface">Create your student account</h2>
            <p className="text-secondary text-sm">Enter your details to start ordering.</p>
          </header>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div className="space-y-1">
              <label className="font-bold text-xs text-on-surface-variant block ml-1 uppercase tracking-wider">Full Name</label>
              <div className="relative group">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary transition-colors">person</span>
                <input type="text" required value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                  className="w-full pl-12 pr-4 py-3.5 bg-surface-container-low border-none rounded-xl focus:ring-2 focus:ring-primary/20 focus:bg-white text-sm font-medium transition-all outline-none"
                  placeholder="Alex Johnson" />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-1">
              <label className="font-bold text-xs text-on-surface-variant block ml-1 uppercase tracking-wider">University Email</label>
              <div className="relative group">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary transition-colors">mail</span>
                <input type="email" required value={form.email} onChange={e => setForm({...form, email: e.target.value})}
                  className="w-full pl-12 pr-4 py-3.5 bg-surface-container-low border-none rounded-xl focus:ring-2 focus:ring-primary/20 focus:bg-white text-sm font-medium transition-all outline-none"
                  placeholder="alex@campus.edu" />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1">
              <label className="font-bold text-xs text-on-surface-variant block ml-1 uppercase tracking-wider">Password</label>
              <div className="relative group">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary transition-colors">lock</span>
                <input type={showPass ? 'text' : 'password'} required value={form.password} onChange={e => setForm({...form, password: e.target.value})}
                  className="w-full pl-12 pr-12 py-3.5 bg-surface-container-low border-none rounded-xl focus:ring-2 focus:ring-primary/20 focus:bg-white text-sm font-medium transition-all outline-none"
                  placeholder="Min. 8 characters" />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-outline">
                  <span className="material-symbols-outlined text-lg">{showPass ? 'visibility_off' : 'visibility'}</span>
                </button>
              </div>
              {form.password && (
                <div className="flex items-center gap-2 mt-2 px-1">
                  <div className="flex gap-1 flex-1">
                    {[1,2,3,4].map(i => (
                      <div key={i} className={`h-1.5 flex-1 rounded-full transition-all ${i <= strength ? strengthColor : 'bg-surface-container-high'}`} />
                    ))}
                  </div>
                  <span className={`text-xs font-bold ${strength >= 3 ? 'text-green-600' : strength >= 2 ? 'text-yellow-600' : 'text-error'}`}>{strengthLabel}</span>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-1">
              <label className="font-bold text-xs text-on-surface-variant block ml-1 uppercase tracking-wider">Confirm Password</label>
              <div className="relative group">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary transition-colors">lock_reset</span>
                <input type="password" required value={form.confirmPassword} onChange={e => setForm({...form, confirmPassword: e.target.value})}
                  className="w-full pl-12 pr-4 py-3.5 bg-surface-container-low border-none rounded-xl focus:ring-2 focus:ring-primary/20 focus:bg-white text-sm font-medium transition-all outline-none"
                  placeholder="Re-enter password" />
              </div>
              {form.confirmPassword && form.password !== form.confirmPassword && (
                <p className="text-error text-xs ml-1">Passwords don't match</p>
              )}
            </div>

            <button type="submit" disabled={loading}
              className="w-full h-14 bg-primary-container text-on-primary-container font-bold rounded-2xl shadow-[0_4px_12px_rgba(255,122,0,0.2)] hover:shadow-[0_8px_20px_rgba(255,122,0,0.3)] hover:-translate-y-0.5 active:scale-95 transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-60">
              {loading ? <div className="w-5 h-5 border-2 border-on-primary-container border-t-transparent rounded-full animate-spin" /> : <>Create Account <span className="material-symbols-outlined">arrow_forward</span></>}
            </button>
          </form>

          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-outline-variant/30" />
            <span className="text-secondary font-bold text-xs uppercase tracking-wider">or</span>
            <div className="h-px flex-1 bg-outline-variant/30" />
          </div>

          <button onClick={handleGoogle} className="w-full h-14 border-[1.5px] border-outline-variant/50 rounded-2xl flex items-center justify-center gap-3 hover:bg-surface-container-low transition-colors group active:scale-95">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            <span className="font-medium text-on-surface-variant group-hover:text-on-surface text-sm">Continue with Google</span>
          </button>

          <p className="text-center text-secondary text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-primary font-bold hover:underline">Login</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
