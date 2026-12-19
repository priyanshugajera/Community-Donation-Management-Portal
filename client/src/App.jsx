import { useCallback, useEffect, useMemo, useState } from 'react';
import { Activity, ArrowDownToLine, Check, CheckCircle2, ChevronDown, CircleHelp, HeartHandshake, LayoutDashboard, Package, Plus, RefreshCw, Search, ShieldCheck, Trash2, TrendingUp, Users, X } from 'lucide-react';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const today = new Date().toISOString().slice(0, 10);
const emptyForm = { donorName: '', item: '', quantity: '1', donationDate: today };
const fmtDate = value => new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

function App() {
  const [donations, setDonations] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [deleting, setDeleting] = useState(null);

  const notify = (type, message) => { setNotice({ type, message }); window.clearTimeout(notify.timer); notify.timer = window.setTimeout(() => setNotice(null), 4200); };
  const request = async (path, options = {}) => {
    let response;
    try {
      response = await fetch(`${API_BASE}/api${path}`, {
        headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
        ...options
      });
    } catch (error) {
      throw new Error('Cannot reach the backend API. Make sure the backend is running on port 5000 and restart the Vite frontend after updating its proxy configuration.');
    }

    const contentType = response.headers.get('content-type') || '';
    let payload = {};
    if (contentType.includes('application/json')) {
      payload = await response.json().catch(() => ({}));
    } else {
      const responseText = await response.text().catch(() => '');
      if (!response.ok) {
        throw new Error(`API request failed (${response.status}). ${responseText.slice(0, 180) || 'The backend did not return a JSON response.'}`);
      }
      throw new Error('The API returned a non-JSON response. Restart the backend and frontend; check the Vite /api proxy.');
    }

    if (!response.ok) {
      throw new Error(payload.message || `API request failed with status ${response.status}.`);
    }
    return payload;
  };
  const loadDonations = useCallback(async () => {
    try { setLoading(true); const result = await request('/donations'); setDonations(result.data || []); }
    catch (error) { notify('error', error.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { loadDonations(); }, [loadDonations]);

  const stats = useMemo(() => ({
    total: donations.length,
    pending: donations.filter(d => d.status === 'Pending').length,
    distributed: donations.filter(d => d.status === 'Distributed').length,
    units: donations.reduce((sum, d) => sum + Number(d.quantity || 0), 0)
  }), [donations]);

  const visible = donations.filter(d => {
    const matchesFilter = filter === 'All' || d.status === filter;
    const term = search.trim().toLowerCase();
    return matchesFilter && (!term || `${d.donorName} ${d.item}`.toLowerCase().includes(term));
  });

  const submit = async event => {
    event.preventDefault();
    if (!form.donorName.trim() || !form.item.trim() || !form.donationDate || Number(form.quantity) <= 0) {
      notify('error', 'Please enter all fields and a quantity greater than zero.'); return;
    }
    try {
      setSaving(true);
      await request('/donations', { method: 'POST', body: JSON.stringify({ ...form, donorName: form.donorName.trim(), item: form.item.trim(), quantity: Number(form.quantity) }) });
      setForm(emptyForm); notify('success', 'Donation added to your community records.'); await loadDonations();
    } catch (error) { notify('error', error.message); }
    finally { setSaving(false); }
  };

  const updateStatus = async donation => {
    const status = donation.status === 'Pending' ? 'Distributed' : 'Pending';
    try {
      await request(`/donations/${donation._id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
      notify('success', `Donation marked ${status.toLowerCase()}.`); await loadDonations();
    } catch (error) { notify('error', error.message); }
  };
  const deleteDonation = async id => {
    try {
      await request(`/donations/${id}`, { method: 'DELETE' }); setDeleting(null);
      notify('success', 'Donation record deleted.'); await loadDonations();
    } catch (error) { notify('error', error.message); }
  };

  return <div className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="#"><span className="brand-mark"><HeartHandshake size={23}/></span><span>kindred<span className="brand-dot">.</span><small>COMMUNITY CARE</small></span></a>
      <div className="nav-label">WORKSPACE</div>
      <a className="nav-item active" href="#overview"><LayoutDashboard size={18}/> Overview</a>
      <a className="nav-item" href="#donations"><Package size={18}/> Donations <span className="nav-count">{stats.total}</span></a>
      <div className="sidebar-bottom">
        <div className="help-card"><span className="help-icon"><CircleHelp size={18}/></span><b>Need a hand?</b><p>Keep your community's giving organised and transparent.</p><a href="mailto:support@example.com">Get support <span>↗</span></a></div>
        <div className="profile"><div className="avatar">C</div><div><b>Coordinator</b><small>Community admin</small></div><ChevronDown size={16}/></div>
      </div>
    </aside>

    <main className="main-content">
      <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <b>Overview</b></div><div className="top-actions"><span className="secure"><ShieldCheck size={15}/> Secure workspace</span><div className="top-avatar">C</div></div></header>
      <div className="page-wrap">
        <section className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-dot"/> COMMUNITY IMPACT</div><h1>Donation overview</h1><p className="subtitle">A little kindness goes a long way. Here's your community at a glance.</p></div><button className="refresh-btn" onClick={loadDonations} title="Refresh records"><RefreshCw size={16}/> Refresh</button></section>

        <section className="stats-grid">
          <Stat icon={<HeartHandshake size={19}/>} label="Total donations" value={stats.total} note="All recorded contributions" tone="purple"/>
          <Stat icon={<Activity size={19}/>} label="Awaiting distribution" value={stats.pending} note="Ready to be shared" tone="amber"/>
          <Stat icon={<CheckCircle2 size={19}/>} label="Distributed" value={stats.distributed} note="Successfully handed over" tone="green"/>
          <Stat icon={<Package size={19}/>} label="Total items" value={stats.units} note="Individual units donated" tone="blue"/>
        </section>

        <section className="content-grid">
          <div className="panel form-panel"><div className="panel-heading"><div><span className="section-kicker">NEW CONTRIBUTION</span><h2>Record a donation</h2><p>Capture the details of a generous contribution.</p></div><span className="heading-icon"><Plus size={19}/></span></div>
            <form onSubmit={submit}>
              <label>Donor name <span>*</span><input value={form.donorName} onChange={e => setForm({...form, donorName:e.target.value})} placeholder="e.g. Ayesha Patel" maxLength="100" required /></label>
              <label>Donation item <span>*</span><input value={form.item} onChange={e => setForm({...form, item:e.target.value})} placeholder="e.g. Grocery kit, blankets..." maxLength="120" required /></label>
              <div className="field-row"><label>Quantity <span>*</span><input type="number" min="1" step="1" value={form.quantity} onChange={e => setForm({...form, quantity:e.target.value})} required /></label><label>Donation date <span>*</span><input type="date" value={form.donationDate} onChange={e => setForm({...form, donationDate:e.target.value})} required /></label></div>
              <button className="primary-btn" type="submit" disabled={saving}>{saving ? <span className="spinner"/> : <Plus size={17}/>} {saving ? 'Saving donation...' : 'Add donation'} <span className="btn-arrow">↗</span></button>
              <p className="form-footnote"><ShieldCheck size={14}/> Your records are saved securely to the database.</p>
            </form>
          </div>

          <div className="impact-card"><div className="impact-orb orb-one"/><div className="impact-orb orb-two"/><div className="impact-top"><span className="impact-icon"><TrendingUp size={18}/></span><span>YOUR COMMUNITY</span></div><h2>Every act of giving<br/>creates a ripple.</h2><p>Track contributions, celebrate generosity, and make sure every donation reaches someone who needs it.</p><div className="impact-bottom"><div className="impact-mini"><Users size={18}/><div><b>{stats.total}</b><small>Contributions</small></div></div><div className="impact-mini"><Check size={18}/><div><b>{stats.distributed}</b><small>Delivered</small></div></div></div></div>
        </section>

        <section className="panel records-panel" id="donations"><div className="records-heading"><div><span className="section-kicker">DONATION REGISTER</span><h2>All donations <span className="total-pill">{stats.total}</span></h2><p>Manage contributions and keep distribution status up to date.</p></div><div className="records-tools"><div className="search-box"><Search size={16}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search donor or item..." /></div><select value={filter} onChange={e => setFilter(e.target.value)} aria-label="Filter donations"><option>All</option><option>Pending</option><option>Distributed</option></select></div></div>
          <div className="table-wrap"><table><thead><tr><th>DONOR</th><th>DONATION ITEM</th><th>QUANTITY</th><th>DATE</th><th>STATUS</th><th className="action-head">ACTIONS</th></tr></thead><tbody>
            {loading ? <tr><td colSpan="6"><div className="empty-state"><span className="spinner dark"/> Loading donation records...</div></td></tr> : visible.length === 0 ? <tr><td colSpan="6"><div className="empty-state"><span className="empty-icon"><Package size={22}/></span><b>{donations.length ? 'No matching donations' : 'Your donation register is ready'}</b><span>{donations.length ? 'Try a different search or filter.' : 'Add your first contribution using the form above.'}</span></div></td></tr> : visible.map(d => <tr key={d._id}><td><div className="donor-cell"><div className="donor-avatar">{d.donorName?.trim()?.[0]?.toUpperCase() || 'D'}</div><b>{d.donorName}</b></div></td><td><span className="item-name">{d.item}</span></td><td><span className="quantity">{d.quantity}</span></td><td><span className="date-cell">{fmtDate(d.donationDate)}</span></td><td><span className={`status ${d.status.toLowerCase()}`}><i/>{d.status}</span></td><td><div className="row-actions"><button className={`status-btn ${d.status === 'Distributed' ? 'undo' : ''}`} onClick={() => updateStatus(d)} title={d.status === 'Pending' ? 'Mark as distributed' : 'Mark as pending'}>{d.status === 'Pending' ? <><Check size={14}/> Distribute</> : <><RefreshCw size={13}/> Undo</>}</button><button className="delete-btn" onClick={() => setDeleting(d._id)} title="Delete record"><Trash2 size={16}/></button></div></td></tr>)}
          </tbody></table></div>
          <div className="table-footer"><span>Showing <b>{visible.length}</b> of <b>{stats.total}</b> records</span><span className="footer-live"><span/> Live database records</span></div>
        </section>
        <footer className="footer"><span>© {new Date().getFullYear()} Kindred Community Portal</span><span>Built for a more giving community <HeartHandshake size={14}/></span></footer>
      </div>
    </main>
    {notice && <div className={`toast ${notice.type}`}><span>{notice.type === 'success' ? <CheckCircle2 size={18}/> : <X size={18}/>}</span>{notice.message}<button onClick={() => setNotice(null)}><X size={16}/></button></div>}
    {deleting && <div className="modal-backdrop" onClick={() => setDeleting(null)}><div className="confirm-modal" onClick={e => e.stopPropagation()}><div className="modal-icon"><Trash2 size={21}/></div><h3>Delete this donation?</h3><p>This record will be permanently removed from your donation register. This action cannot be undone.</p><div className="modal-actions"><button className="cancel-btn" onClick={() => setDeleting(null)}>Keep record</button><button className="confirm-delete" onClick={() => deleteDonation(deleting)}>Delete record</button></div></div></div>}
  </div>;
}

function Stat({icon,label,value,note,tone}) { return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><span className="stat-label">{label}</span><strong>{value.toLocaleString('en-IN')}</strong><small>{note}</small></div>; }
export default App;
