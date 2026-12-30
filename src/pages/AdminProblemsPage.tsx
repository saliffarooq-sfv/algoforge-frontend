import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ExternalLink,
  Eye,
  Loader2,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  createProblem,
  deleteProblem,
  getProblems,
  updateProblem,
} from '../api/problems';
import { DifficultyBadge } from '../components/DifficultyBadge';
import { MarkdownViewer } from '../components/MarkdownViewer';
import type { Difficulty, Problem, TestCase } from '../types/api';

interface ProblemFormState {
  title: string;
  difficulty: Difficulty;
  description: string;
  editorial: string;
  testCases: TestCase[];
}

const EMPTY_FORM: ProblemFormState = {
  title: '',
  difficulty: 'easy',
  description: '',
  editorial: '',
  testCases: [{ input: '', output: '' }],
};

export function AdminProblemsPage() {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProblemFormState>(EMPTY_FORM);
  const [descTab, setDescTab] = useState<'write' | 'preview'>('write');
  const [editorialTab, setEditorialTab] = useState<'write' | 'preview'>('write');

  const fetchList = async () => {
    setLoading(true);
    try {
      const data = await getProblems();
      setProblems(data);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to load problems');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchList();
  }, []);

  const startNew = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setDescTab('write');
    setEditorialTab('write');
  };

  const startEdit = (problem: Problem) => {
    setEditingId(problem._id);
    setForm({
      title: problem.title,
      difficulty: problem.difficulty,
      description: problem.description,
      editorial: problem.editorial ?? '',
      testCases:
        problem.testCases.length > 0
          ? problem.testCases.map((tc) => ({ input: tc.input, output: tc.output }))
          : [{ input: '', output: '' }],
    });
    setDescTab('write');
    setEditorialTab('write');
  };

  const updateTestCase = (idx: number, field: 'input' | 'output', value: string) => {
    setForm((prev) => ({
      ...prev,
      testCases: prev.testCases.map((tc, i) =>
        i === idx ? { ...tc, [field]: value } : tc
      ),
    }));
  };

  const addTestCase = () => {
    setForm((prev) => ({
      ...prev,
      testCases: [...prev.testCases, { input: '', output: '' }],
    }));
  };

  const removeTestCase = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      testCases:
        prev.testCases.length > 1
          ? prev.testCases.filter((_, i) => i !== idx)
          : [{ input: '', output: '' }],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      toast.error('Title and description are required.');
      return;
    }

    const validTestCases = form.testCases.filter(
      (tc) => tc.input.trim() !== '' || tc.output.trim() !== ''
    );
    if (validTestCases.some((tc) => !tc.input.trim() || !tc.output.trim())) {
      toast.error('Each test case needs both input and output.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        difficulty: form.difficulty,
        description: form.description,
        editorial: form.editorial.trim() || undefined,
        testCases: validTestCases,
      };

      if (editingId) {
        const updated = await updateProblem(editingId, payload);
        setProblems((prev) =>
          prev.map((p) => (p._id === updated._id ? updated : p))
        );
        toast.success('Problem updated');
      } else {
        const created = await createProblem(payload);
        setProblems((prev) => [created, ...prev]);
        setEditingId(created._id);
        toast.success('Problem created');
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to save problem');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (problem: Problem) => {
    if (!window.confirm(`Delete "${problem.title}"? This cannot be undone.`)) return;
    try {
      await deleteProblem(problem._id);
      setProblems((prev) => prev.filter((p) => p._id !== problem._id));
      if (editingId === problem._id) startNew();
      toast.success('Problem deleted');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete problem');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100">
            Admin Problem Manager
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Create, edit, and delete AlgoForge problems with live Markdown preview.
          </p>
        </div>

        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400"
        >
          <Plus className="h-4 w-4" />
          New Problem
        </button>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Existing Problems List */}
        <aside className="lg:col-span-4">
          <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/40">
            <div className="border-b border-zinc-800 bg-zinc-900/80 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Existing Problems ({problems.length})
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="h-5 w-5 animate-spin text-emerald-400" />
              </div>
            ) : problems.length === 0 ? (
              <p className="px-4 py-8 text-center text-xs text-zinc-500">
                No problems yet. Create your first one.
              </p>
            ) : (
              <ul className="max-h-[68vh] divide-y divide-zinc-800/70 overflow-y-auto">
                {problems.map((p) => {
                  const selected = editingId === p._id;
                  return (
                    <li
                      key={p._id}
                      className={`flex items-center justify-between gap-2 px-4 py-3 transition ${
                        selected ? 'bg-emerald-500/10' : 'hover:bg-zinc-800/40'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => startEdit(p)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="truncate text-sm font-medium text-zinc-100">
                          {p.title}
                        </div>
                        <div className="mt-1 flex items-center gap-2">
                          <DifficultyBadge difficulty={p.difficulty} />
                          <span className="text-[11px] text-zinc-500">
                            {p.testCases.length} tests
                          </span>
                        </div>
                      </button>

                      <div className="flex shrink-0 items-center gap-1">
                        <Link
                          to={`/problems/${p._id}`}
                          title="Open workspace"
                          className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => startEdit(p)}
                          title="Edit"
                          className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p)}
                          title="Delete"
                          className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>

        {/* Create / Edit Form */}
        <section className="lg:col-span-8">
          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 sm:p-6"
          >
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h2 className="text-base font-semibold text-zinc-100">
                {editingId ? 'Edit Problem' : 'Create New Problem'}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={startNew}
                  className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-200"
                >
                  <X className="h-3.5 w-3.5" />
                  Cancel edit
                </button>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="e.g. Two Sum"
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Difficulty
                </label>
                <select
                  value={form.difficulty}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, difficulty: e.target.value as Difficulty }))
                  }
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-emerald-500"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
            </div>

            {/* Description with Markdown preview */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-medium text-zinc-300">
                  Description (Markdown)
                </label>
                <TabToggle tab={descTab} onChange={setDescTab} />
              </div>
              {descTab === 'write' ? (
                <textarea
                  required
                  rows={8}
                  value={form.description}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, description: e.target.value }))
                  }
                  placeholder="Write the problem statement using Markdown…"
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 p-3 font-mono text-xs leading-relaxed text-zinc-100 placeholder-zinc-500 outline-none focus:border-emerald-500"
                />
              ) : (
                <div className="min-h-[180px] rounded-lg border border-zinc-800 bg-zinc-950 p-4">
                  {form.description.trim() ? (
                    <MarkdownViewer content={form.description} />
                  ) : (
                    <p className="text-xs text-zinc-500">Nothing to preview yet.</p>
                  )}
                </div>
              )}
            </div>

            {/* Editorial with Markdown preview */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-medium text-zinc-300">
                  Editorial (Optional Markdown)
                </label>
                <TabToggle tab={editorialTab} onChange={setEditorialTab} />
              </div>
              {editorialTab === 'write' ? (
                <textarea
                  rows={4}
                  value={form.editorial}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, editorial: e.target.value }))
                  }
                  placeholder="Explain the optimal approach and complexity…"
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 p-3 font-mono text-xs leading-relaxed text-zinc-100 placeholder-zinc-500 outline-none focus:border-emerald-500"
                />
              ) : (
                <div className="min-h-[100px] rounded-lg border border-zinc-800 bg-zinc-950 p-4">
                  {form.editorial.trim() ? (
                    <MarkdownViewer content={form.editorial} />
                  ) : (
                    <p className="text-xs text-zinc-500">Nothing to preview yet.</p>
                  )}
                </div>
              )}
            </div>

            {/* Dynamic Test Cases */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-zinc-300">
                  Test Cases ({form.testCases.length})
                </label>
                <button
                  type="button"
                  onClick={addTestCase}
                  className="inline-flex items-center gap-1 rounded-md border border-zinc-700 bg-zinc-800 px-2.5 py-1 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
                >
                  <Plus className="h-3 w-3" />
                  Add Case
                </button>
              </div>

              <div className="space-y-2.5">
                {form.testCases.map((tc, idx) => (
                  <div
                    key={idx}
                    className="grid gap-2.5 rounded-lg border border-zinc-800 bg-zinc-950/60 p-3 sm:grid-cols-2"
                  >
                    <div>
                      <div className="mb-1 text-[11px] text-zinc-500">
                        Case {idx + 1} Input
                      </div>
                      <textarea
                        rows={2}
                        value={tc.input}
                        onChange={(e) => updateTestCase(idx, 'input', e.target.value)}
                        placeholder="stdin"
                        className="w-full rounded-md border border-zinc-800 bg-zinc-900 p-2 font-mono text-xs text-zinc-100 placeholder-zinc-600 outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div className="flex flex-col">
                      <div className="mb-1 flex items-center justify-between text-[11px] text-zinc-500">
                        <span>Case {idx + 1} Expected Output</span>
                        <button
                          type="button"
                          onClick={() => removeTestCase(idx)}
                          title="Remove test case"
                          className="text-zinc-500 hover:text-rose-400"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={tc.output}
                        onChange={(e) => updateTestCase(idx, 'output', e.target.value)}
                        placeholder="expected stdout"
                        className="w-full rounded-md border border-zinc-800 bg-zinc-900 p-2 font-mono text-xs text-zinc-100 placeholder-zinc-600 outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-zinc-800 pt-4">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {editingId ? 'Save Changes' : 'Create Problem'}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}

function TabToggle({
  tab,
  onChange,
}: {
  tab: 'write' | 'preview';
  onChange: (next: 'write' | 'preview') => void;
}) {
  return (
    <div className="flex items-center rounded-md border border-zinc-800 bg-zinc-950 p-0.5 text-[11px]">
      <button
        type="button"
        onClick={() => onChange('write')}
        className={`rounded px-2 py-0.5 font-medium transition ${
          tab === 'write' ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-400'
        }`}
      >
        Write
      </button>
      <button
        type="button"
        onClick={() => onChange('preview')}
        className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-medium transition ${
          tab === 'preview' ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-400'
        }`}
      >
        <Eye className="h-3 w-3" />
        Preview
      </button>
    </div>
  );
}
