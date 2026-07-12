import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, Plus, Brain, Zap } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import api from '../utils/api';
import toast from 'react-hot-toast';

const STEPS = ['Education', 'Skills', 'Interests', 'Experience', 'Personality', 'Preferences', 'Review'];

const EDUCATION_LEVELS = ['Matric / O-Levels', 'Intermediate / A-Levels', 'Bachelor\'s Degree', 'Master\'s Degree', 'PhD / Doctorate', 'Diploma / Certificate'];
const SKILLS_LIST = ['Python','JavaScript','React','Node.js','Machine Learning','Data Science','UI/UX Design','Graphic Design','Digital Marketing','SQL','Java','C++','Swift','Flutter','AWS','DevOps','Cybersecurity','Blockchain','Video Editing','Content Writing','Excel / Data Analysis','Business Analysis','Project Management','Public Speaking','Accounting','Finance','Research','Android Development','AI/ML','Networking'];
const INTERESTS_LIST = [
  {label:'Technology & AI', emoji:'🤖'},{label:'Healthcare & Medicine', emoji:'🏥'},{label:'Finance & Banking', emoji:'💰'},{label:'Education & Teaching', emoji:'📚'},
  {label:'Creative Arts & Design', emoji:'🎨'},{label:'Marketing & Advertising', emoji:'📣'},{label:'Engineering', emoji:'⚙️'},{label:'Entrepreneurship', emoji:'🚀'},
  {label:'Law & Politics', emoji:'⚖️'},{label:'Sports & Fitness', emoji:'💪'},{label:'Environment & Science', emoji:'🌱'},{label:'Media & Journalism', emoji:'📰'},
  {label:'Gaming & Entertainment', emoji:'🎮'},{label:'Fashion & Beauty', emoji:'💄'},{label:'Social Work & NGO', emoji:'🤝'},{label:'Real Estate', emoji:'🏗️'}
];
const PERSONALITY_OPTIONS = [
  {id:'INTJ', label:'The Strategist', desc:'Independent, analytical, decisive', color:'#7C3AED'},
  {id:'ENFP', label:'The Inspirer', desc:'Creative, enthusiastic, social', color:'#3B82F6'},
  {id:'ISTJ', label:'The Inspector', desc:'Responsible, organized, traditional', color:'#10B981'},
  {id:'ESTP', label:'The Doer', desc:'Energetic, action-oriented, pragmatic', color:'#F59E0B'},
  {id:'INFJ', label:'The Counselor', desc:'Empathetic, visionary, principled', color:'#EF4444'},
  {id:'ENTP', label:'The Innovator', desc:'Curious, inventive, outspoken', color:'#8B5CF6'},
];
const WORK_STYLES = ['Remote / Work from Home', 'On-Site / Office', 'Hybrid (Mix of both)', 'Freelancing / Own Business', 'Field Work / Travel'];
const LOCATIONS = ['Lahore', 'Karachi', 'Islamabad / Rawalpindi', 'Faisalabad', 'Peshawar', 'Abroad / International', 'Open to Any Location'];
const SALARY_RANGES = ['PKR 30,000 – 60,000/month', 'PKR 60,000 – 100,000/month', 'PKR 100,000 – 200,000/month', 'PKR 200,000+/month', 'USD 1,000 – 3,000/month', 'USD 3,000+/month'];
const TIMELINES = ['6 months', '1 year', '3 years', '5 years', '10+ years'];
const STRENGTHS = ['Problem Solving','Leadership','Creativity','Communication','Attention to Detail','Teamwork','Time Management','Critical Thinking','Adaptability','Technical Skills','Empathy','Networking'];
const LANGUAGES = ['Urdu','English','Arabic','French','German','Chinese','Spanish','Japanese','Korean','Turkish'];

