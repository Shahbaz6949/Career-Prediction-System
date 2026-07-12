import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Brain, CheckCircle2, Circle, AlertCircle, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const OrbCanvas = () => {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    window.addEventListener('resize', resize);
    let t = 0;
    const orbs = [
      { x: 0.2, y: 0.3, r: 300, hue: 260, speed: 0.0008 },
      { x: 0.8, y: 0.7, r: 250, hue: 220, speed: 0.0012 },
      { x: 0.6, y: 0.2, r: 200, hue: 160, speed: 0.001 },
      { x: 0.1, y: 0.8, r: 180, hue: 300, speed: 0.0015 },
    ];
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      orbs.forEach((orb, i) => {
        const x = (Math.sin(t * orb.speed * 1000 + i) * 0.15 + orb.x) * canvas.width;
        const y = (Math.cos(t * orb.speed * 1000 + i * 1.5) * 0.15 + orb.y) * canvas.height;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, orb.r);
        grad.addColorStop(0, `hsla(${orb.hue}, 80%, 60%, 0.12)`);
        grad.addColorStop(1, `hsla(${orb.hue}, 80%, 60%, 0)`);
        ctx.beginPath();
        ctx.arc(x, y, orb.r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      });
      t++;
      animRef.current = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animRef.current); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={canvasRef} className="fixed inset-0 z-0" />;
};

