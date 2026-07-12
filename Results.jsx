import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, TrendingUp, AlertCircle, CheckCircle2, BookmarkPlus, BookmarkCheck,
  ChevronDown, ChevronUp, Zap, Target, Map, DollarSign, Briefcase, Clock, ArrowRight, Brain, BarChart2
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar, Cell } from 'recharts';
import Sidebar from '../components/Sidebar';
import api from '../utils/api';
import toast from 'react-hot-toast';

const RANK_COLORS = ['#7C3AED','#3B82F6','#10B981','#F59E0B','#EF4444'];
const RANK_LABELS = ['#1 Best Match','#2 Strong Match','#3 Good Match','#4 Possible Match','#5 Worth Exploring'];

const MatchRing = ({ pct, color, size = 80 }) => {
  const r = (size - 12) / 2;
  const circ = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} className="shrink-0">
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6" />
      <motion.circle
        cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="6"
        strokeLinecap="round" strokeDasharray={circ}
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: circ - (circ * pct) / 100 }}
        transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
        style={{ transformOrigin: `${size/2}px ${size/2}px`, transform: 'rotate(-90deg)' }}
      />
      <text x={size/2} y={size/2} textAnchor="middle" dominantBaseline="middle" fill="white" fontSize="13" fontWeight="700" fontFamily="Space Grotesk">{pct}%</text>
    </svg>
  );
};

