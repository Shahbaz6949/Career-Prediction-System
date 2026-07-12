import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Calendar, Edit3, Save, X, Bookmark, TrendingUp, Sparkles, Award, Palette, Trash2 } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';

const AVATAR_COLORS = ['#7C3AED','#3B82F6','#10B981','#F59E0B','#EF4444','#EC4899','#06B6D4','#8B5CF6','#F97316','#14B8A6'];

const fadeUp = (delay = 0) => ({ initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { delay, duration: 0.4 } });

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', bio: '', avatar_color: '' });
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState(null);
  const [savedCareers, setSavedCareers] = useState([]);
  const [history, setHistory] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (user) setForm({ name: user.name || '', bio: user.bio || '', avatar_color: user.avatar_color || '#7C3AED' });
  }, [user]);

  useEffect(() => {
    api.get('/profile/dashboard-stats').then(r => setStats(r.data.stats)).catch(() => {});
    api.get('/prediction/saved-careers/list').then(r => setSavedCareers(r.data.savedCareers || [])).catch(() => {});
    api.get('/prediction/history').then(r => setHistory(r.data.predictions || [])).catch(() => {});
  }, []);

  const handleSave = async () => {
    if (!form.name.trim()) return toast.error('Name cannot be empty');
    setSaving(true);
    try {
      const res = await api.put('/auth/update-profile', form);
      updateUser(res.data.user);
      setEditing(false);
      toast.success('Profile updated!');
    } catch { toast.error('Could not save profile'); }
    finally { setSaving(false); }
  };

  const handleUnsave = async (careerName) => {
    try {
      await api.post('/prediction/save-career', { career_name: careerName });
      setSavedCareers(p => p.filter(c => c.career_name !== careerName));
      toast.success('Removed from saved careers');
    } catch { toast.error('Could not remove'); }
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
  const color = form.avatar_color || user?.avatar_color || '#7C3AED';

  const TABS = [
    { id: 'overview', label: 'Overview' },
    { id: 'saved', label: `Saved Careers (${savedCareers.length})` },
    { id: 'history', label: `History (${history.length})` },
  ];

  return (
    <div className="flex min-h-screen bg-space">
      <Sidebar />
      <main className="flex-1 ml-64 p-8 overflow-y-auto">
        <div className="max-w-3xl mx-auto">

          {/* Profile Header Card */}
          <motion.div {...fadeUp(0)} className="card mb-6 relative overflow-hidden">
            <div className="absolute inset-0 pointer-events-none" style={{ background: `radial-gradient(ellipse at top right, ${color}12, transparent 60%)` }} />
            <div className="relative flex items-start gap-6">
              {/* Avatar */}
              <div className="relative">
                <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-bold text-white font-display shadow-lg"
                  style={{ background: color, boxShadow: `0 0 30px ${color}50` }}>
                  {initials}
                </div>
                {editing && (
                  <div className="absolute -bottom-2 -right-2 w-6 h-6 rounded-full bg-primary flex items-center justify-center cursor-pointer">
                    <Palette className="w-3 h-3 text-white" />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                {editing ? (
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs text-text-muted mb-1 block uppercase tracking-wider">Full Name</label>
                      <input className="input-field text-lg font-bold" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                    </div>
                    <div>
                      <label className="text-xs text-text-muted mb-1 block uppercase tracking-wider">Bio</label>
                      <textarea rows={2} className="input-field resize-none" placeholder="Tell us about yourself..." value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} />
                    </div>
                    <div>
                      <label className="text-xs text-text-muted mb-2 block uppercase tracking-wider flex items-center gap-1.5"><Palette className="w-3 h-3" /> Avatar Color</label>
                      <div className="flex gap-2 flex-wrap">
                        {AVATAR_COLORS.map(c => (
                          <button key={c} type="button" onClick={() => setForm(f => ({ ...f, avatar_color: c }))}
                            className={`w-8 h-8 rounded-lg transition-all duration-150 ${form.avatar_color === c ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-card' : 'hover:scale-105'}`}
                            style={{ background: c }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div>
                    <h1 className="font-display font-bold text-2xl text-white">{user?.name}</h1>
                    <p className="text-text-muted text-sm mt-1">{user?.bio || 'No bio yet — click Edit to add one!'}</p>
                    <div className="flex flex-wrap gap-4 mt-3">
                      <div className="flex items-center gap-1.5 text-xs text-text-muted">
                        <Mail className="w-3.5 h-3.5" /> {user?.email}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-text-muted">
                        <Calendar className="w-3.5 h-3.5" />
                        Joined {user?.created_at ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '—'}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Edit / Save buttons */}
              <div className="flex gap-2 shrink-0">
                {editing ? (
                  <>
                    <button onClick={() => { setEditing(false); setForm({ name: user?.name || '', bio: user?.bio || '', avatar_color: user?.avatar_color || '#7C3AED' }); }}
                      className="p-2.5 rounded-xl border border-border text-text-muted hover:text-white transition-all">
                      <X className="w-4 h-4" />
                    </button>
                    <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2 text-sm px-4 py-2">
                      {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
                      Save
                    </button>
                  </>
                ) : (
                  <button onClick={() => setEditing(true)} className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border text-text-muted hover:text-white hover:border-primary/40 text-sm transition-all">
                    <Edit3 className="w-4 h-4" /> Edit
                  </button>
                )}
              </div>
            </div>

            {/* Role badge */}
            <div className="mt-4 flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-mono font-medium bg-primary/10 text-primary-light border border-primary/20 capitalize">
                {user?.role || 'student'}
              </span>
            </div>
          </motion.div>

          {/* Stats row */}
          <motion.div {...fadeUp(0.1)} className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {[
              { icon: Sparkles, label: 'AI Analyses', value: stats?.totalPredictions || 0, color: '#7C3AED' },
              { icon: Bookmark, label: 'Saved Careers', value: savedCareers.length, color: '#10B981' },
              { icon: TrendingUp, label: 'Top Match', value: stats?.topMatchScore ? `${stats.topMatchScore}%` : 'N/A', color: '#3B82F6' },
              { icon: Award, label: 'AI Confidence', value: stats?.confidenceScore ? `${stats.confidenceScore}%` : 'N/A', color: '#F59E0B' },
            ].map(({ icon: Icon, label, value, color: c }) => (
              <div key={label} className="card flex flex-col gap-2 hover:border-primary/20 transition-all">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${c}18` }}>
                  <Icon className="w-4 h-4" style={{ color: c }} />
                </div>
                <p className="font-display font-bold text-2xl text-white">{value}</p>
                <p className="text-text-muted text-xs">{label}</p>
              </div>
            ))}
          </motion.div>

          {/* Tabs */}
          <div className="flex gap-1 p-1 rounded-xl bg-void border border-border mb-6">
            {TABS.map(({ id, label }) => (
              <button key={id} onClick={() => setActiveTab(id)}
                className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${activeTab === id ? 'bg-primary text-white' : 'text-text-muted hover:text-white'}`}>
                {label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === 'overview' && (
            <motion.div {...fadeUp(0.2)} className="space-y-4">
              {/* Top career from last prediction */}
              {stats?.topCareer && (
                <div className="card">
                  <h3 className="font-display font-semibold text-white mb-3 text-sm uppercase tracking-wider text-text-muted">Current Top Career Match</h3>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-display font-bold text-xl text-white">{stats.topCareer}</p>
                      <p className="text-text-muted text-sm mt-1">From your latest AI analysis</p>
                    </div>
                    <div className="text-right">
                      <p className="font-display font-bold text-3xl" style={{ color }}>{stats.topMatchScore}%</p>
                      <p className="text-xs text-text-muted">match score</p>
                    </div>
                  </div>
                  <div className="mt-3 h-2 rounded-full bg-border overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${stats.topMatchScore}%` }} transition={{ duration: 1, delay: 0.3 }}
                      className="h-full rounded-full" style={{ background: `linear-gradient(90deg, ${color}, #3B82F6)` }} />
                  </div>
                </div>
              )}
              {/* Top Skills */}
              {stats?.topSkills?.length > 0 && (
                <div className="card">
                  <h3 className="font-display font-semibold text-white mb-4 text-sm uppercase tracking-wider text-text-muted">Your Registered Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {stats.topSkills.map(s => (
                      <span key={s} className="chip">{s}</span>
                    ))}
                  </div>
                </div>
              )}
              {!stats?.topCareer && (
                <div className="card border-dashed border-primary/20 text-center py-10">
                  <User className="w-10 h-10 text-primary/30 mx-auto mb-3" />
                  <p className="text-text-muted text-sm mb-4">Complete your first assessment to see your career stats here.</p>
                  <a href="/assessment" className="btn-primary inline-flex items-center gap-2 text-sm">
                    <Sparkles className="w-4 h-4" /> Start Assessment
                  </a>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'saved' && (
            <motion.div {...fadeUp(0.1)} className="space-y-3">
              {savedCareers.length === 0 ? (
                <div className="card border-dashed border-border text-center py-10">
                  <Bookmark className="w-10 h-10 text-text-faint mx-auto mb-3" />
                  <p className="text-text-muted text-sm">No saved careers yet. Bookmark careers from your prediction results!</p>
                </div>
              ) : savedCareers.map((saved, i) => (
                <motion.div key={saved.id || i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  className="flex items-center justify-between p-4 rounded-xl border border-border bg-card hover:border-primary/30 transition-all">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${color}18`, border: `1px solid ${color}30` }}>
                      <Bookmark className="w-4 h-4" style={{ color }} />
                    </div>
                    <div>
                      <p className="font-medium text-white text-sm">{saved.career_name}</p>
                      <p className="text-xs text-text-muted">{saved.match_percentage}% match · Saved {new Date(saved.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <button onClick={() => handleUnsave(saved.career_name)}
                    className="p-2 rounded-lg border border-border text-text-muted hover:text-danger hover:border-danger/30 transition-all">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </motion.div>
              ))}
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div {...fadeUp(0.1)} className="space-y-3">
              {history.length === 0 ? (
                <div className="card border-dashed border-border text-center py-10">
                  <TrendingUp className="w-10 h-10 text-text-faint mx-auto mb-3" />
                  <p className="text-text-muted text-sm">No prediction history yet. Run your first assessment!</p>
                </div>
              ) : history.map((h, i) => (
                <motion.div key={h.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  className="p-4 rounded-xl border border-border bg-card hover:border-primary/30 transition-all">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-primary" />
                      <span className="text-sm font-medium text-white">Prediction #{history.length - i}</span>
                    </div>
                    <span className="text-xs text-text-muted font-mono">{new Date(h.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {h.top_careers?.slice(0, 3).map((c, j) => (
                      <span key={j} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs border border-border bg-void text-text-muted">
                        <span className="font-bold" style={{ color: ['#7C3AED','#3B82F6','#10B981'][j] }}>#{j+1}</span>
                        {c.title?.split(' ').slice(0, 3).join(' ')} · {c.matchPercentage}%
                      </span>
                    ))}
                  </div>
                  {h.confidence_score > 0 && (
                    <div className="mt-3 flex items-center gap-2">
                      <div className="flex-1 h-1 rounded-full bg-border overflow-hidden">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${h.confidence_score}%` }} />
                      </div>
                      <span className="text-xs text-text-muted">{h.confidence_score}% confidence</span>
                    </div>
                  )}
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
}
