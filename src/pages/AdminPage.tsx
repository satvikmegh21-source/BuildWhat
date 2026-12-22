import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Link2,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { sanitizeExternalUrl } from '../lib/validation';
import { DIFFICULTIES, MONETIZATIONS, NICHES, SOURCES } from '../types/problem';

type EvidenceStatus = 'verified' | 'unverified' | 'illustrative';

interface AdminSource {
  id: number;
  problem_id: number;
  platform: string;
  source_url: string;
  source_title: string | null;
  original_quote: string | null;
  published_at: string | null;
  verification_status: EvidenceStatus;
  verified_at: string | null;
}

interface AdminProblem {
  id: number;
  problem_code: string;
  title: string;
  description: string;
  niche: string;
  platform: string;
  severity_score: number;
  build_scope: string;
  monetization_estimate: string;
  problem_breakdown: string;
  why_it_matters: string;
  target_audience: string;
  willingness_to_pay: string;
  wtp_basis: 'hypothesis' | 'research_backed';
  wtp_citation_url: string | null;
  suggested_mvp_angle: string;
  evidence_status: EvidenceStatus;
  upvote_count: number;
  source_count: number;
  sources: AdminSource[];
}

interface AdminPageProps {
  onBackToExplorer: () => void;
}

const EMPTY_PROBLEM = {
  title: '',
  description: '',
  niche: NICHES[0] as string,
  platform: SOURCES[0] as string,
  severity_score: 5,
  build_scope: DIFFICULTIES[0] as string,
  monetization_estimate: MONETIZATIONS[0] as string,
  problem_breakdown: '',
  why_it_matters: '',
  target_audience: '',
  willingness_to_pay: '',
  wtp_basis: 'hypothesis' as 'hypothesis' | 'research_backed',
  wtp_citation_url: '',
  suggested_mvp_angle: '',
  evidence_status: 'illustrative' as EvidenceStatus,
};

const EMPTY_SOURCE = {
  platform: SOURCES[0] as string,
  source_url: '',
  source_title: '',
  original_quote: '',
  published_at: '',
  verification_status: 'unverified' as EvidenceStatus,
};

function statusBadgeClass(status: EvidenceStatus): string {
  if (status === 'verified') return 'bg-[#c4f041] border-black text-black';
  if (status === 'unverified') return 'bg-[#f3bd77] border-black/30 text-black';
  return 'bg-[#f0f0f0] border-black/20 text-black/80';
}