const ScoreBar = ({ label, value, color }) => (
  <div className="space-y-1">
    <div className="flex justify-between text-xs">
      <span className="text-text-muted">{label}</span>
      <span className="text-white font-medium">{value}%</span>
    </div>
    <div className="h-1.5 rounded-full bg-border overflow-hidden">
      <motion.div
        initial={{ width: 0 }} animate={{ width: `${value}%` }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="h-full rounded-full" style={{ background: color }}
      />
    </div>
  </div>
);

const CareerCard = ({ career, index, savedCareers, onToggleSave }) => {
  const [open, setOpen] = useState(index === 0);
  const color = RANK_COLORS[index] || '#7C3AED';
  const isSaved = savedCareers.includes(career.title);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      className="card border hover:border-opacity-60 transition-all duration-300"
      style={{ borderColor: `${color}30` }}
    >
      {/* Card Header */}
      <div className="flex items-start gap-4">
        <MatchRing pct={career.matchPercentage || 0} color={color} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md" style={{ color, background: `${color}18`, border: `1px solid ${color}30` }}>
              {RANK_LABELS[index] || `#${index+1}`}
            </span>
            <span className="text-xs text-text-muted">{career.industry || ''}</span>
          </div>
          <h3 className="font-display font-bold text-lg text-white leading-tight">{career.title}</h3>
          <p className="text-text-muted text-sm mt-1 line-clamp-2">{career.description}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onToggleSave(career)}
            className={`p-2 rounded-lg border transition-all ${isSaved ? 'border-success bg-success/10 text-success' : 'border-border text-text-muted hover:border-primary/40 hover:text-primary'}`}
          >
            {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <BookmarkPlus className="w-4 h-4" />}
          </button>
          <button onClick={() => setOpen(!open)} className="p-2 rounded-lg border border-border text-text-muted hover:text-white hover:border-primary/30 transition-all">
            {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Quick info row */}
      <div className="flex flex-wrap gap-3 mt-4">
        {[
          { icon: DollarSign, val: career.averageSalary ? `$${(career.averageSalary.min/1000).toFixed(0)}k–$${(career.averageSalary.max/1000).toFixed(0)}k/yr` : 'N/A', label: 'Salary' },
          { icon: TrendingUp, val: career.jobGrowth || 'Growing', label: 'Growth' },
          { icon: Briefcase, val: career.workEnvironment || 'Mixed', label: 'Environment' },
          { icon: Clock, val: career.yearsToAchieve || '1-3 yrs', label: 'Timeline' },
        ].map(({ icon: Icon, val, label }) => (
          <div key={label} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-void border border-border">
            <Icon className="w-3 h-3 text-text-muted shrink-0" />
            <span className="text-xs text-white font-medium">{val}</span>
          </div>
        ))}
      </div>

      {/* Expandable Details */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35 }}
            className="overflow-hidden"
          >
            <div className="mt-5 pt-5 border-t border-border space-y-5">
              {/* Why match */}
              {career.whyMatch && (
                <div className="p-3 rounded-xl bg-primary/5 border border-primary/15 flex gap-3">
                  <Target className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <p className="text-sm text-text-muted">{career.whyMatch}</p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Skills you have */}
                {career.requiredSkills?.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-success uppercase tracking-wider mb-2 flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5" /> Skills You Have</p>
                    <div className="flex flex-wrap gap-1.5">
                      {career.requiredSkills.map(s => (
                        <span key={s} className="px-2.5 py-1 rounded-lg text-xs bg-success/10 text-success border border-success/20">{s}</span>
                      ))}
                    </div>
                  </div>
                )}
                {/* Skills to learn */}
                {career.missingSkills?.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-warning uppercase tracking-wider mb-2 flex items-center gap-1.5"><AlertCircle className="w-3.5 h-3.5" /> Skills to Learn</p>
                    <div className="flex flex-wrap gap-1.5">
                      {career.missingSkills.map(s => (
                        <span key={s} className="px-2.5 py-1 rounded-lg text-xs bg-warning/10 text-warning border border-warning/20">{s}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* PKR Salary */}
              {career.averageSalary?.pkrEquivalent && (
                <div className="p-3 rounded-xl bg-success/5 border border-success/20">
                  <p className="text-xs text-text-muted mb-1">Pakistan Equivalent Salary Range</p>
                  <p className="text-sm font-bold text-success">{career.averageSalary.pkrEquivalent}</p>
                </div>
              )}

              {/* Career scores */}
              {(career.technicalScore || career.socialScore) && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-text-muted uppercase tracking-wider">Role Profile</p>
                  <div className="grid grid-cols-2 gap-3">
                    <ScoreBar label="Technical" value={career.technicalScore * 10 || 70} color="#7C3AED" />
                    <ScoreBar label="Creative" value={career.creativityScore * 10 || 60} color="#3B82F6" />
                    <ScoreBar label="Social" value={career.socialScore * 10 || 50} color="#10B981" />
                    <ScoreBar label="Stability" value={career.stabilityScore * 10 || 75} color="#F59E0B" />
                  </div>
                </div>
              )}

              {/* Top companies */}
              {career.topCompanies?.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-2">Top Companies Hiring</p>
                  <div className="flex flex-wrap gap-2">
                    {career.topCompanies.map(c => (
                      <span key={c} className="px-3 py-1 rounded-full text-xs bg-card border border-border text-text-muted">{c}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Roadmap preview */}
              {career.roadmap?.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-3 flex items-center gap-1.5"><Map className="w-3.5 h-3.5" /> Career Roadmap Preview</p>
                  <div className="space-y-3">
                    {career.roadmap.slice(0, 2).map((phase, i) => (
                      <div key={i} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ background: color }}>{i+1}</div>
                          {i < 1 && <div className="w-0.5 h-full bg-border mt-1" />}
                        </div>
                        <div className="flex-1 pb-3">
                          <p className="text-sm font-medium text-white">{phase.phase}</p>
                          <p className="text-xs text-text-muted mb-1">{phase.duration}</p>
                          <ul className="space-y-1">
                            {phase.actions?.slice(0, 2).map((a, j) => (
                              <li key={j} className="text-xs text-text-muted flex gap-1.5"><span className="text-primary mt-0.5">▸</span>{a}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Link to="/roadmap" className="text-xs text-primary-light hover:text-white transition-colors flex items-center gap-1 mt-2">
                    View full roadmap <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              )}

              {/* Recommended certs */}
              {career.recommendedCertifications?.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-2">Recommended Certifications</p>
                  <div className="flex flex-wrap gap-2">
                    {career.recommendedCertifications.map(c => (
                      <span key={c} className="px-2.5 py-1 rounded-lg text-xs bg-accent/10 text-accent-light border border-accent/20">{c}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default function Results() {
  const navigate = useNavigate();
  const [prediction, setPrediction] = useState(null);
  const [savedCareers, setSavedCareers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('careers');

  useEffect(() => {
    // Try localStorage first (from fresh assessment)
    const cached = localStorage.getItem('latest_prediction');
    if (cached) {
      try { setPrediction(JSON.parse(cached)); } catch {}
    }

    // Also fetch history
    api.get('/prediction/history').then(r => {
      if (r.data.predictions?.length > 0) {
        const latest = r.data.predictions[0];
        setPrediction({
          topCareers: latest.top_careers,
          personalityInsights: latest.personality_insights,
          strengthAreas: latest.strength_areas,
          developmentAreas: latest.development_areas,
          marketTrends: latest.market_trends,
          overallAnalysis: latest.overall_analysis,
          uniqueAdvantage: latest.unique_advantage,
          immediateActions: latest.immediate_actions,
          confidenceScore: latest.confidence_score,
          created_at: latest.created_at,
        });
      }
    }).catch(() => {}).finally(() => setLoading(false));

    api.get('/prediction/saved-careers/list').then(r => {
      setSavedCareers(r.data.savedCareers?.map(c => c.career_name) || []);
    }).catch(() => {});
  }, []);

  const handleToggleSave = async (career) => {
    try {
      const res = await api.post('/prediction/save-career', {
        career_name: career.title,
        match_percentage: career.matchPercentage,
        career_data: career,
      });
      if (res.data.saved) {
        setSavedCareers(p => [...p, career.title]);
        toast.success(`${career.title} saved!`);
      } else {
        setSavedCareers(p => p.filter(n => n !== career.title));
        toast.success('Removed from saved');
      }
    } catch { toast.error('Could not save career'); }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-space">
        <Sidebar />
        <main className="flex-1 ml-64 flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 rounded-full border-4 border-primary/30 border-t-primary animate-spin mx-auto" />
            <p className="text-text-muted">Loading predictions...</p>
          </div>
        </main>
      </div>
    );
  }

  if (!prediction || !prediction.topCareers?.length) {
    return (
      <div className="flex min-h-screen bg-space">
        <Sidebar />
        <main className="flex-1 ml-64 flex items-center justify-center">
          <div className="text-center space-y-5 max-w-sm">
            <div className="w-20 h-20 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto">
              <Brain className="w-10 h-10 text-primary/60" />
            </div>
            <h2 className="font-display font-bold text-2xl text-white">No Predictions Yet</h2>
            <p className="text-text-muted text-sm">Complete your career assessment and let AI analyze your profile.</p>
            <Link to="/assessment" className="btn-primary inline-flex items-center gap-2">
              <Zap className="w-4 h-4" /> Start Assessment
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const matchData = prediction.topCareers.map(c => ({ name: c.title?.split(' ').slice(0, 2).join(' ') || 'Career', match: c.matchPercentage }));

  const TABS = [
    { id: 'careers', label: 'Career Matches', icon: Sparkles },
    { id: 'analysis', label: 'AI Analysis', icon: Brain },
    { id: 'actions', label: 'Action Plan', icon: Zap },
  ];

  return (
    <div className="flex min-h-screen bg-space">
      <Sidebar />
      <main className="flex-1 ml-64 p-8 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center glow-purple">
                <Sparkles className="w-5 h-5 text-primary-light" />
              </div>
              <div>
                <h1 className="font-display font-bold text-2xl text-white">Your AI Career Predictions</h1>
                <p className="text-text-muted text-xs">
                  {prediction.created_at ? new Date(prediction.created_at).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'Latest analysis'}
                  {prediction.confidenceScore ? ` · ${prediction.confidenceScore}% confidence score` : ''}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Match Overview Chart */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card mb-6">
            <h3 className="font-display font-semibold text-white mb-4 flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-text-muted" /> Career Match Overview
            </h3>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={matchData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <XAxis dataKey="name" tick={{ fill: '#64748B', fontSize: 11 }} />
                <YAxis tick={{ fill: '#64748B', fontSize: 11 }} domain={[0, 100]} />
                <Tooltip contentStyle={{ background: '#111827', border: '1px solid #1E2D45', borderRadius: 8, color: '#E2E8F0', fontSize: 12 }} />
                <Bar dataKey="match" radius={[6, 6, 0, 0]} maxBarSize={50}>
                  {matchData.map((_, i) => <Cell key={i} fill={RANK_COLORS[i] || '#7C3AED'} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Tabs */}
          <div className="flex gap-1 p-1 rounded-xl bg-void border border-border mb-6">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => setActiveTab(id)}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${activeTab === id ? 'bg-primary text-white shadow-lg' : 'text-text-muted hover:text-white'}`}
              >
                <Icon className="w-4 h-4" /> {label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <AnimatePresence mode="wait">
            {activeTab === 'careers' && (
              <motion.div key="careers" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                {prediction.topCareers.map((career, i) => (
                  <CareerCard key={i} career={career} index={i} savedCareers={savedCareers} onToggleSave={handleToggleSave} />
                ))}
              </motion.div>
            )}

            {activeTab === 'analysis' && (
              <motion.div key="analysis" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5">
                {prediction.overallAnalysis && (
                  <div className="card">
                    <h3 className="font-display font-semibold text-white mb-3 flex items-center gap-2"><Brain className="w-4 h-4 text-primary" /> Overall Analysis</h3>
                    <p className="text-text-muted text-sm leading-relaxed">{prediction.overallAnalysis}</p>
                    {prediction.uniqueAdvantage && (
                      <div className="mt-4 p-3 rounded-xl bg-primary/5 border border-primary/20">
                        <p className="text-xs font-medium text-primary mb-1">✦ Your Unique Advantage</p>
                        <p className="text-sm text-white">{prediction.uniqueAdvantage}</p>
                      </div>
                    )}
                  </div>
                )}
                {prediction.personalityInsights && (
                  <div className="card">
                    <h3 className="font-display font-semibold text-white mb-3">🧠 Personality Insights</h3>
                    <p className="text-text-muted text-sm leading-relaxed">{prediction.personalityInsights}</p>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {prediction.strengthAreas?.length > 0 && (
                    <div className="card">
                      <h3 className="font-display font-semibold text-white mb-3 flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-success" /> Your Strengths</h3>
                      <div className="space-y-2">
                        {prediction.strengthAreas.map((s, i) => (
                          <div key={i} className="flex gap-2 items-start">
                            <span className="text-success mt-0.5 shrink-0">▸</span>
                            <p className="text-sm text-text-muted">{s}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {prediction.developmentAreas?.length > 0 && (
                    <div className="card">
                      <h3 className="font-display font-semibold text-white mb-3 flex items-center gap-2"><AlertCircle className="w-4 h-4 text-warning" /> Areas to Develop</h3>
                      <div className="space-y-2">
                        {prediction.developmentAreas.map((a, i) => (
                          <div key={i} className="flex gap-2 items-start">
                            <span className="text-warning mt-0.5 shrink-0">▸</span>
                            <p className="text-sm text-text-muted">{a}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                {prediction.marketTrends && (
                  <div className="card">
                    <h3 className="font-display font-semibold text-white mb-3 flex items-center gap-2"><TrendingUp className="w-4 h-4 text-accent" /> Market Trends</h3>
                    <p className="text-text-muted text-sm leading-relaxed">{prediction.marketTrends}</p>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'actions' && (
              <motion.div key="actions" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5">
                {prediction.immediateActions?.length > 0 && (
                  <div className="card">
                    <h3 className="font-display font-semibold text-white mb-4 flex items-center gap-2"><Zap className="w-4 h-4 text-primary" /> Immediate Action Plan</h3>
                    <div className="space-y-3">
                      {prediction.immediateActions.map((action, i) => (
                        <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                          className="flex gap-4 p-4 rounded-xl border border-border bg-void hover:border-primary/30 transition-all">
                          <div className="w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold text-white shrink-0"
                            style={{ background: RANK_COLORS[i] || '#7C3AED' }}>
                            {i + 1}
                          </div>
                          <p className="text-sm text-text-muted leading-relaxed pt-1">{action}</p>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}
                <div className="card text-center py-8">
                  <Map className="w-10 h-10 text-primary/50 mx-auto mb-3" />
                  <h3 className="font-display font-semibold text-white mb-2">View Your Full Career Roadmap</h3>
                  <p className="text-text-muted text-sm mb-5">Get a detailed, phase-by-phase roadmap for your top career match.</p>
                  <Link to="/roadmap" className="btn-primary inline-flex items-center gap-2 text-sm">
                    <Map className="w-4 h-4" /> Open Career Roadmap
                  </Link>
                </div>
                <div className="card border-dashed border-border text-center py-6">
                  <p className="text-text-muted text-sm mb-4">Want updated predictions with new skills?</p>
                  <Link to="/assessment" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-border text-text-muted hover:text-white hover:border-primary/40 text-sm transition-all">
                    <Zap className="w-4 h-4 text-primary" /> Re-run Assessment
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
