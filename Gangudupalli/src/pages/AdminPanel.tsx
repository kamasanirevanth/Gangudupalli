import React, { useEffect, useState } from 'react';
import {
  ArrowDown, ArrowUp, Download, Eye, EyeOff, LogOut,
  Plus, Save, ShieldCheck, Trash2
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEFAULT_NAV_CONFIG, useNavConfig } from '../context/NavConfigContext';
import { getAuthClient, isFirebaseConfigured } from '../lib/firebase';
import { DynamicNavItem, NavIconKey, NavItemType, SiteNavConfig } from '../types/panchayat';

const ICON_OPTIONS: { value: NavIconKey; label: string }[] = [
  { value: 'megaphone', label: 'Announcement (Megaphone)' },
  { value: 'file', label: 'Notice / Document' },
  { value: 'info', label: 'Information' },
  { value: 'calendar', label: 'Events / Calendar' },
  { value: 'phone', label: 'Helpline / Phone' },
  { value: 'link', label: 'External Link' },
  { value: 'rupee', label: 'Funds (₹)' },
  { value: 'building', label: 'Secretariat' },
  { value: 'users', label: 'Leaders' },
  { value: 'landmark', label: 'Village Heritage' },
  { value: 'scroll', label: 'History / Scroll' }
];

const ALLOWED_ADMINS = (import.meta.env.VITE_ADMIN_EMAILS || '')
  .split(',')
  .map((e: string) => e.trim().toLowerCase())
  .filter(Boolean);