export function AdminPage({ onBackToExplorer }: AdminPageProps) {
  const [authState, setAuthState] = useState<'checking' | 'unauthenticated' | 'authenticated'>('checking');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [problems, setProblems] = useState<AdminProblem[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | EvidenceStatus>('all');

  const [editingProblem, setEditingProblem] = useState<AdminProblem | null>(null);
  const [showProblemForm, setShowProblemForm] = useState(false);
  const [problemForm, setProblemForm] = useState(EMPTY_PROBLEM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<AdminProblem | null>(null);

  const [sourceManagerProblem, setSourceManagerProblem] = useState<AdminProblem | null>(null);
  const [sourceForm, setSourceForm] = useState(EMPTY_SOURCE);
  const [editingSourceId, setEditingSourceId] = useState<number | null>(null);
  const [sourceError, setSourceError] = useState('');

  const loadProblems = useCallback(async () => {
    setLoadingList(true);
    setListError('');
    try {
      const res = await fetch('/api/admin/problems', { cache: 'no-store' });
      if (res.status === 401 || res.status === 403) {
        setAuthState('unauthenticated');
        return;
      }
      if (!res.ok) {
        throw new Error('Failed to load problems from server.');
      }
      const data = (await res.json()) as { problems: AdminProblem[] };
      setProblems(data.problems);
      setSourceManagerProblem((prev) =>
        prev ? data.problems.find((p) => p.id === prev.id) ?? null : null
      );
    } catch (err) {
      setListError(err instanceof Error ? err.message : 'Unable to fetch problems.');
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    fetch('/api/admin/auth/session', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { authenticated: false }))
      .then((data: { authenticated?: boolean }) => {
        if (data.authenticated) {
          setAuthState('authenticated');
          void loadProblems();
        } else {
          setAuthState('unauthenticated');
        }
      })
      .catch(() => setAuthState('unauthenticated'));
  }, [loadProblems]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        setAuthError(body.error ?? 'Invalid password.');
        return;
      }
      setPassword('');
      setAuthState('authenticated');
      void loadProblems();
    } catch {
      setAuthError('Unable to reach /api/admin/auth/login.');
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/auth/logout', { method: 'POST' }).catch(() => {});
    setProblems([]);
    setAuthState('unauthenticated');
  };

  const openCreate = () => {
    setEditingProblem(null);
    setProblemForm(EMPTY_PROBLEM);
    setFormError('');
    setShowProblemForm(true);
  };

  const openEdit = (p: AdminProblem) => {
    setEditingProblem(p);
    setProblemForm({
      title: p.title,
      description: p.description,
      niche: p.niche,
      platform: p.platform,
      severity_score: p.severity_score,
      build_scope: p.build_scope,
      monetization_estimate: p.monetization_estimate,
      problem_breakdown: p.problem_breakdown,
      why_it_matters: p.why_it_matters,
      target_audience: p.target_audience,
      willingness_to_pay: p.willingness_to_pay,
      wtp_basis: p.wtp_basis,
      wtp_citation_url: p.wtp_citation_url ?? '',
      suggested_mvp_angle: p.suggested_mvp_angle,
      evidence_status: p.evidence_status,
    });
    setFormError('');
    setShowProblemForm(true);
  };

  const handleSaveProblem = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      const payload = editingProblem
        ? { ...problemForm, id: editingProblem.id, severity_score: Number(problemForm.severity_score) }
        : { ...problemForm, severity_score: Number(problemForm.severity_score) };
      const res = await fetch('/api/admin/problems', {
        method: editingProblem ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setFormError(data.error ?? 'Save failed.');
        return;
      }
      setShowProblemForm(false);
      await loadProblems();
    } catch {
      setFormError('Network error while saving problem.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProblem = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`/api/admin/problems?id=${deleteTarget.id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setDeleteTarget(null);
        await loadProblems();
      }
    } catch {
      setListError('Failed to delete problem.');
    }
  };

  const handleSaveSource = async (e: FormEvent) => {
    e.preventDefault();
    if (!sourceManagerProblem) return;
    setSourceError('');

    const safeUrl = sanitizeExternalUrl(sourceForm.source_url);
    if (!safeUrl) {
      setSourceError('Source URL must start with https:// or http://');
      return;
    }

    try {
      const payload = editingSourceId
        ? { ...sourceForm, id: editingSourceId, source_url: safeUrl }
        : { ...sourceForm, problem_id: sourceManagerProblem.id, source_url: safeUrl };

      const res = await fetch('/api/admin/sources', {
        method: editingSourceId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setSourceError(data.error ?? 'Failed to save source.');
        return;
      }
      setSourceForm(EMPTY_SOURCE);
      setEditingSourceId(null);
      await loadProblems();
    } catch {
      setSourceError('Network error while saving source.');
    }
  };

  const handleDeleteSource = async (sourceId: number) => {
    try {
      const res = await fetch(`/api/admin/sources?id=${sourceId}`, { method: 'DELETE' });
      if (res.ok) await loadProblems();
    } catch {
      setSourceError('Failed to delete source.');
    }
  };

  const filteredProblems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return problems.filter((p) => {
      if (statusFilter !== 'all' && p.evidence_status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.problem_code.toLowerCase().includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.niche.toLowerCase().includes(q)
      );
    });
  }, [problems, search, statusFilter]);

  if (authState === 'checking') {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center text-sm text-black/70">
        Checking admin session...
      </div>
    );
  }

  if (authState === 'unauthenticated') {
    return (
      <div className="mx-auto max-w-md px-4 py-20">
        <button
          type="button"
          onClick={onBackToExplorer}
          className="mb-6 inline-flex h-9 items-center gap-2 rounded-full border border-black/15 bg-white px-4 text-xs font-medium text-black hover:border-black"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Explorer</span>
        </button>

        <form
          onSubmit={handleLogin}
          className="rounded-[24px] border border-black/15 bg-white p-7 shadow-elevated"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#c4f041] text-black border border-black">
            <Lock className="h-4 w-4" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-2xl font-semibold tracking-[-0.02em] text-black">
            BuildWhat Admin
          </h1>
          <p className="mt-1.5 text-sm text-black/65">
            Sign in with your server-configured <code className="font-mono text-xs">ADMIN_PASSWORD_HASH</code> credentials to manage problems and evidence sources.
          </p>

          <div className="mt-5">
            <label htmlFor="admin-password" className="block text-xs font-semibold text-black">
              Admin password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-full border border-black/20 bg-[#f7f7f7] px-4 text-sm text-black focus:border-black focus:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-black"
            />
          </div>

          {authError && (
            <p role="alert" className="mt-3 text-xs font-medium text-red-700">
              {authError}
            </p>
          )}

          <button
            type="submit"
            className="mt-5 inline-flex h-10 w-full items-center justify-center rounded-full bg-black px-5 text-sm font-medium text-white hover:bg-black/85"
          >
            Sign in
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/15 pb-6">
        <div>
          <p className="font-hand text-2xl font-medium text-[#314731]">Neon Postgres CMS</p>
          <h1 className="text-3xl font-semibold tracking-[-0.03em] text-black">
            Problem &amp; Source Manager
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-black px-4 text-xs font-medium text-white hover:bg-black/85"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>New Problem</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-black/20 bg-white px-4 text-xs font-medium text-black hover:border-black"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </div>

      {/* Filter toolbar */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-black/55" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search BW-001, title, niche..."
            className="h-9 w-full rounded-full border border-black/15 bg-white pl-9 pr-4 text-sm text-black focus:border-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-black"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'verified', 'unverified', 'illustrative'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`h-8 rounded-full border px-3 text-xs font-medium capitalize transition-colors ${
                statusFilter === st
                  ? 'border-black bg-[#c4f041] text-black'
                  : 'border-black/15 bg-white text-black/75 hover:border-black'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {listError && (
        <p role="alert" className="mt-4 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
          {listError}
        </p>
      )}

      {/* Problems table */}
      <div className="mt-5 overflow-x-auto rounded-[20px] border border-black/12 bg-white shadow-soft">
        <table className="w-full min-w-[760px] border-collapse text-left text-xs">
          <thead className="border-b border-black/12 bg-[#f7f7f7] font-mono uppercase tracking-[0.04em] text-black/70">
            <tr>
              <th className="px-4 py-3 font-semibold">Code</th>
              <th className="px-4 py-3 font-semibold">Title</th>
              <th className="px-4 py-3 font-semibold">Niche</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Sources</th>
              <th className="px-4 py-3 font-semibold">Votes</th>
              <th className="px-4 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/10 text-black/85">
            {loadingList ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-black/60">
                  Loading problems from Neon...
                </td>
              </tr>
            ) : filteredProblems.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-black/60">
                  No matching problems found.
                </td>
              </tr>
            ) : (
              filteredProblems.map((p) => (
                <tr key={p.id} className="hover:bg-[#fafafa]">
                  <td className="px-4 py-3 font-mono font-semibold text-black">{p.problem_code}</td>
                  <td className="px-4 py-3 max-w-xs truncate font-medium text-black">{p.title}</td>
                  <td className="px-4 py-3">{p.niche}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full border px-2 py-0.5 font-mono text-[10.5px] font-semibold capitalize ${statusBadgeClass(p.evidence_status)}`}>
                      {p.evidence_status}
                    </span>
                  </td>
                  <td className="px-4 py-3 tabular-nums font-mono">{p.source_count}</td>
                  <td className="px-4 py-3 tabular-nums font-mono">{p.upvote_count}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSourceManagerProblem(p);
                          setSourceForm(EMPTY_SOURCE);
                          setEditingSourceId(null);
                          setSourceError('');
                        }}
                        className="inline-flex h-8 items-center gap-1 rounded-full border border-black/15 bg-white px-2.5 text-[11px] font-medium hover:border-black"
                      >
                        <Link2 className="h-3 w-3" aria-hidden="true" />
                        <span>Sources</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        aria-label={`Edit ${p.problem_code}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/15 bg-white hover:border-black"
                      >
                        <Pencil className="h-3 w-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(p)}
                        aria-label={`Delete ${p.problem_code}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/15 bg-white text-red-700 hover:border-red-600"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Problem Modal */}
      {showProblemForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
          <form
            onSubmit={handleSaveProblem}
            className="custom-scrollbar max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[24px] border border-black/15 bg-white p-6 shadow-elevated"
          >
            <div className="flex items-center justify-between border-b border-black/12 pb-3">
              <h2 className="text-lg font-semibold text-black">
                {editingProblem ? `Edit ${editingProblem.problem_code}` : 'Create New Problem (auto-codes BW-xxx)'}
              </h2>
              <button
                type="button"
                onClick={() => setShowProblemForm(false)}
                aria-label="Close form"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/15 hover:border-black"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
              <label className="sm:col-span-2 block">
                <span className="font-semibold text-black">Title</span>
                <input
                  required
                  value={problemForm.title}
                  onChange={(e) => setProblemForm({ ...problemForm, title: e.target.value })}
                  className="mt-1 h-9 w-full rounded-lg border border-black/20 px-3 text-sm"
                />
              </label>

              <label className="sm:col-span-2 block">
                <span className="font-semibold text-black">Short description</span>
                <textarea
                  required
                  rows={2}
                  value={problemForm.description}
                  onChange={(e) => setProblemForm({ ...problemForm, description: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-black/20 p-2.5 text-sm"
                />
              </label>

              <label className="block">
                <span className="font-semibold text-black">Niche</span>
                <select
                  value={problemForm.niche}
                  onChange={(e) => setProblemForm({ ...problemForm, niche: e.target.value })}
                  className="mt-1 h-9 w-full rounded-lg border border-black/20 bg-white px-2.5 text-sm"
                >
                  {NICHES.map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="font-semibold text-black">Primary platform</span>
                <select
                  value={problemForm.platform}
                  onChange={(e) => setProblemForm({ ...problemForm, platform: e.target.value })}
                  className="mt-1 h-9 w-full rounded-lg border border-black/20 bg-white px-2.5 text-sm"
                >
                  {SOURCES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="font-semibold text-black">Estimated severity (1–10)</span>
                <input
                  type="number"
                  min={1}
                  max={10}
                  required
                  value={problemForm.severity_score}
                  onChange={(e) => setProblemForm({ ...problemForm, severity_score: Number(e.target.value) })}
                  className="mt-1 h-9 w-full rounded-lg border border-black/20 px-3 text-sm"
                />
              </label>

              <label className="block">
                <span className="font-semibold text-black">Build scope</span>
                <select
                  value={problemForm.build_scope}
                  onChange={(e) => setProblemForm({ ...problemForm, build_scope: e.target.value })}
                  className="mt-1 h-9 w-full rounded-lg border border-black/20 bg-white px-2.5 text-sm"
                >
                  {DIFFICULTIES.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="font-semibold text-black">Monetization estimate</span>
                <select
                  value={problemForm.monetization_estimate}
                  onChange={(e) => setProblemForm({ ...problemForm, monetization_estimate: e.target.value })}
                  className="mt-1 h-9 w-full rounded-lg border border-black/20 bg-white px-2.5 text-sm"
                >
                  {MONETIZATIONS.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="font-semibold text-black">Evidence status</span>
                <select
                  value={problemForm.evidence_status}
                  onChange={(e) => setProblemForm({ ...problemForm, evidence_status: e.target.value as EvidenceStatus })}
                  className="mt-1 h-9 w-full rounded-lg border border-black/20 bg-white px-2.5 text-sm"
                >
                  <option value="illustrative">illustrative</option>
                  <option value="unverified">unverified</option>
                  <option value="verified">verified</option>
                </select>
              </label>

              <label className="sm:col-span-2 block">
                <span className="font-semibold text-black">Problem breakdown</span>
                <textarea
                  required
                  rows={3}
                  value={problemForm.problem_breakdown}
                  onChange={(e) => setProblemForm({ ...problemForm, problem_breakdown: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-black/20 p-2.5 text-sm"
                />
              </label>

              <label className="sm:col-span-2 block">
                <span className="font-semibold text-black">Why it matters</span>
                <textarea
                  required
                  rows={2}
                  value={problemForm.why_it_matters}
                  onChange={(e) => setProblemForm({ ...problemForm, why_it_matters: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-black/20 p-2.5 text-sm"
                />
              </label>

              <label className="block">
                <span className="font-semibold text-black">Target audience</span>
                <input
                  required
                  value={problemForm.target_audience}
                  onChange={(e) => setProblemForm({ ...problemForm, target_audience: e.target.value })}
                  className="mt-1 h-9 w-full rounded-lg border border-black/20 px-3 text-sm"
                />
              </label>

              <label className="block">
                <span className="font-semibold text-black">Est. willingness to pay</span>
                <input
                  required
                  value={problemForm.willingness_to_pay}
                  onChange={(e) => setProblemForm({ ...problemForm, willingness_to_pay: e.target.value })}
                  className="mt-1 h-9 w-full rounded-lg border border-black/20 px-3 text-sm"
                />
              </label>

              <label className="sm:col-span-2 block">
                <span className="font-semibold text-black">Suggested MVP angle</span>
                <textarea
                  required
                  rows={2}
                  value={problemForm.suggested_mvp_angle}
                  onChange={(e) => setProblemForm({ ...problemForm, suggested_mvp_angle: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-black/20 p-2.5 text-sm"
                />
              </label>
            </div>

            {formError && (
              <p role="alert" className="mt-3 text-xs font-medium text-red-700">
                {formError}
              </p>
            )}

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowProblemForm(false)}
                className="h-9 rounded-full border border-black/20 px-4 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="h-9 rounded-full bg-black px-5 text-xs font-medium text-white hover:bg-black/85 disabled:opacity-60"
              >
                {saving ? 'Saving...' : editingProblem ? 'Update Problem' : 'Create Problem'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-[20px] border border-black/15 bg-white p-6 shadow-elevated">
            <h2 className="text-lg font-semibold text-black">Delete {deleteTarget.problem_code}?</h2>
            <p className="mt-2 text-sm text-black/70">
              This permanently removes <strong>{deleteTarget.title}</strong> and cascades deletion
              to all {deleteTarget.source_count} linked evidence sources.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="h-9 rounded-full border border-black/20 px-4 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteProblem}
                className="h-9 rounded-full bg-red-700 px-4 text-xs font-medium text-white hover:bg-red-800"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Per-Problem Evidence Source Manager Drawer */}
      {sourceManagerProblem && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-[2px]">
          <aside className="flex h-full w-full max-w-xl flex-col border-l border-black/15 bg-white shadow-drawer">
            <div className="flex items-center justify-between border-b border-black/12 bg-[#c4f041] px-6 py-4">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase text-black/75">
                  {sourceManagerProblem.problem_code} · {sourceManagerProblem.source_count} sources
                </p>
                <h2 className="text-base font-semibold text-black">Evidence Sources</h2>
              </div>
              <button
                type="button"
                onClick={() => setSourceManagerProblem(null)}
                aria-label="Close source manager"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/25 bg-white text-black hover:bg-black hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="custom-scrollbar flex-1 space-y-5 overflow-y-auto p-6">
              {sourceManagerProblem.sources.length === 0 ? (
                <p className="rounded-xl border border-dashed border-black/20 bg-[#f7f7f7] p-4 text-xs text-black/65">
                  No sources attached yet. Add a verified public URL below.
                </p>
              ) : (
                <div className="space-y-3">
                  {sourceManagerProblem.sources.map((s) => (
                    <div key={s.id} className="rounded-[14px] border border-black/12 bg-[#fafafa] p-4 text-xs">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold capitalize ${statusBadgeClass(s.verification_status)}`}>
                            {s.verification_status === 'verified' && <CheckCircle2 className="h-3 w-3" aria-hidden="true" />}
                            {s.verification_status}
                          </span>
                          <p className="mt-1.5 font-semibold text-black">{s.platform}</p>
                          {s.source_title && <p className="text-black/75">{s.source_title}</p>}
                          <a
                            href={sanitizeExternalUrl(s.source_url) ?? '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex items-center gap-1 break-all font-mono text-[11px] text-black underline"
                          >
                            <span>{s.source_url}</span>
                            <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                          </a>
                          {s.original_quote && (
                            <p className="mt-2 italic text-black/80">“{s.original_quote}”</p>
                          )}
                        </div>
                        <div className="flex shrink-0 gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSourceId(s.id);
                              setSourceForm({
                                platform: s.platform,
                                source_url: s.source_url,
                                source_title: s.source_title ?? '',
                                original_quote: s.original_quote ?? '',
                                published_at: s.published_at ? s.published_at.slice(0, 10) : '',
                                verification_status: s.verification_status,
                              });
                            }}
                            aria-label="Edit source"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-black/15 bg-white hover:border-black"
                          >
                            <Pencil className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSource(s.id)}
                            aria-label="Delete source"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-black/15 bg-white text-red-700 hover:border-red-600"
                          >
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleSaveSource} className="space-y-3 border-t border-black/12 pt-5 text-xs">
                <h3 className="text-sm font-semibold text-black">
                  {editingSourceId ? 'Edit source' : 'Add evidence source'}
                </h3>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="font-semibold text-black">Platform</span>
                    <select
                      value={sourceForm.platform}
                      onChange={(e) => setSourceForm({ ...sourceForm, platform: e.target.value })}
                      className="mt-1 h-9 w-full rounded-lg border border-black/20 bg-white px-2.5 text-sm"
                    >
                      {SOURCES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="font-semibold text-black">Verification status</span>
                    <select
                      value={sourceForm.verification_status}
                      onChange={(e) => setSourceForm({ ...sourceForm, verification_status: e.target.value as EvidenceStatus })}
                      className="mt-1 h-9 w-full rounded-lg border border-black/20 bg-white px-2.5 text-sm"
                    >
                      <option value="unverified">unverified</option>
                      <option value="verified">verified</option>
                      <option value="illustrative">illustrative</option>
                    </select>
                  </label>
                </div>

                <label className="block">
                  <span className="font-semibold text-black">Source URL (https:// or http://)</span>
                  <input
                    required
                    type="url"
                    placeholder="https://news.ycombinator.com/item?id=..."
                    value={sourceForm.source_url}
                    onChange={(e) => setSourceForm({ ...sourceForm, source_url: e.target.value })}
                    className="mt-1 h-9 w-full rounded-lg border border-black/20 px-3 text-sm"
                  />
                </label>

                <label className="block">
                  <span className="font-semibold text-black">Source title (optional)</span>
                  <input
                    value={sourceForm.source_title}
                    onChange={(e) => setSourceForm({ ...sourceForm, source_title: e.target.value })}
                    className="mt-1 h-9 w-full rounded-lg border border-black/20 px-3 text-sm"
                  />
                </label>

                <label className="block">
                  <span className="font-semibold text-black">Original publication date (optional)</span>
                  <input
                    type="date"
                    value={sourceForm.published_at}
                    onChange={(e) => setSourceForm({ ...sourceForm, published_at: e.target.value })}
                    className="mt-1 h-9 w-full rounded-lg border border-black/20 px-3 text-sm"
                  />
                </label>

                <label className="block">
                  <span className="font-semibold text-black">Verbatim original quote (optional)</span>
                  <textarea
                    rows={3}
                    value={sourceForm.original_quote}
                    onChange={(e) => setSourceForm({ ...sourceForm, original_quote: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-black/20 p-2.5 text-sm"
                  />
                </label>

                {sourceError && (
                  <p role="alert" className="font-medium text-red-700">{sourceError}</p>
                )}

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="h-9 rounded-full bg-black px-4 font-medium text-white hover:bg-black/85"
                  >
                    {editingSourceId ? 'Update Source' : 'Add Source'}
                  </button>
                  {editingSourceId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSourceId(null);
                        setSourceForm(EMPTY_SOURCE);
                      }}
                      className="h-9 rounded-full border border-black/20 px-4 font-medium"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
