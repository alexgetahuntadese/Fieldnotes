import { useEffect, useState } from 'react';
import { Activity, ArrowDown, ArrowUpRight, BookOpen, Check, ChevronDown, CircleHelp, Command, FileText, FolderKanban, Globe2, LayoutDashboard, MoreHorizontal, Plus, Search, Send, Settings2, Sparkles, SquarePen, WandSparkles } from 'lucide-react';

const seed = [
  { _id: 'a', title: 'Product vision & principles', type: 'Strategy', project: 'Northstar', updatedAt: 'Today', excerpt: 'Build a calm, considered workspace for independent teams. The product should feel useful in the first five minutes and stay out of the way after that.' },
  { _id: 'b', title: 'Authentication flow', type: 'Engineering', project: 'Northstar', updatedAt: 'Yesterday', excerpt: 'Sessions use short-lived access tokens and rotating refresh tokens in secure, httpOnly cookies. Sign-in errors should never reveal whether an email exists.' },
  { _id: 'c', title: 'Interview synthesis — March', type: 'Research', project: 'Northstar', updatedAt: 'Mar 18', excerpt: 'People want a reliable place to collect decisions. They lose context when notes live across chat, docs, and ticket comments.' },
  { _id: 'd', title: 'Search & retrieval notes', type: 'AI / ML', project: 'Atlas AI', updatedAt: 'Mar 15', excerpt: 'Chunk source notes by heading, keep metadata with every chunk, then retrieve the top relevant passages. Always cite the source title in answers.' },
  { _id: 'e', title: 'Release checklist v1', type: 'Operations', project: 'Northstar', updatedAt: 'Mar 12', excerpt: 'Confirm environment variables, exercise sign-in and empty states, verify responsive layouts, and check logs after deployment.' },
];

const initialThreads = [{ role: 'assistant', content: 'Hi Maya. I’ve read your workspace notes. Ask me about a decision, a project, or what the team learned.' }];