const PasswordStrength = ({ password }) => {
  const checks = [
    { label: 'At least 6 characters', pass: password.length >= 6 },
    { label: 'Contains number', pass: /\d/.test(password) },
    { label: 'Contains letter', pass: /[a-zA-Z]/.test(password) },
  ];
  const score = checks.filter(c => c.pass).length;
  const colors = ['bg-danger', 'bg-warning', 'bg-success'];
  const labels = ['Weak', 'Fair', 'Strong'];
  if (!password) return null;
  return (
    <div className="mt-2 space-y-2">
      <div className="flex gap-1">
        {[0, 1, 2].map(i => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i < score ? colors[score - 1] : 'bg-border'}`} />
        ))}
      </div>
      {score > 0 && <p className={`text-xs ${score === 3 ? 'text-success' : score === 2 ? 'text-warning' : 'text-danger'}`}>{labels[score - 1]}</p>}
      <div className="space-y-1">
        {checks.map((c, i) => (
          <div key={i} className="flex items-center gap-2">
            {c.pass ? <CheckCircle2 className="w-3 h-3 text-success" /> : <Circle className="w-3 h-3 text-text-faint" />}
            <span className={`text-xs ${c.pass ? 'text-text-muted' : 'text-text-faint'}`}>{c.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ✅ NEW: Re-Register modal — reset account with same email (fresh start)
const ReRegisterModal = ({ email, onClose, onSuccess }) => {
  const [form, setForm] = useState({ name: '', email: email || '', password: '', currentPassword: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleReRegister = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password || !form.currentPassword) {
      return toast.error('All fields are required');
    }
    if (form.password.length < 6) return toast.error('New password must be at least 6 characters');
    setLoading(true);
    try {
      const res = await api.post('/auth/re-register', form);
      toast.success('Account reset! Fresh start 🎉');
      onSuccess(res.data.token, res.data.user);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Re-registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-strong rounded-2xl p-8 border border-white/10 w-full max-w-md"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-warning/20 border border-warning/40 flex items-center justify-center">
            <RefreshCw className="w-5 h-5 text-warning" />
          </div>
          <div>
            <h3 className="font-display font-bold text-lg text-white">Reset Account</h3>
            <p className="text-text-faint text-xs">Delete all data & start fresh with same email</p>
          </div>
        </div>

        <div className="bg-warning/10 border border-warning/30 rounded-xl p-3 mb-5 flex gap-2">
          <AlertCircle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
          <p className="text-warning text-xs">This will permanently delete all your assessments, results, and career data.</p>
        </div>

        <form onSubmit={handleReRegister} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-text-muted mb-1.5 uppercase tracking-wider">Full Name</label>
            <input type="text" value={form.name} onChange={set('name')} placeholder="Your new name" className="input-field" />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-muted mb-1.5 uppercase tracking-wider">Email Address</label>
            <input type="email" value={form.email} onChange={set('email')} placeholder="your@email.com" className="input-field" />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-muted mb-1.5 uppercase tracking-wider">Current Password (to verify)</label>
            <input type="password" value={form.currentPassword} onChange={set('currentPassword')} placeholder="Your existing password" className="input-field" />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-muted mb-1.5 uppercase tracking-wider">New Password</label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                value={form.password}
                onChange={set('password')}
                placeholder="New password (min 6 chars)"
                className="input-field pr-12"
              />
              <button type="button" onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-3.5 text-text-muted hover:text-text-base transition-colors">
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <PasswordStrength password={form.password} />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-border text-sm text-text-muted hover:text-white hover:border-primary/40 transition-all">
              Cancel
            </button>
            <motion.button type="submit" disabled={loading} whileTap={{ scale: 0.98 }}
              className="flex-1 py-3 rounded-xl bg-warning/20 border border-warning/40 text-warning text-sm font-medium hover:bg-warning/30 transition-all disabled:opacity-50">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-warning/30 border-t-warning rounded-full animate-spin" />
                  Resetting...
                </span>
              ) : 'Reset & Re-signup'}
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  // ✅ NEW state: track if email-exists error occurred + show re-register modal
  const [emailExists, setEmailExists] = useState(false);
  const [showReRegister, setShowReRegister] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const set = (k) => (e) => {
    setForm(f => ({ ...f, [k]: e.target.value }));
    // Clear emailExists warning when user changes email
    if (k === 'email') setEmailExists(false);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) return toast.error('All fields required');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    setEmailExists(false);
    try {
      const res = await api.post('/auth/register', form);
      login(res.data.token, res.data.user);
      toast.success('Account created! Welcome to CareerPath AI 🎉');
      navigate('/assessment');
    } catch (err) {
      // ✅ FIX: Detect "email already exists" and show re-register option
      if (err.response?.data?.code === 'EMAIL_EXISTS' || err.response?.status === 409) {
        setEmailExists(true);
        toast.error('This email is already registered.');
      } else if (!err.response) {
        // Network error — backend not running
        toast.error('Cannot connect to server. Make sure the backend is running on port 5000.');
      } else {
        toast.error(err.response?.data?.message || 'Registration failed. Try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Called after successful re-registration
  const handleReRegisterSuccess = (token, user) => {
    setShowReRegister(false);
    login(token, user);
    navigate('/assessment');
  };

  return (
    <div className="min-h-screen bg-space flex overflow-hidden">
      <OrbCanvas />

      {/* Re-Register Modal */}
      <AnimatePresence>
        {showReRegister && (
          <ReRegisterModal
            email={form.email}
            onClose={() => setShowReRegister(false)}
            onSuccess={handleReRegisterSuccess}
          />
        )}
      </AnimatePresence>

      <div className="flex-1 flex items-center justify-center relative z-10 p-6">
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="w-full max-w-md"
        >
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-center gap-3 mb-8"
          >
            <div className="w-12 h-12 rounded-2xl bg-primary/20 border border-primary/40 flex items-center justify-center glow-purple">
              <Brain className="w-6 h-6 text-primary-light" />
            </div>
            <div>
              <h1 className="font-display font-bold text-xl text-white leading-none">CareerPath <span className="text-primary">AI</span></h1>
              <p className="text-text-muted text-xs mt-0.5">Career Intelligence Platform</p>
            </div>
          </motion.div>

          <div className="glass-strong rounded-2xl p-8 border border-white/10">
            <div className="mb-7">
              <h2 className="font-display font-bold text-2xl text-white mb-2">Start your journey</h2>
              <p className="text-text-muted text-sm">Create a free account to discover your ideal career</p>
            </div>

            <form onSubmit={handleRegister} className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-text-muted mb-2 uppercase tracking-wider">Full Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={set('name')}
                  placeholder="Your Full Name"
                  className="input-field"
                  autoComplete="name"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-muted mb-2 uppercase tracking-wider">Email Address</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={set('email')}
                  placeholder="you@gmail.com"
                  className={`input-field ${emailExists ? 'border-danger/50 focus:border-danger/80' : ''}`}
                  autoComplete="email"
                />

                {/* ✅ NEW: "Email exists" warning with options */}
                <AnimatePresence>
                  {emailExists && (
                    <motion.div
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="mt-2 p-3 rounded-xl bg-danger/10 border border-danger/30"
                    >
                      <div className="flex items-start gap-2 mb-2">
                        <AlertCircle className="w-4 h-4 text-danger shrink-0 mt-0.5" />
                        <p className="text-danger text-xs font-medium">This email is already registered.</p>
                      </div>
                      <p className="text-text-faint text-xs mb-3 pl-6">
                        Choose an option below:
                      </p>
                      <div className="flex gap-2 pl-6">
                        <Link
                          to="/login"
                          className="flex-1 py-2 rounded-lg bg-primary/20 border border-primary/40 text-primary text-xs text-center font-medium hover:bg-primary/30 transition-all"
                        >
                          Login Instead
                        </Link>
                        <button
                          type="button"
                          onClick={() => setShowReRegister(true)}
                          className="flex-1 py-2 rounded-lg bg-warning/10 border border-warning/30 text-warning text-xs font-medium hover:bg-warning/20 transition-all"
                        >
                          Reset & Re-signup
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <div>
                <label className="block text-xs font-medium text-text-muted mb-2 uppercase tracking-wider">Password</label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={form.password}
                    onChange={set('password')}
                    placeholder="Create a strong password"
                    className="input-field pr-12"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-3.5 text-text-muted hover:text-text-base transition-colors"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <PasswordStrength password={form.password} />
              </div>

              <motion.button
                type="submit"
                disabled={loading}
                whileTap={{ scale: 0.98 }}
                className="btn-primary w-full"
              >
                <AnimatePresence mode="wait">
                  {loading ? (
                    <motion.div key="l" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Creating account...</span>
                    </motion.div>
                  ) : (
                    <motion.span key="t" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>Create Free Account →</motion.span>
                  )}
                </AnimatePresence>
              </motion.button>

              <p className="text-center text-xs text-text-faint">
                By registering, you agree to use this platform responsibly.
              </p>
            </form>

            <div className="flex items-center gap-4 my-5">
              <div className="flex-1 h-px bg-border" />
              <span className="text-text-faint text-xs">Already have an account?</span>
              <div className="flex-1 h-px bg-border" />
            </div>

            <Link to="/login" className="block w-full py-3 rounded-xl border border-border text-center text-sm text-text-muted hover:text-white hover:border-primary/40 transition-all duration-200">
              Sign In Instead
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
