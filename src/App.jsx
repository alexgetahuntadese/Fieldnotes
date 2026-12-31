import { useEffect, useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Bell, Bookmark, BriefcaseBusiness, Check, ChevronDown, CircleHelp, Clock3, ExternalLink, Filter, Globe2, LayoutDashboard, MapPin, Plus, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';

const demoJobs = [
  { _id: 'j1', title: 'Senior MERN Stack Developer', company: 'Nile Digital', location: 'Remote · Africa', type: 'Remote', salary: '$2,400 – $3,600 / mo', posted: '2 days ago', tags: ['React', 'Node.js', 'MongoDB'], stage: 'new', demo: true, sourceUrl: 'https://example.com/jobs/mern-developer', summary: 'Own product features end to end for a growing digital studio. Work closely with design and product on tools used across the continent.' },
  { _id: 'j2', title: 'AI Integration Engineer', company: 'Selam Labs', location: 'Addis Ababa · Hybrid', type: 'Hybrid', salary: 'ETB 90k – 130k / mo', posted: '1 day ago', tags: ['LLMs', 'RAG', 'TypeScript'], stage: 'saved', demo: true, sourceUrl: 'https://example.com/jobs/ai-engineer', summary: 'Build reliable AI features for business workflows, from retrieval and evaluation to production monitoring.' },
  { _id: 'j3', title: 'Frontend Engineer, React', company: 'Kora Health', location: 'Remote · EMEA', type: 'Remote', salary: '$1,800 – $2,800 / mo', posted: '3 days ago', tags: ['React', 'Accessibility', 'Testing'], stage: 'applied', demo: true, sourceUrl: 'https://example.com/jobs/frontend-react', summary: 'Create clear, accessible healthcare experiences and help grow a thoughtful component system.' },
  { _id: 'j4', title: 'Full Stack Product Engineer', company: 'Orbit Works', location: 'Remote · Worldwide', type: 'Remote', salary: '$3,000 – $4,500 / mo', posted: '4 days ago', tags: ['Node.js', 'PostgreSQL', 'AWS'], stage: 'new', demo: true, sourceUrl: 'https://example.com/jobs/fullstack-product', summary: 'Join a small product team shipping workflow software for independent businesses.' },
  { _id: 'j5', title: 'Software Engineer, Platform', company: 'Blue Nile Tech', location: 'Addis Ababa · On-site', type: 'On-site', salary: 'ETB 75k – 110k / mo', posted: '5 days ago', tags: ['Express', 'Docker', 'MongoDB'], stage: 'interview', demo: true, sourceUrl: 'https://example.com/jobs/platform-engineer', summary: 'Improve API reliability and developer experience as our platform expands to new markets.' },
  { _id: 'j6', title: 'Junior Full Stack Developer', company: 'Tena Systems', location: 'Remote · Ethiopia', type: 'Remote', salary: 'ETB 45k – 70k / mo', posted: '1 week ago', tags: ['JavaScript', 'React', 'Express'], stage: 'new', demo: true, sourceUrl: 'https://example.com/jobs/junior-fullstack', summary: 'Learn alongside an experienced engineering team while delivering customer-facing product work.' },
];

const stages = ['new', 'saved', 'applied', 'interview', 'offer'];
const stageLabel = { new: 'New', saved: 'Saved', applied: 'Applied', interview: 'Interview', offer: 'Offer' };
const storedJobs = () => { try { return JSON.parse(localStorage.getItem('fieldnotes-jobs') || 'null'); } catch { return null; } };

function App() {
  const [jobs, setJobs] = useState(() => storedJobs() || demoJobs);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState('Find jobs');
  const [type, setType] = useState('All work styles');
  const [notice, setNotice] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [showApply, setShowApply] = useState(false);
  const [draftBusy, setDraftBusy] = useState(false);
  const [draftError, setDraftError] = useState('');
  const [draft, setDraft] = useState(null);
  const [applyInput, setApplyInput] = useState({ jobUrl: '', jobDescription: '', name: '', experience: '', skills: '', highlights: '' });
  const [api, setApi] = useState(false);
  const [form, setForm] = useState({ title: '', company: '', location: '', type: 'Remote', salary: '', sourceUrl: '' });

  useEffect(() => {
    fetch('/api/health').then(r => r.ok && setApi(true)).catch(() => {});
    fetch('/api/jobs').then(r => r.ok ? r.json() : null).then(data => { if (Array.isArray(data) && data.length) setJobs(data); }).catch(() => {});
  }, []);
  useEffect(() => { localStorage.setItem('fieldnotes-jobs', JSON.stringify(jobs)); }, [jobs]);

  const visibleJobs = useMemo(() => jobs.filter(job => {
    const text = `${job.title} ${job.company} ${job.location} ${(job.tags || []).join(' ')}`.toLowerCase();
    return text.includes(query.toLowerCase()) && (type === 'All work styles' || job.type === type) && (active !== 'Saved jobs' || job.stage === 'saved') && (active !== 'Applications' || ['applied', 'interview', 'offer'].includes(job.stage));
  }), [jobs, query, type, active]);
  const savedCount = jobs.filter(j => j.stage === 'saved').length;
  const appliedCount = jobs.filter(j => ['applied', 'interview', 'offer'].includes(j.stage)).length;
  const interviewCount = jobs.filter(j => j.stage === 'interview').length;

  function toast(message) { setNotice(message); window.setTimeout(() => setNotice(''), 2600); }
  async function updateStage(job, stage) {
    setJobs(current => current.map(item => item._id === job._id ? { ...item, stage } : item));
    try { await fetch(`/api/jobs/${job._id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ stage }) }); } catch { /* Local preview stays usable offline. */ }
    toast(stage === 'saved' ? 'Saved to your shortlist' : stage === 'applied' ? 'Added to your applications' : `Moved to ${stageLabel[stage]}`);
  }
  async function addJob(event) {
    event.preventDefault();
    const job = { ...form, tags: ['Added by you'], posted: 'Added just now', summary: 'Your listing is ready to track. Add notes as you move through the application process.', stage: 'saved' };
    try { const response = await fetch('/api/jobs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(job) }); if (response.ok) Object.assign(job, await response.json()); } catch { /* Keep a local copy for preview mode. */ }
    setJobs(current => [job, ...current]); setShowAdd(false); setForm({ title: '', company: '', location: '', type: 'Remote', salary: '', sourceUrl: '' }); toast('Job added to your shortlist');
  }
  async function createApplicationDraft(event) {
    event.preventDefault(); setDraftBusy(true); setDraftError(''); setDraft(null);
    try {
      const response = await fetch('/api/application/draft', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ jobUrl: applyInput.jobUrl, jobDescription: applyInput.jobDescription, profile: { name: applyInput.name, experience: applyInput.experience, skills: applyInput.skills, highlights: applyInput.highlights } }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not create the application draft.');
      setDraft(data);
    } catch (error) { setDraftError(error.message || 'Could not create the application draft.'); }
    finally { setDraftBusy(false); }
  }
  async function saveDraftJob() {
    if (!draft?.title || !draft?.company) { setDraftError('The job title or company could not be read. Add the job manually, then save the draft.'); return; }
    const job = { title: draft.title, company: draft.company, location: draft.location || 'Not specified', type: ['Remote', 'Hybrid', 'On-site'].includes(draft.workStyle) ? draft.workStyle : 'Remote', sourceUrl: draft.sourceUrl || '', summary: draft.summary || draft.resumeSummary, tags: draft.skills || [], stage: 'saved', posted: 'Added just now' };
    try { const response = await fetch('/api/jobs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(job) }); if (response.ok) Object.assign(job, await response.json()); } catch { /* Preview stays usable offline. */ }
    setJobs(current => [job, ...current]); setActive('Saved jobs'); toast('AI draft and job saved to your shortlist');
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="#home"><span className="brand-icon"><BriefcaseBusiness size={17}/></span>fieldnotes<span className="brand-dot">jobs</span></a>
      <div className="sidebar-caption">YOUR SEARCH</div>
      <button className={`nav-link ${active === 'Find jobs' ? 'selected' : ''}`} onClick={() => setActive('Find jobs')}><Search size={17}/>Find jobs</button>
      <button className={`nav-link ${active === 'Saved jobs' ? 'selected' : ''}`} onClick={() => setActive('Saved jobs')}><Bookmark size={17}/>Saved jobs<span className="nav-count">{savedCount}</span></button>
      <button className={`nav-link ${active === 'Applications' ? 'selected' : ''}`} onClick={() => setActive('Applications')}><LayoutDashboard size={17}/>Applications<span className="nav-count">{appliedCount}</span></button>
      <div className="sidebar-tip"><div className="tip-icon"><Sparkles size={16}/></div><b>Make your next move count.</b><p>Keep every role, follow-up, and application in one calm place.</p><button onClick={() => setShowAdd(true)}>Add a job <ArrowUpRight size={14}/></button></div>
      <div className="side-foot"><div className="person-avatar">A</div><div><b>My job search</b><small>Personal workspace</small></div><ChevronDown size={14}/></div>
    </aside>

    <main className="main-area">
      <header className="topbar"><div className="crumb">Workspace <span>/</span> <b>{active}</b></div><div className="topbar-right"><span className={`api-status ${api ? 'online' : ''}`}><i/> {api ? 'Synced' : 'Preview mode'}</span><button className="round-icon" aria-label="Help"><CircleHelp size={17}/></button><button className="round-icon notification" aria-label="Notifications"><Bell size={17}/><i/></button><div className="profile-mini">A</div></div></header>
      <div className="page-content">
        <section className="welcome"><div><div className="eyebrow"><span/>YOUR NEXT CHAPTER STARTS HERE</div><h1>Find work that <em>fits.</em></h1><p>Discover roles, keep your search organized, and follow every application through.</p></div><div className="welcome-actions"><button className="button-secondary ai-apply-button" onClick={() => { setDraft(null); setDraftError(''); setShowApply(true); }}><Sparkles size={15}/> AI apply</button><button className="button-primary" onClick={() => setShowAdd(true)}><Plus size={16}/> Add a job</button></div></section>
        <section className="summary-grid"><div className="summary-card"><span className="summary-icon mint"><Search size={17}/></span><div><small>Open roles</small><b>{jobs.length}</b></div><span className="summary-note">in your search</span></div><div className="summary-card"><span className="summary-icon lavender"><Bookmark size={17}/></span><div><small>Shortlisted</small><b>{savedCount}</b></div><span className="summary-note">worth a closer look</span></div><div className="summary-card"><span className="summary-icon amber"><ArrowUpRight size={17}/></span><div><small>Applications</small><b>{appliedCount}</b></div><span className="summary-note">in progress</span></div><div className="summary-card"><span className="summary-icon blue"><Clock3 size={17}/></span><div><small>Interviews</small><b>{interviewCount}</b></div><span className="summary-note">keep the momentum</span></div></section>

        <div className="main-grid"><section className="jobs-panel"><div className="panel-title"><div><span className="section-label">YOUR OPPORTUNITIES</span><h2>{active === 'Applications' ? 'Application tracker' : active === 'Saved jobs' ? 'Your shortlist' : 'Roles to explore'}</h2></div><button className="filter-button" onClick={() => setType(type === 'All work styles' ? 'Remote' : 'All work styles')}><SlidersHorizontal size={15}/> {type === 'All work styles' ? 'Filters' : 'Remote'}<ChevronDown size={13}/></button></div>
          <label className="job-search"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Title, company, skill, or location"/><kbd>⌘ K</kbd></label>
          <div className="filter-row"><button className={type === 'All work styles' ? 'chip active' : 'chip'} onClick={() => setType('All work styles')}>All roles</button>{['Remote', 'Hybrid', 'On-site'].map(option => <button key={option} className={type === option ? 'chip active' : 'chip'} onClick={() => setType(type === option ? 'All work styles' : option)}>{option}</button>)}<span className="results-count">{visibleJobs.length} roles</span></div>
          <div className="jobs-list">{visibleJobs.map((job, index) => <article className="job-card" key={job._id}><div className={`company-mark mark-${index % 5}`}>{job.company?.split(/\s+/).map(part => part[0]).slice(0,2).join('')}</div><div className="job-body"><div className="job-heading"><div><h3>{job.title}</h3><div className="company-line">{job.company}<span>·</span><span className="job-location"><MapPin size={12}/>{job.location}</span></div></div><button className={`save-button ${job.stage === 'saved' ? 'is-saved' : ''}`} aria-label={job.stage === 'saved' ? 'Remove saved job' : 'Save job'} onClick={() => updateStage(job, job.stage === 'saved' ? 'new' : 'saved')}><Bookmark size={17} fill={job.stage === 'saved' ? 'currentColor' : 'none'}/></button></div><p className="job-summary">{job.summary}</p><div className="job-tags">{(job.tags || []).map(tag => <span key={tag}>{tag}</span>)}<span className="work-style"><Globe2 size={11}/>{job.type}</span></div><div className="job-bottom"><div className="job-meta"><b>{job.salary || 'Salary not listed'}</b><span>{job.posted || 'Recently posted'}</span>{job.demo && <span className="demo-label">Demo listing</span>}</div><div className="job-actions"><span className={`stage stage-${job.stage}`}>{stageLabel[job.stage] || 'New'}</span>{job.sourceUrl && <a href={job.sourceUrl} target="_blank" rel="noreferrer" className="apply-link" onClick={() => updateStage(job, 'applied')}>Apply <ExternalLink size={13}/></a>}{!job.sourceUrl && <button className="apply-link" onClick={() => updateStage(job, 'applied')}>Mark applied <ArrowUpRight size={13}/></button>}</div></div></div></article>)}{!visibleJobs.length && <div className="empty-state"><div><Search size={20}/></div><b>No roles match that search</b><p>Try a different keyword or clear the work style filter.</p><button onClick={() => { setQuery(''); setType('All work styles'); }}>Clear filters</button></div>}</div>
          <div className="demo-note"><Sparkles size={14}/> Sample listings are included for preview. Add your own opportunities or connect a live job source to search current openings.</div>
        </section>

        <aside className="right-rail"><section className="rail-card tracker-card"><div className="rail-heading"><div><span className="section-label">KEEP THINGS MOVING</span><h2>Application stages</h2></div><button onClick={() => setActive('Applications')} aria-label="View applications"><ArrowUpRight size={16}/></button></div><div className="stage-list">{stages.slice(1).map((stage, i) => <button key={stage} className="stage-row" onClick={() => setActive('Applications')}><span className={`stage-dot stage-dot-${stage}`}/><span>{stageLabel[stage]}</span><b>{jobs.filter(j => j.stage === stage).length}</b><span className="stage-arrow">›</span></button>)}</div><div className="tracker-foot"><span><Check size={13}/></span>Small steps add up. Keep going.</div></section>
          <section className="rail-card week-card"><div className="week-top"><div><span className="section-label">YOUR WEEK</span><h2>Search with intention</h2></div><span className="week-spark">✳</span></div><p>Set aside time to tailor your applications and follow up with people you’ve met.</p><div className="week-progress"><span/><span/><span/><span/><span/><span/><span/></div><div className="week-foot"><b>3 of 5</b><span>focus blocks planned</span></div></section>
          <section className="quote-card"><span className="quote-symbol">“</span><p>Great things are done by a series of small things brought together.</p><small>VINCENT VAN GOGH</small><span className="quote-flower">✳</span></section>
        </aside></div>
        <footer><span>FIELDNOTES JOBS <i>·</i> YOUR SEARCH, IN GOOD ORDER</span><span>One good next step <span>✳</span></span></footer>
      </div>
    </main>
    {notice && <div className="toast"><Check size={15}/>{notice}</div>}
    {showAdd && <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setShowAdd(false)}><form className="job-modal" onSubmit={addJob}><div className="modal-header"><div><span className="section-label">SAVE AN OPPORTUNITY</span><h2>Add a job</h2></div><button type="button" className="round-icon" onClick={() => setShowAdd(false)} aria-label="Close"><X size={17}/></button></div><label>Job title<input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Full Stack Engineer"/></label><div className="form-split"><label>Company<input required value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} placeholder="Company name"/></label><label>Location<input required value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="Remote · Ethiopia"/></label></div><div className="form-split"><label>Work style<select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}><option>Remote</option><option>Hybrid</option><option>On-site</option></select></label><label>Salary range<input value={form.salary} onChange={e => setForm({ ...form, salary: e.target.value })} placeholder="Optional"/></label></div><label>Job posting link<input type="url" value={form.sourceUrl} onChange={e => setForm({ ...form, sourceUrl: e.target.value })} placeholder="https://company.com/careers/role"/></label><div className="modal-actions"><button type="button" className="button-secondary" onClick={() => setShowAdd(false)}>Cancel</button><button className="button-primary" type="submit"><Plus size={15}/> Save job</button></div></form></div>}
    {showApply && <div className="modal-backdrop apply-backdrop" onMouseDown={e => e.target === e.currentTarget && setShowApply(false)}><section className="job-modal apply-modal"><div className="modal-header"><div><span className="section-label">TAILORED TO YOUR EXPERIENCE</span><h2><Sparkles size={19}/> AI application assistant</h2><p>Paste a job link or description. Get a tailored draft to review and edit.</p></div><button type="button" className="round-icon" onClick={() => setShowApply(false)} aria-label="Close"><X size={17}/></button></div>
      {!draft && <form onSubmit={createApplicationDraft}><label>Job posting link<input type="url" value={applyInput.jobUrl} onChange={e => setApplyInput({ ...applyInput, jobUrl: e.target.value })} placeholder="https://company.com/careers/role"/></label><label>Or paste the job description<textarea rows="5" value={applyInput.jobDescription} onChange={e => setApplyInput({ ...applyInput, jobDescription: e.target.value })} placeholder="Paste the role description and requirements here"/></label><div className="apply-section-title">Your background <span>Use only details you want included</span></div><div className="form-split"><label>Your name<input value={applyInput.name} onChange={e => setApplyInput({ ...applyInput, name: e.target.value })} placeholder="Name"/></label><label>Experience<input value={applyInput.experience} onChange={e => setApplyInput({ ...applyInput, experience: e.target.value })} placeholder="e.g. 3 years building web apps"/></label></div><label>Skills<input value={applyInput.skills} onChange={e => setApplyInput({ ...applyInput, skills: e.target.value })} placeholder="React, Node.js, MongoDB"/></label><label>Relevant projects or achievements<textarea rows="3" value={applyInput.highlights} onChange={e => setApplyInput({ ...applyInput, highlights: e.target.value })} placeholder="Add real examples, outcomes, and links. The AI will not invent these."/></label>{draftError && <div className="apply-error" role="alert">{draftError}</div>}<div className="apply-disclosure">Your job details and background are sent to OpenAI to draft your application. Review every detail before using it.</div><div className="modal-actions"><button type="button" className="button-secondary" onClick={() => setShowApply(false)}>Cancel</button><button className="button-primary" type="submit" disabled={draftBusy}><Sparkles size={15}/>{draftBusy ? 'Preparing draft…' : 'Create my draft'}</button></div></form>}
      {draft && <div className="draft-result"><div className="draft-job-summary"><span className="company-mark">{draft.company?.split(/\s+/).map(part => part[0]).slice(0,2).join('') || 'J'}</span><div><b>{draft.title || 'Job application'}</b><small>{draft.company || 'Company not detected'} · {draft.location || 'Location not specified'}</small></div></div>{draft.fitNotes?.length > 0 && <div className="draft-fit"><b>Fit notes</b>{draft.fitNotes.map((item,i) => <p key={i}>• {item}</p>)}</div>}<label>Tailored resume summary<textarea rows="4" value={draft.resumeSummary} onChange={e => setDraft({ ...draft, resumeSummary: e.target.value })}/></label><label>Cover letter<textarea rows="9" value={draft.coverLetter} onChange={e => setDraft({ ...draft, coverLetter: e.target.value })}/></label>{draft.questions?.length > 0 && <div className="draft-fit"><b>Check these details before applying</b>{draft.questions.map((item,i) => <p key={i}>• {item}</p>)}</div>}{draftError && <div className="apply-error" role="alert">{draftError}</div>}<div className="apply-disclosure">Review and edit the draft, then use the employer’s application page to submit. Nothing is sent automatically.</div><div className="modal-actions"><button type="button" className="button-secondary" onClick={() => { setDraft(null); setDraftError(''); }}>Start over</button><button type="button" className="button-primary" onClick={saveDraftJob}><Bookmark size={15}/> Save to tracker</button>{draft.sourceUrl && <a className="button-primary apply-employer-link" href={draft.sourceUrl} target="_blank" rel="noreferrer">Review & apply <ExternalLink size={14}/></a>}</div></div>}
    </section></div>}
  </div>;
}

export default App;
