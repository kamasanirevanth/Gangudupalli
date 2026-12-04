import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity, ArrowLeft, BarChart3, BookOpen, Check, ChevronRight, Clock3, Edit3,
  Eye, FileText, LayoutDashboard, Link2, LogOut, Plus, RefreshCw, Save, ShieldCheck,
  Trash2, Users, X, Megaphone
} from 'lucide-react';
import { ADMIN_EMAIL, isFirebaseConfigured, loadFirebase } from '../lib/firebaseClient';
import {
  DEFAULT_NAV_ITEMS, loadAdminData, removeNavigationItem, removeSarpanchRecord,
  saveNavigationItem, saveSarpanchRecord, seedInitialSarpanchRecords,
  removeWhatsNewItem, saveWhatsNewItem,
  type NavigationItem, type WhatsNewItem, type WhatsNewDisplayType
} from '../services/gpData';
import { INITIAL_SARPANCH_RECORDS, type SarpanchRecord } from '../data/sarpanchRecords';

type Tab = 'overview' | 'records' | 'navigation' | 'whatsnew' | 'analytics' | 'audit';
type AdminUser = { email: string; emailVerified: boolean; reload: () => Promise<void> };

const inputClass = 'min-h-11 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm text-stone-800 outline-none transition focus:border-[#B84A39] focus:ring-2 focus:ring-[#B84A39]/15';
const primaryButton = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#B84A39] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#963b2d] disabled:cursor-not-allowed disabled:opacity-50';
const secondaryButton = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-700 transition hover:bg-stone-50 disabled:opacity-50';

function formatDate(value: Date | null) {
  return value ? new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(value) : '—';
}

