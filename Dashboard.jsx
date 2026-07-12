import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, TrendingUp, BookmarkCheck, Award, ArrowRight, Brain, Zap, ChevronRight, Clock, BarChart2 } from 'lucide-react';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.4 }
});

const StatCard = ({ icon: Icon, label, value, sub, color, delay }) => (
  <motion.div {...fadeUp(delay)} className="stat-card">
    <div className="flex items-center justify-between mb-3">
      <p className="text-text-muted text-xs font-medium uppercase tracking-wider">{label}</p>
      <div className={`w-8 h-8 rounded-lg ${color} bg-opacity-10 flex items-center justify-center`} style={{ background: `${color}18` }}>
        <Icon className="w-4 h-4" style={{ color }} />
      </div>
    </div>
    <p className="font-display font-bold text-3xl text-white">{value}</p>
    {sub && <p className="text-text-muted text-xs mt-1">{sub}</p>}
  </motion.div>
);

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/profile/dashboard-stats')
      .then(r => setStats(r.data.stats))
      .catch(() => toast.error('Could not load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  const skillRadarData = stats?.topSkills?.map(s => ({ subject: s.length > 12 ? s.slice(0, 12) + '…' : s, A: Math.floor(Math.random() * 40 + 60) })) || [];

  if (loading) {
    return (
      <div className="flex min-h-screen bg-space">
        <Sidebar />
        <main className="flex-1 ml-64 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            <p className="text-text-muted text-sm">Loading your dashboard...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-space">
      <Sidebar />
      <main className="flex-1 ml-64 p-8 overflow-y-auto">
        {/* Header */}
        <motion.div {...fadeUp(0)} className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white"
                style={{ background: user?.avatar_color || '#7C3AED' }}
              >
                {initials}
              </div>
              <div>
                <p className="text-text-muted text-sm">{greeting},</p>
                <h1 className="font-display font-bold text-xl text-white">{user?.name?.split(' ')[0]} 👋</h1>
              </div>
            </div>
          </div>
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Link to="/assessment" className="btn-primary flex items-center gap-2 text-sm">
              <Zap className="w-4 h-4" />
              New Prediction
            </Link>
          </motion.div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard icon={Sparkles} label="AI Predictions" value={stats?.totalPredictions || 0} sub="Career analyses done" color="#7C3AED" delay={0.05} />
          <StatCard icon={BookmarkCheck} label="Saved Careers" value={stats?.savedCareers || 0} sub="Bookmarked paths" color="#10B981" delay={0.1} />
          <StatCard icon={TrendingUp} label="Top Match" value={stats?.topMatchScore ? `${stats.topMatchScore}%` : 'N/A'} sub={stats?.topCareer || 'Run an assessment'} color="#3B82F6" delay={0.15} />
          <StatCard icon={Award} label="AI Confidence" value={stats?.confidenceScore ? `${stats.confidenceScore}%` : 'N/A'} sub="Profile completeness" color="#F59E0B" delay={0.2} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Top career highlight */}
            {stats?.topCareer ? (
              <motion.div {...fadeUp(0.25)} className="card relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-card pointer-events-none" />
                <div className="relative">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                        <Brain className="w-4 h-4 text-primary-light" />
                      </div>
                      <span className="text-text-muted text-sm font-medium">Your Top AI Career Match</span>
                    </div>
                    <span className="chip">Latest Result</span>
                  </div>
                  <h2 className="font-display font-bold text-2xl text-white mb-2">{stats.topCareer}</h2>
                  <div className="flex items-center gap-3 mb-5">
                    <div className="flex-1 h-2 rounded-full bg-border overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${stats.topMatchScore}%` }}
                        transition={{ duration: 1, delay: 0.5, ease: 'easeOut' }}
                        className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                      />
                    </div>
                    <span className="font-bold text-white text-sm">{stats.topMatchScore}%</span>
                  </div>
                  <div className="flex gap-3">
                    <Link to="/results" className="btn-primary text-sm flex items-center gap-2">
                      View Full Analysis <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link to="/roadmap" className="px-4 py-2.5 rounded-xl border border-border text-text-muted hover:text-white hover:border-primary/40 text-sm transition-all">
                      View Roadmap
                    </Link>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div {...fadeUp(0.25)} className="card border-dashed border-primary/20 text-center py-10">
                <Brain className="w-12 h-12 text-primary/40 mx-auto mb-4" />
                <h3 className="font-display font-bold text-lg text-white mb-2">No Predictions Yet</h3>
                <p className="text-text-muted text-sm mb-5">Complete your assessment to discover your ideal career path</p>
                <Link to="/assessment" className="btn-primary inline-flex items-center gap-2 text-sm">
                  <Zap className="w-4 h-4" /> Start Assessment
                </Link>
              </motion.div>
            )}

            {/* Recent history */}
            {stats?.recentHistory?.length > 0 && (
              <motion.div {...fadeUp(0.3)} className="card">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="font-display font-semibold text-white flex items-center gap-2">
                    <Clock className="w-4 h-4 text-text-muted" /> Recent Predictions
                  </h3>
                  <Link to="/results" className="text-xs text-primary-light hover:text-white transition-colors">View all →</Link>
                </div>
                <div className="space-y-3">
                  {stats.recentHistory.map((h, i) => (
                    <motion.div
                      key={h.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.35 + i * 0.05 }}
                      className="flex items-center justify-between p-3 rounded-xl bg-void border border-border hover:border-primary/30 transition-all cursor-pointer"
                      onClick={() => navigate('/results')}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
                          <BarChart2 className="w-3.5 h-3.5 text-primary" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{h.topCareer}</p>
                          <p className="text-xs text-text-muted">{new Date(h.created_at).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-accent">{h.topMatch}%</span>
                        <ChevronRight className="w-4 h-4 text-text-faint" />
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* Right column */}
          <div className="space-y-6">
            {/* Skills radar */}
            {skillRadarData.length > 0 && (
              <motion.div {...fadeUp(0.3)} className="card">
                <h3 className="font-display font-semibold text-white mb-4 flex items-center gap-2">
                  <BarChart2 className="w-4 h-4 text-text-muted" /> Your Top Skills
                </h3>
                <ResponsiveContainer width="100%" height={200}>
                  <RadarChart data={skillRadarData}>
                    <PolarGrid stroke="#1E2D45" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748B', fontSize: 10 }} />
                    <Radar dataKey="A" stroke="#7C3AED" fill="#7C3AED" fillOpacity={0.2} strokeWidth={2} />
                    <Tooltip contentStyle={{ background: '#111827', border: '1px solid #1E2D45', borderRadius: 8, color: '#E2E8F0' }} />
                  </RadarChart>
                </ResponsiveContainer>
              </motion.div>
            )}

            {/* Quick actions */}
            <motion.div {...fadeUp(0.4)} className="card">
              <h3 className="font-display font-semibold text-white mb-4">Quick Actions</h3>
              <div className="space-y-2">
                {[
                  { label: 'Take New Assessment', path: '/assessment', icon: ClipboardListIcon, color: 'text-primary' },
                  { label: 'View Career Roadmap', path: '/roadmap', icon: MapIcon, color: 'text-accent' },
                  { label: 'Update Profile', path: '/profile', icon: UserIcon, color: 'text-success' },
                ].map(({ label, path, color }, i) => (
                  <Link key={i} to={path} className="flex items-center justify-between p-3 rounded-xl border border-border hover:border-primary/30 hover:bg-primary/5 transition-all group">
                    <span className={`text-sm ${color} group-hover:text-white transition-colors`}>{label}</span>
                    <ChevronRight className="w-4 h-4 text-text-faint group-hover:text-primary transition-colors" />
                  </Link>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}

const ClipboardListIcon = ({ className }) => <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect width="6" height="4" x="9" y="3" rx="1" ry="1"/><path d="M9 12h6M9 16h6"/></svg>;
const MapIcon = ({ className }) => <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" x2="9" y1="3" y2="18"/><line x1="15" x2="15" y1="6" y2="21"/></svg>;
const UserIcon = ({ className }) => <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