const ChipSelect = ({ options, selected, onToggle, emoji = false }) => (
  <div className="flex flex-wrap gap-2">
    {options.map(opt => {
      const val = typeof opt === 'string' ? opt : opt.label;
      const em = typeof opt === 'object' ? opt.emoji : '';
      const active = selected.includes(val);
      return (
        <motion.button key={val} type="button" whileTap={{ scale: 0.95 }}
          onClick={() => onToggle(val)}
          className={`px-3 py-2 rounded-xl text-sm font-medium border transition-all duration-150 ${active ? 'bg-primary/20 border-primary/50 text-primary-light' : 'bg-void border-border text-text-muted hover:border-primary/30 hover:text-text-base'}`}
        >
          {em && <span className="mr-1.5">{em}</span>}{val}
        </motion.button>
      );
    })}
  </div>
);

export default function Assessment() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    education_level: '', field_of_study: '', institution: '', gpa: '',
    skills: [], interests: [], work_experience: 0, past_roles: [],
    personality_type: '', work_style: '', salary_expectation: '', location_preference: '',
    career_timeline: '3 years', languages: ['English'], certifications: [],
    dream_career: '', strengths: [], skillInput: '', certInput: '', roleInput: '',
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const toggle = (k, v) => setForm(f => ({ ...f, [k]: f[k].includes(v) ? f[k].filter(x => x !== v) : [...f[k], v] }));
  const addChip = (k, inputK) => {
    const val = form[inputK].trim();
    if (val && !form[k].includes(val)) { set(k, [...form[k], val]); }
    set(inputK, '');
  };

  const steps = [
    // Step 0: Education
    <div className="space-y-5">
      <h2 className="font-display font-bold text-2xl text-white">Your Educational Background</h2>
      <p className="text-text-muted text-sm">Tell us about your academic journey so far.</p>
      <div className="grid grid-cols-2 gap-3">
        {EDUCATION_LEVELS.map(level => (
          <button key={level} type="button" onClick={() => set('education_level', level)}
            className={`p-3 rounded-xl border text-sm font-medium text-left transition-all ${form.education_level === level ? 'border-primary bg-primary/10 text-primary-light' : 'border-border bg-void text-text-muted hover:border-primary/30'}`}>
            {level}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-text-muted mb-2 uppercase tracking-wider">Field of Study</label>
          <input className="input-field" placeholder="e.g. Computer Science" value={form.field_of_study} onChange={e => set('field_of_study', e.target.value)} />
        </div>
        <div>
          <label className="block text-xs text-text-muted mb-2 uppercase tracking-wider">Institution</label>
          <input className="input-field" placeholder="e.g. FAST NUCES" value={form.institution} onChange={e => set('institution', e.target.value)} />
        </div>
      </div>
      <div>
        <label className="block text-xs text-text-muted mb-2 uppercase tracking-wider">CGPA / Grade (Optional)</label>
        <input className="input-field" placeholder="e.g. 3.5 / 4.0" value={form.gpa} onChange={e => set('gpa', e.target.value)} />
      </div>
    </div>,

    // Step 1: Skills
    <div className="space-y-5">
      <h2 className="font-display font-bold text-2xl text-white">Your Skills & Technologies</h2>
      <p className="text-text-muted text-sm">Select your current skills. The more accurate, the better your prediction!</p>
      <ChipSelect options={SKILLS_LIST} selected={form.skills} onToggle={v => toggle('skills', v)} />
      <div className="flex gap-2">
        <input className="input-field" placeholder="Add a custom skill..." value={form.skillInput}
          onChange={e => set('skillInput', e.target.value)}
          onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addChip('skills', 'skillInput'))}
        />
        <button type="button" onClick={() => addChip('skills', 'skillInput')} className="btn-primary px-4"><Plus className="w-4 h-4" /></button>
      </div>
      {form.skills.length > 0 && (
        <div>
          <p className="text-xs text-text-muted mb-2">Selected ({form.skills.length}):</p>
          <div className="flex flex-wrap gap-2">
            {form.skills.map(s => (
              <span key={s} className="chip cursor-pointer" onClick={() => toggle('skills', s)}>
                {s} <X className="w-3 h-3 ml-1" />
              </span>
            ))}
          </div>
        </div>
      )}
    </div>,

    // Step 2: Interests
    <div className="space-y-5">
      <h2 className="font-display font-bold text-2xl text-white">Your Interests & Passions</h2>
      <p className="text-text-muted text-sm">What domains excite you the most? Select all that apply.</p>
      <ChipSelect options={INTERESTS_LIST} selected={form.interests} onToggle={v => toggle('interests', v)} emoji />
      <div className="mt-4">
        <label className="block text-xs text-text-muted mb-2 uppercase tracking-wider">Languages You Know</label>
        <ChipSelect options={LANGUAGES} selected={form.languages} onToggle={v => toggle('languages', v)} />
      </div>
    </div>,

    // Step 3: Experience
    <div className="space-y-5">
      <h2 className="font-display font-bold text-2xl text-white">Work Experience</h2>
      <p className="text-text-muted text-sm">Tell us about your professional background.</p>
      <div>
        <label className="block text-xs text-text-muted mb-3 uppercase tracking-wider">Years of Experience</label>
        <div className="flex items-center gap-4">
          <input type="range" min="0" max="20" value={form.work_experience}
            onChange={e => set('work_experience', parseInt(e.target.value))}
            className="flex-1 h-2 rounded-full accent-primary" />
          <span className="font-display font-bold text-2xl text-primary w-16 text-center">
            {form.work_experience} yr{form.work_experience !== 1 ? 's' : ''}
          </span>
        </div>
      </div>
      <div>
        <label className="block text-xs text-text-muted mb-2 uppercase tracking-wider">Past Roles / Positions</label>
        <div className="flex gap-2 mb-3">
          <input className="input-field" placeholder="e.g. Frontend Developer Intern" value={form.roleInput}
            onChange={e => set('roleInput', e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addChip('past_roles', 'roleInput'))}
          />
          <button type="button" onClick={() => addChip('past_roles', 'roleInput')} className="btn-primary px-4"><Plus className="w-4 h-4" /></button>
        </div>
        <div className="flex flex-wrap gap-2">
          {form.past_roles.map(r => (
            <span key={r} className="chip cursor-pointer" onClick={() => set('past_roles', form.past_roles.filter(x => x !== r))}>
              {r} <X className="w-3 h-3 ml-1" />
            </span>
          ))}
        </div>
      </div>
      <div>
        <label className="block text-xs text-text-muted mb-2 uppercase tracking-wider">Certifications (Optional)</label>
        <div className="flex gap-2 mb-3">
          <input className="input-field" placeholder="e.g. AWS Solutions Architect" value={form.certInput}
            onChange={e => set('certInput', e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addChip('certifications', 'certInput'))}
          />
          <button type="button" onClick={() => addChip('certifications', 'certInput')} className="btn-primary px-4"><Plus className="w-4 h-4" /></button>
        </div>
        <div className="flex flex-wrap gap-2">
          {form.certifications.map(c => (
            <span key={c} className="chip cursor-pointer" onClick={() => set('certifications', form.certifications.filter(x => x !== c))}>
              {c} <X className="w-3 h-3 ml-1" />
            </span>
          ))}
        </div>
      </div>
    </div>,

    // Step 4: Personality
    <div className="space-y-5">
      <h2 className="font-display font-bold text-2xl text-white">Your Personality Type</h2>
      <p className="text-text-muted text-sm">Select the personality type that best describes you.</p>
      <div className="grid grid-cols-2 gap-3">
        {PERSONALITY_OPTIONS.map(p => (
          <motion.button key={p.id} type="button" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            onClick={() => set('personality_type', p.id)}
            className={`p-4 rounded-xl border text-left transition-all ${form.personality_type === p.id ? 'border-primary bg-primary/10' : 'border-border bg-void hover:border-primary/30'}`}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono font-bold text-xs" style={{ color: p.color }}>{p.id}</span>
              <span className="font-medium text-sm text-white">{p.label}</span>
            </div>
            <p className="text-xs text-text-muted">{p.desc}</p>
          </motion.button>
        ))}
      </div>
      <div>
        <label className="block text-xs text-text-muted mb-2 uppercase tracking-wider">Your Key Strengths</label>
        <ChipSelect options={STRENGTHS} selected={form.strengths} onToggle={v => toggle('strengths', v)} />
      </div>
    </div>,

    // Step 5: Preferences
    <div className="space-y-5">
      <h2 className="font-display font-bold text-2xl text-white">Your Preferences & Goals</h2>
      <p className="text-text-muted text-sm">Help us understand what your ideal career looks like.</p>
      <div>
        <label className="block text-xs text-text-muted mb-2 uppercase tracking-wider">Preferred Work Style</label>
        <div className="grid grid-cols-2 gap-2">
          {WORK_STYLES.map(s => (
            <button key={s} type="button" onClick={() => set('work_style', s)}
              className={`p-3 rounded-xl border text-xs font-medium text-left transition-all ${form.work_style === s ? 'border-primary bg-primary/10 text-primary-light' : 'border-border bg-void text-text-muted hover:border-primary/30'}`}>
              {s}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-text-muted mb-2 uppercase tracking-wider">Location Preference</label>
          <select className="input-field" value={form.location_preference} onChange={e => set('location_preference', e.target.value)}>
            <option value="">Select location</option>
            {LOCATIONS.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-text-muted mb-2 uppercase tracking-wider">Career Timeline</label>
          <select className="input-field" value={form.career_timeline} onChange={e => set('career_timeline', e.target.value)}>
            {TIMELINES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="block text-xs text-text-muted mb-2 uppercase tracking-wider">Salary Expectation</label>
        <div className="grid grid-cols-2 gap-2">
          {SALARY_RANGES.map(s => (
            <button key={s} type="button" onClick={() => set('salary_expectation', s)}
              className={`p-3 rounded-xl border text-xs font-medium text-left transition-all ${form.salary_expectation === s ? 'border-success bg-success/10 text-success' : 'border-border bg-void text-text-muted hover:border-primary/30'}`}>
              {s}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="block text-xs text-text-muted mb-2 uppercase tracking-wider">Dream Career (Optional)</label>
        <input className="input-field" placeholder="e.g. AI Engineer at a top tech company" value={form.dream_career} onChange={e => set('dream_career', e.target.value)} />
      </div>
    </div>,

    // Step 6: Review
    <div className="space-y-5">
      <h2 className="font-display font-bold text-2xl text-white">Review Your Profile</h2>
      <p className="text-text-muted text-sm">Almost there! Review your info before AI analysis.</p>
      <div className="space-y-3">
        {[
          { label: '🎓 Education', value: `${form.education_level || '—'} in ${form.field_of_study || '—'}` },
          { label: '💡 Skills', value: form.skills.length > 0 ? form.skills.slice(0, 5).join(', ') + (form.skills.length > 5 ? ` +${form.skills.length - 5} more` : '') : '—' },
          { label: '❤️ Interests', value: form.interests.length > 0 ? form.interests.slice(0, 3).join(', ') + (form.interests.length > 3 ? ` +${form.interests.length - 3}` : '') : '—' },
          { label: '💼 Experience', value: `${form.work_experience} year${form.work_experience !== 1 ? 's' : ''}${form.personality_type ? ` · ${form.personality_type} personality` : ''}` },
          { label: '⚙️ Work Style', value: form.work_style || '—' },
          { label: '📍 Location', value: form.location_preference || '—' },
          { label: '💰 Salary', value: form.salary_expectation || '—' },
          { label: '🏆 Strengths', value: form.strengths.length > 0 ? form.strengths.join(', ') : '—' },
        ].map(({ label, value }) => (
          <div key={label} className="flex gap-4 p-3 rounded-xl bg-void border border-border">
            <span className="text-xs font-medium text-text-muted w-28 shrink-0">{label}</span>
            <span className="text-xs text-white flex-1">{value}</span>
          </div>
        ))}
      </div>
      <div className="p-4 rounded-xl border border-primary/30 bg-primary/5 flex items-start gap-3">
        <Brain className="w-5 h-5 text-primary shrink-0 mt-0.5" />
        <p className="text-sm text-text-muted">
          Our AI will analyze your complete profile and generate <strong className="text-white">5 personalized career predictions</strong> with detailed roadmaps, salary insights, and skill gap analysis.
        </p>
      </div>
    </div>,
  ];

  const canNext = () => {
    if (step === 0) return !!form.education_level;
    if (step === 1) return form.skills.length >= 2;
    if (step === 2) return form.interests.length >= 1;
    return true;
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const payload = { ...form };
      delete payload.skillInput; delete payload.certInput; delete payload.roleInput;
      const res = await api.post('/prediction/assess', payload);
      if (res.data.success) {
        localStorage.setItem('latest_prediction', JSON.stringify(res.data.prediction));
        toast.success('AI analysis complete! 🎉');
        navigate('/results');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Analysis failed. Check your API key.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-space">
      <Sidebar />
      <main className="flex-1 ml-64 p-8">
        <div className="max-w-2xl mx-auto">
          {/* Progress Steps */}
          <div className="mb-10">
            <div className="flex items-center justify-between mb-3">
              {STEPS.map((s, i) => (
                <div key={s} className="flex items-center flex-1">
                  <motion.div
                    animate={{ scale: i === step ? 1.1 : 1 }}
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all duration-300 ${
                      i < step ? 'bg-primary border-primary text-white' :
                      i === step ? 'border-primary bg-primary/20 text-primary' :
                      'border-border bg-void text-text-faint'
                    }`}
                  >
                    {i < step ? '✓' : i + 1}
                  </motion.div>
                  {i < STEPS.length - 1 && (
                    <div className="flex-1 h-0.5 mx-1">
                      <div className="h-full bg-border relative overflow-hidden rounded-full">
                        <motion.div
                          initial={false}
                          animate={{ scaleX: i < step ? 1 : 0 }}
                          transition={{ duration: 0.4 }}
                          className="absolute inset-0 bg-primary origin-left rounded-full"
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-between">
              {STEPS.map((s, i) => (
                <span key={s} className={`text-[10px] font-mono ${i === step ? 'text-primary' : 'text-text-faint'}`} style={{ width: `${100/STEPS.length}%`, textAlign: 'center' }}>{s}</span>
              ))}
            </div>
          </div>

          {/* Step Content */}
          <div className="card min-h-[400px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                {steps[step]}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-6">
            <button type="button" onClick={() => setStep(s => s - 1)} disabled={step === 0}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-border text-text-muted hover:text-white hover:border-primary/40 transition-all disabled:opacity-30 disabled:cursor-not-allowed text-sm">
              <ChevronLeft className="w-4 h-4" /> Back
            </button>

            <span className="text-xs text-text-faint font-mono">{step + 1} / {STEPS.length}</span>

            {step < STEPS.length - 1 ? (
              <motion.button type="button" whileTap={{ scale: 0.97 }} onClick={() => setStep(s => s + 1)} disabled={!canNext()}
                className="btn-primary flex items-center gap-2 text-sm disabled:opacity-40">
                Next <ChevronRight className="w-4 h-4" />
              </motion.button>
            ) : (
              <motion.button type="button" whileTap={{ scale: 0.97 }} onClick={handleSubmit} disabled={loading}
                className="btn-primary flex items-center gap-2 text-sm disabled:opacity-70">
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    AI Analyzing...
                  </>
                ) : (
                  <><Zap className="w-4 h-4" /> Generate AI Prediction</>
                )}
              </motion.button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