const AdminPage: React.FC = () => {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState('');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authMessage, setAuthMessage] = useState('');
  const [error, setError] = useState('');
  const [tab, setTab] = useState<Tab>('overview');
  const [records, setRecords] = useState<SarpanchRecord[]>([]);
  const [navigation, setNavigation] = useState<NavigationItem[]>(DEFAULT_NAV_ITEMS);
  const [whatsNew, setWhatsNew] = useState<WhatsNewItem[]>([]);
  const [whatsNewEditor, setWhatsNewEditor] = useState(false);
  const [whatsNewEditingId, setWhatsNewEditingId] = useState<string | null>(null);
  const [whatsNewForm, setWhatsNewForm] = useState({ titleEn: '', titleTe: '', messageEn: '', messageTe: '', displayType: 'ticker' as WhatsNewDisplayType, enabled: true });
  const [stats, setStats] = useState<{ totalVisits: number; lastVisit: Date | null }>({ totalVisits: 0, lastVisit: null });
  const [audits, setAudits] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [recordEditor, setRecordEditor] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [recordForm, setRecordForm] = useState({ year: '2026', name: '', reservationCategory: '', milestones: '' });
  const [navEditor, setNavEditor] = useState(false);
  const [navEditingId, setNavEditingId] = useState<string | null>(null);
  const [navForm, setNavForm] = useState({ id: '', to: '/', labelEn: '', labelTe: '', icon: 'Landmark', enabled: true, order: '5' });

  const configured = isFirebaseConfigured();
  const actor = user?.email ?? ADMIN_EMAIL;

  useEffect(() => {
    if (!configured) { setAuthReady(true); return; }
    let unsubscribe: (() => void) | undefined;
    loadFirebase().then(({ auth, authSdk }) => {
      unsubscribe = authSdk.onAuthStateChanged(auth, (nextUser: AdminUser | null) => {
        setUser(nextUser);
        setAuthReady(true);
      });
    }).catch((reason) => {
      setError(reason instanceof Error ? reason.message : 'Unable to connect to Firebase.');
      setAuthReady(true);
    });
    return () => unsubscribe?.();
  }, [configured]);

  const refresh = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await loadAdminData();
      setRecords(data.records);
      setNavigation(data.navigation);
      setWhatsNew(data.whatsNew);
      setStats(data.stats);
      setAudits(data.audits);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not load dashboard data. Check Firestore setup and security rules.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.emailVerified && user.email?.toLowerCase() === ADMIN_EMAIL) void refresh();
  }, [user?.emailVerified, user?.email]);

  const signIn = async (event: React.FormEvent) => {
    event.preventDefault(); setError(''); setAuthMessage('');
    try {
      const { auth, authSdk } = await loadFirebase();
      if (authMode === 'register') {
        if (email.trim().toLowerCase() !== ADMIN_EMAIL) throw new Error('Only the configured administrator email can create the first admin account.');
        const credential = await authSdk.createUserWithEmailAndPassword(auth, email.trim(), password);
        await authSdk.sendEmailVerification(credential.user);
        setAuthMessage('Account created. Verify your email using the message sent by Firebase, then sign in.');
        await authSdk.signOut(auth);
      } else {
        const credential = await authSdk.signInWithEmailAndPassword(auth, email.trim(), password);
        if (!credential.user.emailVerified) {
          await authSdk.sendEmailVerification(credential.user);
          setAuthMessage('Please verify your email. A fresh verification link has been sent.');
        }
      }
    } catch (reason: any) {
      setError(reason?.code === 'auth/invalid-credential' ? 'Email or password is incorrect.' :
        reason?.code === 'auth/email-already-in-use' ? 'This account already exists. Switch to Sign in.' :
        reason?.code === 'auth/weak-password' ? 'Use a password with at least 6 characters.' :
        reason?.message ?? 'Authentication failed.');
    }
  };

  const resendVerification = async () => {
    try {
      const { auth, authSdk } = await loadFirebase();
      if (auth.currentUser) {
        await authSdk.sendEmailVerification(auth.currentUser);
        setAuthMessage('Verification email sent. Check your inbox and spam folder.');
      }
    } catch (reason: any) { setError(reason?.message ?? 'Could not send verification email.'); }
  };

  const refreshVerification = async () => {
    try {
      const { auth, authSdk } = await loadFirebase();
      await auth.currentUser?.reload();
      await authSdk.getIdToken(auth.currentUser, true);
      setUser(auth.currentUser);
    } catch (reason: any) { setError(reason?.message ?? 'Could not refresh account status.'); }
  };

  const logout = async () => {
    const { auth, authSdk } = await loadFirebase();
    await authSdk.signOut(auth);
    setRecords([]); setAudits([]); setUser(null);
  };

  const openNewRecord = () => {
    setEditingId(null);
    setRecordForm({ year: String(new Date().getFullYear()), name: '', reservationCategory: '', milestones: '' });
    setRecordEditor(true);
  };

  const openEditRecord = (record: SarpanchRecord) => {
    setEditingId(record.id);
    setRecordForm({ year: String(record.year), name: record.name, reservationCategory: record.reservationCategory ?? '', milestones: record.milestones.join('\n') });
    setRecordEditor(true);
  };

  const submitRecord = async (event: React.FormEvent) => {
    event.preventDefault();
    const year = Number(recordForm.year);
    if (!Number.isInteger(year) || year < 1900 || year > 2100 || !recordForm.name.trim()) {
      setError('Enter a valid year and Sarpanch name.'); return;
    }
    setLoading(true); setError('');
    try {
      await saveSarpanchRecord({
        id: String(year), year, name: recordForm.name.trim(),
        reservationCategory: recordForm.reservationCategory.trim() || null,
        milestones: recordForm.milestones.split('\n').map((line) => line.trim()).filter(Boolean)
      }, actor);
      setRecordEditor(false); await refresh();
    } catch (reason: any) { setError(reason?.message ?? 'Could not save record.'); }
    finally { setLoading(false); }
  };

  const deleteRecord = async (record: SarpanchRecord) => {
    if (!window.confirm(`Delete the ${record.year} record for ${record.name}?`)) return;
    setLoading(true); setError('');
    try { await removeSarpanchRecord(record.id, actor); await refresh(); }
    catch (reason: any) { setError(reason?.message ?? 'Could not delete record.'); }
    finally { setLoading(false); }
  };

  const seedRecords = async () => {
    if (!window.confirm('Publish the six supplied starter records to Firestore? Existing records will not be overwritten.')) return;
    setLoading(true); setError('');
    try { await seedInitialSarpanchRecords(actor); await refresh(); }
    catch (reason: any) { setError(reason?.message ?? 'Could not publish starter records.'); }
    finally { setLoading(false); }
  };

  const openNewNav = () => {
    setNavEditingId(null);
    setNavForm({ id: '', to: '/', labelEn: '', labelTe: '', icon: 'Landmark', enabled: true, order: String(navigation.length) });
    setNavEditor(true);
  };

  const openEditNav = (item: NavigationItem) => {
    setNavEditingId(item.id);
    setNavForm({ ...item, order: String(item.order) });
    setNavEditor(true);
  };

  const submitNav = async (event: React.FormEvent) => {
    event.preventDefault();
    const id = navEditingId ?? navForm.id.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-');
    if (!id || !navForm.to.startsWith('/') || navForm.to.startsWith('//') || !navForm.labelEn.trim() || !navForm.labelTe.trim()) {
      setError('Use a unique ID, an internal path beginning with /, and both English and Telugu labels.'); return;
    }
    setLoading(true); setError('');
    try {
      await saveNavigationItem({ id, to: navForm.to.trim(), labelEn: navForm.labelEn.trim(), labelTe: navForm.labelTe.trim(), icon: navForm.icon, enabled: navForm.enabled, order: Number(navForm.order) || 0 }, actor);
      setNavEditor(false); await refresh();
    } catch (reason: any) { setError(reason?.message ?? 'Could not save navigation item.'); }
    finally { setLoading(false); }
  };

  const deleteNav = async (item: NavigationItem) => {
    if (!window.confirm(`Remove ${item.labelEn} from the public navigation?`)) return;
    setLoading(true);
    try { await removeNavigationItem(item.id, actor); await refresh(); }
    catch (reason: any) { setError(reason?.message ?? 'Could not remove navigation item.'); }
    finally { setLoading(false); }
  };

  const openNewWhatsNew = () => { setWhatsNewEditingId(null); setWhatsNewForm({ titleEn: '', titleTe: '', messageEn: '', messageTe: '', displayType: 'ticker', enabled: true }); setWhatsNewEditor(true); };
  const openEditWhatsNew = (item: WhatsNewItem) => { setWhatsNewEditingId(item.id); setWhatsNewForm({ titleEn: item.titleEn, titleTe: item.titleTe, messageEn: item.messageEn, messageTe: item.messageTe, displayType: item.displayType, enabled: item.enabled }); setWhatsNewEditor(true); };
  const submitWhatsNew = async (event: React.FormEvent) => {
    event.preventDefault();
    if (![whatsNewForm.titleEn, whatsNewForm.titleTe, whatsNewForm.messageEn, whatsNewForm.messageTe].every((value) => value.trim())) { setError('Enter the title and message in both English and Telugu.'); return; }
    const id = whatsNewEditingId ?? (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : 'news-' + Date.now());
    setLoading(true); setError('');
    try { await saveWhatsNewItem({ id, ...whatsNewForm }, actor); setWhatsNewEditor(false); await refresh(); }
    catch (reason: any) { setError(reason?.message ?? 'Could not save announcement.'); } finally { setLoading(false); }
  };
  const deleteWhatsNew = async (item: WhatsNewItem) => {
    if (!window.confirm('Delete this announcement?')) return;
    setLoading(true); setError('');
    try { await removeWhatsNewItem(item.id, actor); await refresh(); }
    catch (reason: any) { setError(reason?.message ?? 'Could not delete announcement.'); } finally { setLoading(false); }
  };

  const metrics = useMemo(() => [
    { label: 'Sarpanch records', value: records.length, icon: Users },
    { label: 'Total visits', value: stats.totalVisits.toLocaleString('en-IN'), icon: Eye },
    { label: 'Navigation links', value: navigation.filter((item) => item.enabled).length, icon: Link2 },
    { label: 'Audit events loaded', value: audits.length, icon: Activity }
  ], [records.length, stats.totalVisits, navigation, audits.length]);

  if (!configured) return (
    <div className="min-h-[75vh] bg-[#FAF7F2] px-4 py-14 text-[#2B2B2B]">
      <div className="mx-auto max-w-2xl rounded-3xl border border-amber-200 bg-white p-7 shadow-sm md:p-10">
        <ShieldCheck className="h-10 w-10 text-[#B84A39]" />
        <h1 className="mt-4 text-2xl font-bold">Firebase setup required</h1>
        <p className="mt-2 text-sm leading-6 text-stone-600">The admin dashboard is ready, but the Firebase web app configuration has not been added to this deployment yet. Add the four <code>VITE_FIREBASE_*</code> environment values listed in <code>.env.example</code> to your local build and GitHub Actions repository variables.</p>
        <p className="mt-3 text-sm text-stone-600">Firebase project: <strong>gangudupalli-in-website</strong> · Admin allowlist: <strong>{ADMIN_EMAIL}</strong></p>
        <Link to="/sarpanches" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#B84A39]"><ArrowLeft className="h-4 w-4" /> Back to Sarpanch roll</Link>
      </div>
    </div>
  );

  if (!authReady) return <div className="min-h-[70vh] bg-[#FAF7F2] p-12 text-center text-sm text-stone-500">Connecting securely to Firebase…</div>;

  if (!user) return (
    <div className="min-h-[calc(100dvh-80px)] bg-[#FAF7F2] px-4 py-12 text-[#2B2B2B]">
      <div className="mx-auto max-w-md rounded-3xl border border-[#eadfce] bg-white p-7 shadow-[0_18px_55px_rgba(64,45,24,.08)] md:p-9">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f7eadb] text-[#B84A39]"><ShieldCheck className="h-7 w-7" /></div>
        <p className="mt-6 text-xs font-bold tracking-[.18em] text-[#B84A39]">GANGUDUPALLI • ADMIN</p>
        <h1 className="mt-2 text-2xl font-bold">{authMode === 'login' ? 'Administrator sign in' : 'Create first admin account'}</h1>
        <p className="mt-2 text-sm leading-6 text-stone-500">Access is restricted to the verified administrator email address.</p>
        <form onSubmit={signIn} className="mt-7 space-y-4">
          <label className="block text-sm font-semibold text-stone-700">Administrator email
            <input className={inputClass + ' mt-2'} type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required />
          </label>
          <label className="block text-sm font-semibold text-stone-700">Password
            <input className={inputClass + ' mt-2'} type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={6} autoComplete={authMode === 'login' ? 'current-password' : 'new-password'} required />
          </label>
          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          {authMessage && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{authMessage}</p>}
          <button className={primaryButton + ' w-full'} type="submit">{authMode === 'login' ? 'Sign in securely' : 'Create admin account'}<ChevronRight className="h-4 w-4" /></button>
        </form>
        <button type="button" onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setError(''); setAuthMessage(''); }} className="mt-4 w-full py-2 text-sm font-semibold text-[#9b4638]">
          {authMode === 'login' ? 'First time? Create the admin account' : 'Already registered? Sign in'}
        </button>
        <p className="mt-5 border-t border-stone-100 pt-5 text-xs leading-5 text-stone-400">Only {ADMIN_EMAIL} is permitted by the Firestore security rules. Public visitors cannot edit Panchayat records.</p>
      </div>
    </div>
  );

  if (user.email?.toLowerCase() !== ADMIN_EMAIL || !user.emailVerified) return (
    <div className="min-h-[70vh] bg-[#FAF7F2] px-4 py-14">
      <div className="mx-auto max-w-lg rounded-3xl border border-amber-200 bg-white p-8 text-center shadow-sm">
        <ShieldCheck className="mx-auto h-10 w-10 text-amber-700" />
        <h1 className="mt-4 text-xl font-bold text-stone-800">{user.emailVerified ? 'This account is not an administrator' : 'Verify your administrator email'}</h1>
        <p className="mt-2 text-sm leading-6 text-stone-600">Signed in as {user.email}. Only the verified allowlisted account can access the dashboard.</p>
        {!user.emailVerified && <div className="mt-5 flex justify-center gap-2"><button className={secondaryButton} onClick={resendVerification}>Resend verification</button><button className={primaryButton} onClick={refreshVerification}><RefreshCw className="h-4 w-4" /> I verified my email</button></div>}
        <button className="mt-5 text-sm font-semibold text-[#B84A39]" onClick={logout}>Sign out</button>
      </div>
    </div>
  );

  const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'records', label: 'Sarpanch records', icon: BookOpen },
    { id: 'navigation', label: 'Navigation', icon: Link2 },
    { id: 'whatsnew', label: "What's new", icon: Megaphone },
    { id: 'analytics', label: 'Visitors', icon: BarChart3 },
    { id: 'audit', label: 'Audit log', icon: FileText }
  ];

  return (
    <div className="min-h-[calc(100dvh-80px)] bg-[#F7F3EC] text-[#2B2B2B]">
      <div className="mx-auto max-w-7xl px-4 py-7 md:px-7 md:py-10">
        <header className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div><p className="text-xs font-bold tracking-[.18em] text-[#B84A39]">GANGUDUPALLI GRAM PANCHAYAT</p><h1 className="mt-1 text-2xl font-bold md:text-3xl">Administration dashboard</h1><p className="mt-1 text-sm text-stone-500">Manage public records, navigation and site analytics</p></div>
          <div className="flex items-center gap-2"><span className="hidden text-xs text-stone-500 sm:inline">{user.email}</span><button className={secondaryButton} onClick={() => void refresh()} disabled={loading}><RefreshCw className={'h-4 w-4 ' + (loading ? 'animate-spin' : '')} /> Refresh</button><button className={secondaryButton} onClick={logout}><LogOut className="h-4 w-4" /> Sign out</button></div>
        </header>

        <nav className="mb-6 flex gap-2 overflow-x-auto rounded-2xl border border-[#e8dfd2] bg-white p-2" aria-label="Admin sections">
          {tabs.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => setTab(id)} className={'inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition ' + (tab === id ? 'bg-[#B84A39] text-white' : 'text-stone-600 hover:bg-stone-100')}><Icon className="h-4 w-4" />{label}</button>)}
        </nav>

        {error && <div role="alert" className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"><span>{error}</span><button onClick={() => setError('')} aria-label="Dismiss error"><X className="h-4 w-4" /></button></div>}
        {authMessage && <div role="status" className="mb-5 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{authMessage}</div>}

        {tab === 'overview' && <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map(({ label, value, icon: Icon }) => <article key={label} className="rounded-2xl border border-[#e8dfd2] bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><span className="text-xs font-semibold text-stone-500">{label}</span><Icon className="h-5 w-5 text-[#B84A39]" /></div><p className="mt-3 text-3xl font-bold tabular-nums">{value}</p></article>)}
          </div>
          <div className="mt-5 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
            <section className="rounded-2xl border border-[#e8dfd2] bg-white p-5"><div className="flex items-center justify-between"><h2 className="font-bold">Recent changes</h2><button className="text-xs font-semibold text-[#B84A39]" onClick={() => setTab('audit')}>View audit log</button></div>{audits.length ? <ul className="mt-4 divide-y divide-stone-100">{audits.slice(0,5).map((entry) => <li key={entry.id} className="flex justify-between gap-3 py-3 text-sm"><div><p className="font-semibold">{entry.action} · {entry.entity}</p><p className="mt-1 text-xs text-stone-500">{entry.actor} · {entry.entityId}</p></div><time className="shrink-0 text-xs text-stone-400">{formatDate(entry.createdAt)}</time></li>)}</ul> : <p className="mt-4 text-sm text-stone-500">No changes recorded yet.</p>}</section>
            <section className="rounded-2xl border border-[#e8dfd2] bg-white p-5"><h2 className="font-bold">Getting started</h2><p className="mt-2 text-sm leading-6 text-stone-500">Publish the six supplied historical entries, then verify each name, term and supporting source with Panchayat records.</p>{records.length === 0 && <button className={primaryButton + ' mt-4 w-full'} onClick={seedRecords} disabled={loading}><Plus className="h-4 w-4" /> Publish six starter records</button>}<div className="mt-4 rounded-xl bg-[#f7f1e7] p-3 text-xs leading-5 text-stone-600">Admin account: {ADMIN_EMAIL}<br/>Email verification: enabled<br/>Public write access: restricted by Firestore rules</div></section>
          </div>
        </>}

        {tab === 'records' && <section className="rounded-2xl border border-[#e8dfd2] bg-white p-5">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><h2 className="text-lg font-bold">Sarpanch records</h2><p className="text-sm text-stone-500">Publish and maintain the historical roll of honour.</p></div><div className="flex gap-2">{records.length === 0 && <button className={secondaryButton} onClick={seedRecords} disabled={loading}>Import six defaults</button>}<button className={primaryButton} onClick={openNewRecord}><Plus className="h-4 w-4" /> Add record</button></div></div>
          <div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><thead className="bg-[#f7f1e7] text-xs uppercase tracking-wide text-stone-500"><tr><th className="p-3">Year</th><th className="p-3">Sarpanch</th><th className="p-3">Reservation</th><th className="p-3">Milestones</th><th className="p-3 text-right">Actions</th></tr></thead><tbody className="divide-y divide-stone-100">{records.map((record) => <tr key={record.id}><td className="p-3 font-bold text-[#B84A39]">{record.year}</td><td className="p-3 font-semibold">{record.name}</td><td className="p-3 text-stone-500">{record.reservationCategory || 'Not verified'}</td><td className="p-3 text-stone-500">{record.milestones.length}</td><td className="p-3"><div className="flex justify-end gap-2"><button className={secondaryButton} onClick={() => openEditRecord(record)} aria-label={'Edit ' + record.name}><Edit3 className="h-4 w-4" /></button><button className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-red-200 text-red-700 hover:bg-red-50" onClick={() => void deleteRecord(record)} aria-label={'Delete ' + record.name}><Trash2 className="h-4 w-4" /></button></div></td></tr>)}</tbody></table></div>
        </section>}

        {tab === 'navigation' && <section className="rounded-2xl border border-[#e8dfd2] bg-white p-5"><div className="mb-5 flex items-center justify-between"><div><h2 className="text-lg font-bold">Public navigation manager</h2><p className="text-sm text-stone-500">Manage labels, routes, visibility and order across desktop and mobile navigation.</p></div><button className={primaryButton} onClick={openNewNav}><Plus className="h-4 w-4" /> Add link</button></div><div className="space-y-3">{navigation.map((item) => <div key={item.id} className="flex flex-col justify-between gap-3 rounded-xl border border-stone-200 p-4 sm:flex-row sm:items-center"><div><div className="flex items-center gap-2"><span className="font-semibold">{item.labelEn}</span><span className="text-sm text-stone-500">/ {item.labelTe}</span><span className={'rounded-full px-2 py-0.5 text-[10px] font-bold ' + (item.enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-500')}>{item.enabled ? 'VISIBLE' : 'HIDDEN'}</span></div><p className="mt-1 text-xs text-stone-500">{item.to} · {item.icon} · Order {item.order}</p></div><div className="flex gap-2"><button className={secondaryButton} onClick={() => openEditNav(item)}><Edit3 className="h-4 w-4" /> Edit</button><button className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-red-200 text-red-700 hover:bg-red-50" onClick={() => void deleteNav(item)} aria-label={'Delete ' + item.labelEn}><Trash2 className="h-4 w-4" /></button></div></div>)}</div></section>}

        {tab === 'whatsnew' && <section className="rounded-2xl border border-[#e8dfd2] bg-white p-5"><div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><h2 className="text-lg font-bold">What's new manager</h2><p className="text-sm text-stone-500">Publish bilingual announcements as a scrolling ticker or a dialog popup.</p></div><button className={primaryButton} onClick={openNewWhatsNew}><Plus className="h-4 w-4" /> Add announcement</button></div>{whatsNew.length ? <div className="space-y-3">{whatsNew.map((item) => <article key={item.id} className="flex flex-col justify-between gap-3 rounded-xl border border-stone-200 p-4 sm:flex-row sm:items-center"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><strong>{item.titleEn}</strong><span className="text-sm text-stone-500">{item.titleTe}</span><span className="rounded-full bg-amber-50 px-2 py-1 text-[10px] font-bold uppercase text-amber-800">{item.displayType === 'ticker' ? 'Scrolling ticker' : 'Dialog popup'}</span><span className={'rounded-full px-2 py-1 text-[10px] font-bold ' + (item.enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-500')}>{item.enabled ? 'PUBLISHED' : 'HIDDEN'}</span></div><p className="mt-2 text-sm text-stone-600">{item.messageEn}</p><p className="mt-1 text-sm text-stone-500">{item.messageTe}</p></div><div className="flex shrink-0 gap-2"><button className={secondaryButton} onClick={() => openEditWhatsNew(item)}><Edit3 className="h-4 w-4" /> Edit</button><button className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-red-200 text-red-700 hover:bg-red-50" onClick={() => void deleteWhatsNew(item)} aria-label={'Delete ' + item.titleEn}><Trash2 className="h-4 w-4" /></button></div></article>)}</div> : <div className="rounded-xl border border-dashed border-stone-300 p-8 text-center text-sm text-stone-500">No announcements yet. Add one to display it on the public website.</div>}</section>}

        {tab === 'analytics' && <section className="grid gap-5 lg:grid-cols-2"><article className="rounded-2xl border border-[#e8dfd2] bg-white p-6"><p className="text-xs font-bold tracking-wider text-[#B84A39]">PUBLIC VISITOR COUNTER</p><p className="mt-3 text-4xl font-bold tabular-nums">{stats.totalVisits.toLocaleString('en-IN')}</p><p className="mt-1 text-sm text-stone-500">Total recorded visits</p><div className="mt-6 border-t border-stone-100 pt-4"><p className="text-xs font-semibold uppercase text-stone-400">Last recorded visit</p><p className="mt-1 flex items-center gap-2 text-sm font-semibold"><Clock3 className="h-4 w-4 text-[#B84A39]" />{formatDate(stats.lastVisit)}</p></div></article><article className="rounded-2xl border border-[#e8dfd2] bg-white p-6"><h3 className="font-bold">Counting policy</h3><ul className="mt-3 space-y-3 text-sm leading-6 text-stone-600"><li>• One count per browser per local calendar day.</li><li>• No IP address, name, email or location is collected.</li><li>• Firestore stores only the aggregate count and latest timestamp.</li><li>• Counts are approximate; client-side deduplication is not bot-proof.</li><li>• A Firestore transaction protects concurrent increments from being overwritten.</li></ul></article></section>}

        {tab === 'audit' && <section className="rounded-2xl border border-[#e8dfd2] bg-white p-5"><h2 className="text-lg font-bold">Audit trail</h2><p className="mb-4 text-sm text-stone-500">Recent administrative changes, including editor and server timestamp.</p>{audits.length ? <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead className="bg-[#f7f1e7] text-xs uppercase text-stone-500"><tr><th className="p-3">Time</th><th className="p-3">Actor</th><th className="p-3">Action</th><th className="p-3">Entity</th><th className="p-3">Record ID</th></tr></thead><tbody className="divide-y divide-stone-100">{audits.map((entry) => <tr key={entry.id}><td className="p-3">{formatDate(entry.createdAt)}</td><td className="p-3">{entry.actor}</td><td className="p-3 font-semibold">{entry.action}</td><td className="p-3">{entry.entity}</td><td className="p-3">{entry.entityId}</td></tr>)}</tbody></table></div> : <p className="mt-4 text-sm text-stone-500">No audit events yet.</p>}</section>}

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-400"><span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-[#3B7A57]" /> Signed in as verified site administrator</span><Link to="/sarpanches" className="font-semibold text-[#B84A39]">View public Sarpanch roll →</Link></footer>
      </div>

      {recordEditor && <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/40 p-0 backdrop-blur-sm sm:items-center sm:p-4"><form onSubmit={submitRecord} className="max-h-[92dvh] w-full max-w-xl space-y-4 overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl"><div className="flex items-center justify-between"><h2 className="text-xl font-bold">{editingId ? 'Edit Sarpanch record' : 'Add Sarpanch record'}</h2><button type="button" onClick={() => setRecordEditor(false)} aria-label="Close"><X className="h-5 w-5" /></button></div><label className="block text-sm font-semibold">Term year<input className={inputClass + ' mt-2'} type="number" min="1900" max="2100" value={recordForm.year} disabled={Boolean(editingId)} onChange={(event) => setRecordForm({ ...recordForm, year: event.target.value })} required /></label><label className="block text-sm font-semibold">Sarpanch name<input className={inputClass + ' mt-2'} value={recordForm.name} onChange={(event) => setRecordForm({ ...recordForm, name: event.target.value })} required maxLength={120} /></label><label className="block text-sm font-semibold">Reservation category <span className="font-normal text-stone-400">(optional, verify before publishing)</span><input className={inputClass + ' mt-2'} value={recordForm.reservationCategory} onChange={(event) => setRecordForm({ ...recordForm, reservationCategory: event.target.value })} maxLength={100} /></label><label className="block text-sm font-semibold">Service milestones <span className="font-normal text-stone-400">(one per line)</span><textarea className={inputClass + ' mt-2 min-h-28 py-3'} value={recordForm.milestones} onChange={(event) => setRecordForm({ ...recordForm, milestones: event.target.value })} maxLength={3000} /></label><div className="flex justify-end gap-2 pt-2"><button type="button" className={secondaryButton} onClick={() => setRecordEditor(false)}>Cancel</button><button className={primaryButton} type="submit" disabled={loading}><Save className="h-4 w-4" /> Save record</button></div></form></div>}

      {whatsNewEditor && <div className="fixed inset-0 z-[75] flex items-end justify-center bg-black/40 p-0 backdrop-blur-sm sm:items-center sm:p-4"><form onSubmit={submitWhatsNew} className="max-h-[94dvh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl"><div className="flex items-center justify-between"><div><h2 className="text-xl font-bold">{whatsNewEditingId ? 'Edit announcement' : 'Add announcement'}</h2><p className="mt-1 text-xs text-stone-500">Public-facing bilingual update</p></div><button type="button" onClick={() => setWhatsNewEditor(false)} aria-label="Close"><X className="h-5 w-5" /></button></div><div className="grid gap-3 sm:grid-cols-2"><label className="block text-sm font-semibold">Title (English)<input className={inputClass + ' mt-2'} value={whatsNewForm.titleEn} onChange={(event) => setWhatsNewForm({ ...whatsNewForm, titleEn: event.target.value })} maxLength={100} required /></label><label className="block text-sm font-semibold">Title (Telugu)<input className={inputClass + ' mt-2'} value={whatsNewForm.titleTe} onChange={(event) => setWhatsNewForm({ ...whatsNewForm, titleTe: event.target.value })} maxLength={100} required /></label><label className="block text-sm font-semibold sm:col-span-2">Message (English)<textarea className={inputClass + ' mt-2 min-h-24 py-3'} value={whatsNewForm.messageEn} onChange={(event) => setWhatsNewForm({ ...whatsNewForm, messageEn: event.target.value })} maxLength={1000} required /></label><label className="block text-sm font-semibold sm:col-span-2">Message (Telugu)<textarea className={inputClass + ' mt-2 min-h-24 py-3'} value={whatsNewForm.messageTe} onChange={(event) => setWhatsNewForm({ ...whatsNewForm, messageTe: event.target.value })} maxLength={1000} required /></label></div><label className="block text-sm font-semibold">Display type<select className={inputClass + ' mt-2'} value={whatsNewForm.displayType} onChange={(event) => setWhatsNewForm({ ...whatsNewForm, displayType: event.target.value as WhatsNewDisplayType })}><option value="ticker">Navigation bar scrolling ticker</option><option value="dialog">Dialog popup</option></select></label><p className="rounded-xl bg-stone-50 p-3 text-xs leading-5 text-stone-500">{whatsNewForm.displayType === 'ticker' ? 'The announcement will scroll in a slim strip below the site navigation.' : 'The announcement will appear as a dismissible dialog once per browser session.'}</p><label className="flex items-center gap-3 text-sm font-semibold"><input type="checkbox" checked={whatsNewForm.enabled} onChange={(event) => setWhatsNewForm({ ...whatsNewForm, enabled: event.target.checked })} className="h-4 w-4 accent-[#B84A39]" /> Publish on public website</label><div className="flex justify-end gap-2 pt-2"><button type="button" className={secondaryButton} onClick={() => setWhatsNewEditor(false)}>Cancel</button><button className={primaryButton} type="submit" disabled={loading}><Save className="h-4 w-4" /> Save announcement</button></div></form></div>}

      {navEditor && <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/40 p-0 backdrop-blur-sm sm:items-center sm:p-4"><form onSubmit={submitNav} className="max-h-[92dvh] w-full max-w-xl space-y-4 overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl"><div className="flex items-center justify-between"><h2 className="text-xl font-bold">{navEditingId ? 'Edit navigation link' : 'Add navigation link'}</h2><button type="button" onClick={() => setNavEditor(false)} aria-label="Close"><X className="h-5 w-5" /></button></div>{!navEditingId && <label className="block text-sm font-semibold">Unique ID<input className={inputClass + ' mt-2'} placeholder="e.g. village-services" value={navForm.id} onChange={(event) => setNavForm({ ...navForm, id: event.target.value })} required /></label>}<label className="block text-sm font-semibold">Internal route<input className={inputClass + ' mt-2'} placeholder="/services" value={navForm.to} onChange={(event) => setNavForm({ ...navForm, to: event.target.value })} required /></label><div className="grid gap-3 sm:grid-cols-2"><label className="block text-sm font-semibold">English label<input className={inputClass + ' mt-2'} value={navForm.labelEn} onChange={(event) => setNavForm({ ...navForm, labelEn: event.target.value })} required /></label><label className="block text-sm font-semibold">Telugu label<input className={inputClass + ' mt-2'} value={navForm.labelTe} onChange={(event) => setNavForm({ ...navForm, labelTe: event.target.value })} required /></label></div><div className="grid gap-3 sm:grid-cols-2"><label className="block text-sm font-semibold">Icon name<input className={inputClass + ' mt-2'} value={navForm.icon} onChange={(event) => setNavForm({ ...navForm, icon: event.target.value })} /></label><label className="block text-sm font-semibold">Display order<input className={inputClass + ' mt-2'} type="number" value={navForm.order} onChange={(event) => setNavForm({ ...navForm, order: event.target.value })} /></label></div><label className="flex items-center gap-3 text-sm font-semibold"><input type="checkbox" checked={navForm.enabled} onChange={(event) => setNavForm({ ...navForm, enabled: event.target.checked })} className="h-4 w-4 accent-[#B84A39]" /> Show in public navigation</label><div className="flex justify-end gap-2 pt-2"><button type="button" className={secondaryButton} onClick={() => setNavEditor(false)}>Cancel</button><button className={primaryButton} type="submit" disabled={loading}><Save className="h-4 w-4" /> Save link</button></div></form></div>}
    </div>
  );
};

export default AdminPage;