export const AdminPanel: React.FC = () => {
  const { showToast } = useApp();
  const { config, saveConfig, refreshConfig } = useNavConfig();

  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [draft, setDraft] = useState<SiteNavConfig>(config);
  const [saving, setSaving] = useState(false);

  // New item form state
  const [newLabelTe, setNewLabelTe] = useState('');
  const [newLabelEn, setNewLabelEn] = useState('');
  const [newType, setNewType] = useState<NavItemType>('info');
  const [newIcon, setNewIcon] = useState<NavIconKey>('megaphone');
  const [newTarget, setNewTarget] = useState('');
  const [newBodyTe, setNewBodyTe] = useState('');
  const [newBodyEn, setNewBodyEn] = useState('');

  useEffect(() => {
    setDraft(config);
  }, [config]);

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    let unsub: (() => void) | undefined;

    (async () => {
      const auth = await getAuthClient();
      if (!auth) return;
      const { onAuthStateChanged } = await import('firebase/auth');
      unsub = onAuthStateChanged(auth, (u) => {
        setUserEmail(u?.email ?? null);
        setAuthReady(true);
      });
    })();

    return () => unsub?.();
  }, []);

  const isAuthorized =
    !isFirebaseConfigured ||
    (Boolean(userEmail) &&
      (ALLOWED_ADMINS.length === 0 || ALLOWED_ADMINS.includes(userEmail!.toLowerCase())));

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const auth = await getAuthClient();
      if (!auth) return;
      const { signInWithEmailAndPassword } = await import('firebase/auth');
      await signInWithEmailAndPassword(auth, email.trim(), password);
      showToast('Signed in to Panchayat Admin');
    } catch {
      setAuthError('Invalid credentials or unauthorized admin account.');
    }
  };

  const handleLogout = async () => {
    const auth = await getAuthClient();
    if (!auth) return;
    const { signOut } = await import('firebase/auth');
    await signOut(auth);
    showToast('Signed out');
  };

  const addNavItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabelTe.trim() || !newLabelEn.trim()) return;

    const slug = (newTarget.trim() || newLabelEn)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const to =
      newType === 'info'
        ? `/info/${slug || Date.now()}`
        : newTarget.trim() || '/';

    const item: DynamicNavItem = {
      id: `nav-${Date.now()}`,
      to,
      type: newType,
      icon: newIcon,
      labelTe: newLabelTe.trim(),
      labelEn: newLabelEn.trim(),
      visible: true,
      order: draft.items.length,
      ...(newType === 'info'
        ? {
            pageTitleTe: newLabelTe.trim(),
            pageTitleEn: newLabelEn.trim(),
            pageBodyTe: newBodyTe.trim(),
            pageBodyEn: newBodyEn.trim()
          }
        : {})
    };

    setDraft((prev) => ({ ...prev, items: [...prev.items, item] }));
    setNewLabelTe('');
    setNewLabelEn('');
    setNewTarget('');
    setNewBodyTe('');
    setNewBodyEn('');
    showToast('Added to draft — click Publish Changes to save');
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= draft.items.length) return;
    const copy = [...draft.items];
    [copy[index], copy[targetIdx]] = [copy[targetIdx], copy[index]];
    setDraft((prev) => ({ ...prev, items: copy }));
  };

  const toggleVisibility = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, visible: !item.visible } : item
      )
    }));
  };

  const deleteItem = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id)
    }));
  };

  const handlePublish = async () => {
    setSaving(true);
    try {
      const target = await saveConfig(draft);
      showToast(
        target === 'firestore'
          ? 'Published live (1 Firestore write)'
          : 'Saved locally (export JSON for static CDN deploy)'
      );
    } catch {
      showToast('Save failed — check Firestore security rules');
    } finally {
      setSaving(false);
    }
  };

  const exportStaticJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nav_config.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded nav_config.json (place in public/data/)');
  };

  if (!authReady) {
    return <div className="p-10 text-center text-sm">Verifying admin session...</div>;
  }

  if (isFirebaseConfigured && !isAuthorized) {
    return (
      <section className="mx-auto max-w-md px-4 py-12">
        <form
          onSubmit={handleLogin}
          className="space-y-4 rounded-2xl border border-amber-200 bg-white p-6 shadow-md dark:border-stone-800 dark:bg-stone-900"
        >
          <div className="flex items-center gap-2 text-[#7C2D12] dark:text-amber-300">
            <ShieldCheck className="h-6 w-6" />
            <h2 className="font-heritage text-xl font-bold">Panchayat Admin Login</h2>
          </div>
          {authError && <p className="rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700">{authError}</p>}
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Admin Email"
            className="min-h-[44px] w-full rounded-xl border border-stone-300 px-3 text-sm dark:border-stone-700 dark:bg-stone-800"
          />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="min-h-[44px] w-full rounded-xl border border-stone-300 px-3 text-sm dark:border-stone-700 dark:bg-stone-800"
          />
          <button
            type="submit"
            className="min-h-[44px] w-full rounded-xl bg-[#7C2D12] font-bold text-white hover:bg-[#9A3412]"
          >
            Sign In
          </button>
        </form>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-5xl space-y-6 px-4 py-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-white p-5 shadow-xs dark:border-stone-800 dark:bg-stone-900">
        <div>
          <h2 className="font-heritage text-2xl font-bold text-[#7C2D12] dark:text-amber-300">
            Dynamic Nav Bar Admin Panel
          </h2>
          <p className="text-xs text-stone-500">
            {isFirebaseConfigured
              ? `Connected to Firestore (Single-Doc Mode • Signed in as ${userEmail})`
              : 'Local Preview Mode — add VITE_FIREBASE_* env vars or Export nav_config.json for zero-cost static CDN'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportStaticJson}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-amber-300 px-3 text-xs font-bold text-amber-900 dark:text-amber-200"
          >
            <Download className="h-4 w-4" /> Export JSON
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handlePublish}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-emerald-700 px-4 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            <Save className="h-4 w-4" /> {saving ? 'Publishing...' : 'Publish Changes'}
          </button>
          {isFirebaseConfigured && (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-stone-200 px-3 text-xs font-bold text-stone-800 dark:bg-stone-800 dark:text-stone-200"
            >
              <LogOut className="h-4 w-4" /> Logout
            </button>
          )}
        </div>
      </div>

      {/* 1. Dynamic Announcement Ribbon */}
      <div className="space-y-3 rounded-2xl border border-amber-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-stone-900 dark:text-white">Top Navbar Announcement Strip</h3>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={draft.announcement.enabled}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  announcement: { ...prev.announcement, enabled: e.target.checked }
                }))
              }
            />
            Show on Nav Bar
          </label>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <input
            value={draft.announcement.textTe}
            onChange={(e) =>
              setDraft((prev) => ({
                ...prev,
                announcement: { ...prev.announcement, textTe: e.target.value }
              }))
            }
            placeholder="తెలుగు ప్రకటన (ఉదా: శుక్రవారం ఉదయం 10 గం.కు గ్రామ సభ)"
            className="min-h-[42px] rounded-xl border border-stone-300 px-3 text-sm dark:border-stone-700 dark:bg-stone-800"
          />
          <input
            value={draft.announcement.textEn}
            onChange={(e) =>
              setDraft((prev) => ({
                ...prev,
                announcement: { ...prev.announcement, textEn: e.target.value }
              }))
            }
            placeholder="English Announcement (e.g., Gram Sabha on Friday at 10 AM)"
            className="min-h-[42px] rounded-xl border border-stone-300 px-3 text-sm dark:border-stone-700 dark:bg-stone-800"
          />
        </div>
        <input
          value={draft.announcement.linkUrl || ''}
          onChange={(e) =>
            setDraft((prev) => ({
              ...prev,
              announcement: { ...prev.announcement, linkUrl: e.target.value }
            }))
          }
          placeholder="Optional click URL (e.g. /info/grama-sabha or https://...)"
          className="min-h-[42px] w-full rounded-xl border border-stone-300 px-3 text-sm dark:border-stone-700 dark:bg-stone-800"
        />
      </div>

      {/* 2. Add New Nav Item + Dynamic Info Page */}
      <form
        onSubmit={addNavItem}
        className="space-y-3 rounded-2xl border border-amber-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900"
      >
        <h3 className="font-bold text-stone-900 dark:text-white">Add Dynamic Nav Bar Item</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            required
            value={newLabelTe}
            onChange={(e) => setNewLabelTe(e.target.value)}
            placeholder="తెలుగు పేరు (ఉదా: ప్రకటనలు)"
            className="min-h-[42px] rounded-xl border border-stone-300 px-3 text-sm dark:border-stone-700 dark:bg-stone-800"
          />
          <input
            required
            value={newLabelEn}
            onChange={(e) => setNewLabelEn(e.target.value)}
            placeholder="English Label (e.g., Notices)"
            className="min-h-[42px] rounded-xl border border-stone-300 px-3 text-sm dark:border-stone-700 dark:bg-stone-800"
          />
          <select
            value={newType}
            onChange={(e) => setNewType(e.target.value as NavItemType)}
            className="min-h-[42px] rounded-xl border border-stone-300 px-3 text-sm dark:border-stone-700 dark:bg-stone-800"
          >
            <option value="info">Dynamic Info Page (/info/...)</option>
            <option value="external">External Link (https://...)</option>
            <option value="builtin">Internal Route (/...)</option>
          </select>
          <select
            value={newIcon}
            onChange={(e) => setNewIcon(e.target.value as NavIconKey)}
            className="min-h-[42px] rounded-xl border border-stone-300 px-3 text-sm dark:border-stone-700 dark:bg-stone-800"
          >
            {ICON_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        <input
          value={newTarget}
          onChange={(e) => setNewTarget(e.target.value)}
          placeholder={
            newType === 'info'
              ? 'Page slug (optional, e.g. grama-sabha)'
              : newType === 'external'
              ? 'https://egramswaraj.gov.in'
              : '/custom-route'
          }
          className="min-h-[42px] w-full rounded-xl border border-stone-300 px-3 text-sm dark:border-stone-700 dark:bg-stone-800"
        />

        {newType === 'info' && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <textarea
              rows={3}
              value={newBodyTe}
              onChange={(e) => setNewBodyTe(e.target.value)}
              placeholder="తెలుగులో పూర్తి సమాచారం..."
              className="rounded-xl border border-stone-300 p-3 text-sm dark:border-stone-700 dark:bg-stone-800"
            />
            <textarea
              rows={3}
              value={newBodyEn}
              onChange={(e) => setNewBodyEn(e.target.value)}
              placeholder="Full page details in English..."
              className="rounded-xl border border-stone-300 p-3 text-sm dark:border-stone-700 dark:bg-stone-800"
            />
          </div>
        )}

        <button
          type="submit"
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-amber-600 px-4 text-xs font-bold text-white hover:bg-amber-700"
        >
          <Plus className="h-4 w-4" /> Add to Nav Bar
        </button>
      </form>

      {/* 3. Reorder / Toggle / Remove Nav Items */}
      <div className="space-y-2 rounded-2xl border border-amber-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-bold text-stone-900 dark:text-white">
            Current Nav Bar Items ({draft.items.length})
          </h3>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => refreshConfig(true)}
              className="text-xs font-semibold text-amber-700 underline"
            >
              Force Sync
            </button>
            <button
              type="button"
              onClick={() => setDraft(DEFAULT_NAV_CONFIG)}
              className="text-xs font-semibold text-stone-500 underline"
            >
              Reset Defaults
            </button>
          </div>
        </div>

        {draft.items.map((item, idx) => (
          <div
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 p-3 dark:border-stone-800"
          >
            <div>
              <p className="text-sm font-bold text-stone-900 dark:text-white">
                {item.labelTe} <span className="font-normal text-stone-500">({item.labelEn})</span>
              </p>
              <p className="font-mono text-xs text-stone-500">
                {item.type.toUpperCase()} • {item.to}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Move up"
                onClick={() => moveItem(idx, -1)}
                className="rounded-lg border p-2 hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Move down"
                onClick={() => moveItem(idx, 1)}
                className="rounded-lg border p-2 hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Toggle visibility"
                onClick={() => toggleVisibility(item.id)}
                className="rounded-lg border p-2 hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800"
              >
                {item.visible ? <Eye className="h-4 w-4 text-emerald-600" /> : <EyeOff className="h-4 w-4 text-stone-400" />}
              </button>
              {item.type !== 'builtin' && (
                <button
                  type="button"
                  aria-label="Delete item"
                  onClick={() => deleteItem(item.id)}
                  className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};