function App() {
  const [docs, setDocs] = useState(seed);
  const [query, setQuery] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [threads, setThreads] = useState(initialThreads);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState('Overview');
  const [notice, setNotice] = useState('');
  const [api, setApi] = useState(false);
  const filtered = docs.filter(d => `${d.title} ${d.type} ${d.project}`.toLowerCase().includes(query.toLowerCase()));
  useEffect(() => { fetch('/api/health').then(r => r.ok && setApi(true)).catch(() => {}); fetch('/api/documents').then(r => r.ok ? r.json() : null).then(data => { if (data?.length) setDocs(data); }).catch(() => {}); }, []);

  async function ask(text = chatInput) {
    if (!text.trim() || loading) return;
    const prompt = text.trim(); setChatInput(''); setThreads(t => [...t, { role: 'user', content: prompt }]); setLoading(true);
    try {
      const res = await fetch('/api/ai/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: prompt }) });
      if (!res.ok) throw new Error();
      const result = await res.json(); setThreads(t => [...t, { role: 'assistant', content: result.answer, sources: result.sources }]);
    } catch {
      const terms = prompt.toLowerCase().split(/\W+/).filter(t => t.length > 3);
      const ranked = docs.map(d => ({ ...d, score: terms.reduce((n, term) => n + (`${d.title} ${d.type} ${d.project} ${d.excerpt}`.toLowerCase().includes(term) ? 1 : 0), 0) })).sort((a,b) => b.score-a.score).slice(0,2);
      const answer = ranked[0]?.score ? `From your notes, ${ranked.map(d => `“${d.title}” (${d.project})`).join(' and ')} seem most relevant. ${ranked[0].excerpt}` : 'I couldn’t find a close match in the saved notes. Try asking about a project, decision, or research finding.';
      setThreads(t => [...t, { role: 'assistant', content: answer, sources: ranked.filter(d => d.score).map(d => d.title) }]);
    } finally { setLoading(false); }
  }

  async function addNote() {
    const title = window.prompt('Give your note a title'); if (!title?.trim()) return;
    const content = window.prompt('Add a short note'); if (!content?.trim()) return;
    try { const res = await fetch('/api/documents', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title, content, project: 'Northstar', type: 'Note' }) }); if (res.ok) { const doc = await res.json(); setDocs(d => [doc, ...d]); } else throw new Error(); }
    catch { setDocs(d => [{ _id: crypto.randomUUID(), title, excerpt: content, project: 'Northstar', type: 'Note', updatedAt: 'Just now' }, ...d]); }
    setNotice('Note added to your workspace'); setTimeout(() => setNotice(''), 2500);
  }

  return <div className="shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Command size={19}/></div><span>fieldnotes</span><ChevronDown size={14} className="muted"/></div>
      <button className="workspace"><div className="avatar green">M</div><span><b>maya’s workspace</b><small>Free plan</small></span><MoreHorizontal size={17}/></button>
      <div className="side-label">WORKSPACE</div>
      {[['Overview', LayoutDashboard], ['Projects', FolderKanban], ['Knowledge base', BookOpen], ['Activity', Activity]].map(([name, Icon]) => <button key={name} onClick={() => setActive(name)} className={`nav-item ${active === name ? 'selected' : ''}`}><Icon size={17}/>{name}{name === 'Knowledge base' && <span className="nav-count">{docs.length}</span>}</button>)}
      <div className="side-label project-label">YOUR PROJECTS <button aria-label="Add project"><Plus size={15}/></button></div>
      <button className="project-link"><i className="dot lime"/>Northstar <span>⌘1</span></button><button className="project-link"><i className="dot purple"/>Atlas AI <span>⌘2</span></button><button className="project-link"><i className="dot peach"/>Studio site <span>⌘3</span></button>
      <div className="sidebar-bottom"><div className="tip-card"><div><Sparkles size={15}/> <b>A little space to think.</b></div><p>Save the decisions, ideas, and details you’ll want to find again.</p><button onClick={addNote}>Add a note <ArrowUpRight size={14}/></button></div><button className="nav-item"><Settings2 size={17}/>Settings</button><div className="profile"><div className="avatar photo">M</div><span><b>Maya Chen</b><small>maya@fieldnotes.dev</small></span><MoreHorizontal size={17}/></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="breadcrumbs">Workspace <span>/</span> <b>{active}</b></div><div className="top-actions"><div className={`connection ${api ? 'connected' : ''}`}><span/> {api ? 'API connected' : 'Local preview'}</div><button className="icon-button"><CircleHelp size={18}/></button><button className="avatar photo small">M</button></div></header>
      <div className="content"><div className="intro"><div><div className="eyebrow"><span className="live-dot"/>MONDAY, MARCH 24, 2025</div><h1>Good morning, Maya <span>✳</span></h1><p className="subhead">A clear head starts with a clear space.</p></div><button className="primary" onClick={addNote}><Plus size={16}/> New note</button></div>
      <section className="stats"><div className="stat"><span className="stat-icon sand"><FolderKanban size={17}/></span><span className="stat-label">Active projects</span><b>3</b><small><i className="up">↗ 1</i> from last month</small></div><div className="stat"><span className="stat-icon pale-green"><FileText size={17}/></span><span className="stat-label">Notes collected</span><b>{docs.length + 23}</b><small><i className="up">↗ 8</i> this week</small></div><div className="stat"><span className="stat-icon pale-purple"><Sparkles size={17}/></span><span className="stat-label">AI conversations</span><b>12</b><small>Across 2 projects</small></div><div className="stat progress-stat"><span className="stat-label">Your week</span><div className="progress-row"><b>4 <small>of 6 focus hours</small></b><span>67%</span></div><div className="progress"><i/></div><small>Two more hours to your goal</small></div></section>
      <div className="columns"><section className="panel notes-panel"><div className="panel-heading"><div><span className="section-kicker">PICK UP WHERE YOU LEFT OFF</span><h2>Recent notes</h2></div><button className="text-button" onClick={() => setActive('Knowledge base')}>View all <ArrowUpRight size={14}/></button></div><label className="search"><Search size={16}/><input placeholder="Find a note or project..." value={query} onChange={e => setQuery(e.target.value)}/><kbd>⌘ K</kbd></label><div className="note-list">{filtered.slice(0,4).map((d,i) => <button className="note-row" key={d._id} onClick={() => { setChatInput(`Summarize ${d.title}`); }}><span className={`note-icon ni-${i%4}`}><FileText size={16}/></span><span className="note-main"><b>{d.title}</b><small>{d.project} <i>·</i> {d.type}</small></span><span className="note-date">{d.updatedAt || 'Today'}</span><ArrowUpRight size={15} className="row-arrow"/></button>)}</div><button className="all-notes" onClick={() => setActive('Knowledge base')}>Browse all notes <ArrowDown size={14}/></button></section>
      <section className="panel ai-panel"><div className="ai-head"><div className="ai-symbol"><WandSparkles size={18}/></div><div><span className="section-kicker">YOUR WORKSPACE, IN CONTEXT</span><h2>Ask Fieldnotes</h2></div><span className="beta">BETA</span></div><div className="chat"><div className="messages">{threads.slice(-4).map((m,i) => <div className={`message ${m.role}`} key={i}>{m.role === 'assistant' && <div className="mini-ai"><Sparkles size={13}/></div>}<div className="bubble">{m.content}{m.sources?.length > 0 && <div className="sources">Sources {m.sources.map((s,j) => <span key={j}><FileText size={11}/>{s}</span>)}</div>}</div></div>)}{loading && <div className="message assistant"><div className="mini-ai"><Sparkles size={13}/></div><div className="bubble thinking"><i/><i/><i/></div></div>}</div><div className="suggestions"><button onClick={() => ask('What did users say they need most?')}>What did users say they need most?</button><button onClick={() => ask('Summarize the project decisions')}>Summarize project decisions</button></div><form className="ask-box" onSubmit={e => { e.preventDefault(); ask(); }}><input value={chatInput} onChange={e => setChatInput(e.target.value)} placeholder="Ask anything about your workspace..."/><button aria-label="Send message" disabled={loading}><Send size={16}/></button></form><div className="ai-disclaimer"><Sparkles size={12}/> Answers are grounded in your notes <span>·</span><button>How it works</button></div></div></section></div>
      <div className="bottom-row"><section className="panel focus-panel"><div className="panel-heading"><div><span className="section-kicker">A GOOD PLACE TO START</span><h2>Today’s focus</h2></div><button className="dots"><MoreHorizontal size={17}/></button></div><div className="focus-item"><span className="check-circle"><Check size={14}/></span><span><b>Review onboarding flow</b><small>Northstar <i>·</i> Design</small></span><span className="time">10:30 am</span></div><div className="focus-item"><span className="check-circle empty"/><span><b>Shape the RAG evaluation set</b><small>Atlas AI <i>·</i> Engineering</small></span><span className="time">2:00 pm</span></div></section><section className="quote-panel"><div className="quote-mark">“</div><p>The details are not the details.<br/>They make the design.</p><span>CHARLES EAMES <i>·</i> A NOTE TO SELF</span><div className="quote-sun">✳</div></section></div>
      <footer><span>FIELDNOTES <i>·</i> YOUR WORK, IN GOOD ORDER</span><span>Made for thoughtful work <span className="footer-star">✳</span></span></footer></div>
    </main>{notice && <div className="toast"><Check size={16}/>{notice}</div>}
  </div>;
}
export default App;
