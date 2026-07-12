import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Map, CheckCircle2, Circle, ChevronDown, ChevronUp, Zap, ArrowRight, Clock, Target, BookOpen } from 'lucide-react';
import Sidebar from '../components/Sidebar';

const PHASE_COLORS = ['#7C3AED', '#3B82F6', '#10B981', '#F59E0B'];

export default function Roadmap() {
  const [prediction, setPrediction] = useState(null);
  const [selectedCareer, setSelectedCareer] = useState(0);
  const [expandedPhase, setExpandedPhase] = useState(0);
  const [completedSteps, setCompletedSteps] = useState({});

  useEffect(() => {
    const cached = localStorage.getItem('latest_prediction');
    if (cached) {
      try { setPrediction(JSON.parse(cached)); } catch {}
    }
  }, []);

  const toggleStep = (phaseIdx, stepIdx) => {
    const key = `${phaseIdx}-${stepIdx}`;
    setCompletedSteps(p => ({ ...p, [key]: !p[key] }));
  };

  if (!prediction?.topCareers?.length) {
    return (
      <div className="flex min-h-screen bg-space">
        <Sidebar />
        <main className="flex-1 ml-64 flex items-center justify-center">
          <div className="text-center space-y-5 max-w-sm">
            <div className="w-20 h-20 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto">
              <Map className="w-10 h-10 text-primary/50" />
            </div>
            <h2 className="font-display font-bold text-2xl text-white">No Roadmap Yet</h2>
            <p className="text-text-muted text-sm">Complete your assessment first to generate a personalized career roadmap.</p>
            <Link to="/assessment" className="btn-primary inline-flex items-center gap-2">
              <Zap className="w-4 h-4" /> Start Assessment
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const career = prediction.topCareers[selectedCareer];
  const roadmap = career?.roadmap || [];
  const totalSteps = roadmap.reduce((acc, p) => acc + (p.actions?.length || 0), 0);
  const doneSteps = Object.values(completedSteps).filter(Boolean).length;
  const progress = totalSteps > 0 ? Math.round((doneSteps / totalSteps) * 100) : 0;

  return (
    <div className="flex min-h-screen bg-space">
      <Sidebar />
      <main className="flex-1 ml-64 p-8 overflow-y-auto">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-accent/20 border border-accent/30 flex items-center justify-center">
                <Map className="w-5 h-5 text-accent" />
              </div>
              <div>
                <h1 className="font-display font-bold text-2xl text-white">Career Roadmap</h1>
                <p className="text-text-muted text-xs">Your AI-generated step-by-step career plan</p>
              </div>
            </div>
          </motion.div>

          {/* Career selector tabs */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="flex gap-2 mb-6 overflow-x-auto no-scrollbar pb-1">
            {prediction.topCareers.slice(0, 5).map((c, i) => (
              <button key={i} onClick={() => { setSelectedCareer(i); setExpandedPhase(0); setCompletedSteps({}); }}
                className={`shrink-0 px-4 py-2 rounded-xl border text-sm font-medium transition-all duration-200 ${selectedCareer === i
                  ? 'text-white border-opacity-60'
                  : 'border-border bg-void text-text-muted hover:border-primary/30 hover:text-text-base'
                }`}
                style={selectedCareer === i ? { borderColor: PHASE_COLORS[0], background: `${PHASE_COLORS[0]}18`, color: 'white' } : {}}
              >
                #{i + 1} {c.title?.split(' ').slice(0, 3).join(' ')}
              </button>
            ))}
          </motion.div>

          {/* Career Overview Card */}
          <motion.div
            key={selectedCareer}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="card mb-6 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-48 h-48 rounded-full blur-3xl opacity-10" style={{ background: PHASE_COLORS[0] }} />
            <div className="relative">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <span className="text-xs font-mono text-primary mb-1 block">Target Career</span>
                  <h2 className="font-display font-bold text-xl text-white">{career.title}</h2>
                  <p className="text-text-muted text-sm mt-1">{career.description}</p>
                </div>
                <div className="text-right shrink-0 ml-4">
                  <span className="font-display font-bold text-3xl" style={{ color: PHASE_COLORS[0] }}>{career.matchPercentage}%</span>
                  <p className="text-xs text-text-muted">match score</p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-text-muted">Your Progress</span>
                  <span className="text-white font-medium">{doneSteps} / {totalSteps} steps · {progress}%</span>
                </div>
                <div className="h-2 rounded-full bg-border overflow-hidden">
                  <motion.div
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5 }}
                    className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                  />
                </div>
              </div>

              {/* Quick stats */}
              <div className="flex flex-wrap gap-3 mt-4">
                {[
                  { icon: Clock, val: career.yearsToAchieve || 'N/A', label: 'Est. Time' },
                  { icon: Target, val: career.demandLevel || 'High', label: 'Demand' },
                  { icon: BookOpen, val: career.roadmap?.length || 0, label: 'Phases' },
                ].map(({ icon: Icon, val, label }) => (
                  <div key={label} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-void border border-border">
                    <Icon className="w-3.5 h-3.5 text-text-muted" />
                    <div>
                      <p className="text-xs font-medium text-white leading-none">{val}</p>
                      <p className="text-[10px] text-text-muted">{label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Roadmap Timeline */}
          {roadmap.length > 0 ? (
            <div className="space-y-4">
              <h3 className="font-display font-semibold text-white flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                Phase-by-Phase Roadmap
              </h3>
              {roadmap.map((phase, phaseIdx) => {
                const phaseColor = PHASE_COLORS[phaseIdx % PHASE_COLORS.length];
                const phaseCompleted = phase.actions?.every((_, aIdx) => completedSteps[`${phaseIdx}-${aIdx}`]);
                const phaseStarted = phase.actions?.some((_, aIdx) => completedSteps[`${phaseIdx}-${aIdx}`]);
                const isOpen = expandedPhase === phaseIdx;

                return (
                  <motion.div key={phaseIdx} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: phaseIdx * 0.08 }}>
                    <div className="flex gap-4">
                      {/* Timeline indicator */}
                      <div className="flex flex-col items-center">
                        <motion.div
                          animate={{ scale: isOpen ? 1.15 : 1 }}
                          className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0 border-2 transition-all"
                          style={{
                            background: phaseCompleted ? phaseColor : phaseStarted ? `${phaseColor}40` : 'transparent',
                            borderColor: phaseColor
                          }}
                        >
                          {phaseCompleted ? '✓' : phaseIdx + 1}
                        </motion.div>
                        {phaseIdx < roadmap.length - 1 && (
                          <div className="w-0.5 flex-1 mt-1" style={{ background: phaseCompleted ? phaseColor : '#1E2D45', minHeight: 40 }} />
                        )}
                      </div>

                      {/* Phase content */}
                      <div className="flex-1 mb-6">
                        <button
                          onClick={() => setExpandedPhase(isOpen ? -1 : phaseIdx)}
                          className="w-full text-left"
                        >
                          <div className="card hover:border-opacity-50 transition-all duration-200 cursor-pointer" style={{ borderColor: isOpen ? phaseColor : undefined }}>
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="text-xs font-mono font-bold" style={{ color: phaseColor }}>{phase.duration || ''}</span>
                                  {phaseCompleted && <span className="text-[10px] text-success bg-success/10 px-2 py-0.5 rounded-full">Completed</span>}
                                </div>
                                <h4 className="font-display font-semibold text-white">{phase.phase}</h4>
                                {phase.milestone && <p className="text-xs text-text-muted mt-1">🎯 {phase.milestone}</p>}
                                <div className="mt-2 flex items-center gap-2">
                                  <div className="flex-1 h-1 rounded-full bg-border overflow-hidden">
                                    <div className="h-full rounded-full transition-all duration-500"
                                      style={{
                                        background: phaseColor,
                                        width: `${Math.round((phase.actions?.filter((_, aIdx) => completedSteps[`${phaseIdx}-${aIdx}`]).length / (phase.actions?.length || 1)) * 100)}%`
                                      }}
                                    />
                                  </div>
                                  <span className="text-[10px] text-text-muted shrink-0">
                                    {phase.actions?.filter((_, aIdx) => completedSteps[`${phaseIdx}-${aIdx}`]).length}/{phase.actions?.length}
                                  </span>
                                </div>
                              </div>
                              <div className="ml-4 text-text-muted">
                                {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                              </div>
                            </div>
                          </div>
                        </button>

                        <AnimatePresence>
                          {isOpen && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.3 }}
                              className="overflow-hidden"
                            >
                              <div className="mt-3 space-y-2 pl-2">
                                {phase.actions?.map((action, aIdx) => {
                                  const done = completedSteps[`${phaseIdx}-${aIdx}`];
                                  return (
                                    <motion.button
                                      key={aIdx}
                                      initial={{ opacity: 0, x: -10 }}
                                      animate={{ opacity: 1, x: 0 }}
                                      transition={{ delay: aIdx * 0.05 }}
                                      onClick={() => toggleStep(phaseIdx, aIdx)}
                                      className={`w-full flex items-start gap-3 p-3 rounded-xl border text-left transition-all duration-200 ${
                                        done ? 'bg-success/5 border-success/20' : 'bg-void border-border hover:border-primary/30'
                                      }`}
                                    >
                                      {done
                                        ? <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                                        : <Circle className="w-4 h-4 text-text-faint shrink-0 mt-0.5" />}
                                      <span className={`text-sm ${done ? 'text-text-muted line-through' : 'text-text-muted'}`}>{action}</span>
                                    </motion.button>
                                  );
                                })}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="card text-center py-10">
              <p className="text-text-muted text-sm">No detailed roadmap available. Try a new assessment for more data.</p>
            </div>
          )}

          {/* Skills to learn */}
          {career.missingSkills?.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="card mt-6">
              <h3 className="font-display font-semibold text-white mb-4 flex items-center gap-2">
                <Target className="w-4 h-4 text-warning" /> Priority Skills to Acquire
              </h3>
              <div className="flex flex-wrap gap-2">
                {career.missingSkills.map((s, i) => (
                  <span key={i} className="px-3 py-1.5 rounded-xl text-xs font-medium bg-warning/10 text-warning border border-warning/20">{s}</span>
                ))}
              </div>
            </motion.div>
          )}

          {/* Certs */}
          {career.recommendedCertifications?.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="card mt-4">
              <h3 className="font-display font-semibold text-white mb-4 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-accent" /> Certifications to Earn
              </h3>
              <div className="space-y-2">
                {career.recommendedCertifications.map((c, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-void border border-border">
                    <span className="w-6 h-6 rounded-lg bg-accent/10 flex items-center justify-center text-xs text-accent shrink-0">{i+1}</span>
                    <span className="text-sm text-text-muted">{c}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-text-faint ml-auto shrink-0" />
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* CTA */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="card mt-6 border-dashed border-primary/20 text-center py-6">
            <p className="text-text-muted text-sm mb-4">Want updated predictions with new skills or different preferences?</p>
            <Link to="/assessment" className="btn-primary inline-flex items-center gap-2 text-sm">
              <Zap className="w-4 h-4" /> Re-run AI Assessment
            </Link>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
