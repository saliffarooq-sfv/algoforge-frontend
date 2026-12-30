import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  ChevronRight,
  Plus,
  Search,
} from 'lucide-react';
import { getProblems } from '../api/problems';
import { DifficultyBadge } from '../components/DifficultyBadge';
import type { Difficulty, Problem } from '../types/api';

type DifficultyFilter = 'all' | Difficulty;

const FILTER_OPTIONS: { value: DifficultyFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];

export function ProblemsPage() {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('all');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    getProblems()
      .then((data) => {
        if (active) setProblems(data);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load problems');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return problems.filter((p) => {
      const matchesDifficulty = difficulty === 'all' || p.difficulty === difficulty;
      const matchesQuery = !q || p.title.toLowerCase().includes(q);
      return matchesDifficulty && matchesQuery;
    });
  }, [problems, query, difficulty]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
            Problems
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Select a problem to open the coding workspace and submit your solution.
          </p>
        </div>

        <Link
          to="/admin/problems"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-sm font-medium text-emerald-300 transition hover:bg-emerald-500/20"
        >
          <Plus className="h-4 w-4" />
          New Problem
        </Link>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search problems by title…"
            className="w-full rounded-lg border border-zinc-800 bg-zinc-900 py-2 pr-3 pl-9 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-emerald-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {FILTER_OPTIONS.map((opt) => {
            const active = difficulty === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setDifficulty(opt.value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-zinc-100 text-zinc-950'
                    : 'border border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/40">
        {loading ? (
          <div className="divide-y divide-zinc-800/80">
            {[1, 2, 3, 4].map((row) => (
              <div key={row} className="flex items-center justify-between px-5 py-4">
                <div className="h-4 w-56 animate-pulse rounded bg-zinc-800" />
                <div className="h-5 w-16 animate-pulse rounded-full bg-zinc-800" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <AlertCircle className="h-8 w-8 text-rose-400" />
            <p className="mt-3 text-sm font-medium text-zinc-200">{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-lg border border-zinc-700 bg-zinc-800 px-3.5 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
            >
              Retry
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-sm font-medium text-zinc-300">No problems match your filter.</p>
            {(query || difficulty !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setDifficulty('all');
                }}
                className="mt-3 text-xs font-medium text-emerald-400 hover:text-emerald-300"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-800 bg-zinc-900/80 text-xs uppercase tracking-wider text-zinc-400">
                <tr>
                  <th className="w-12 px-5 py-3 font-medium">#</th>
                  <th className="px-5 py-3 font-medium">Title</th>
                  <th className="px-5 py-3 font-medium">Difficulty</th>
                  <th className="hidden px-5 py-3 font-medium sm:table-cell">Tests</th>
                  <th className="hidden px-5 py-3 font-medium md:table-cell">Editorial</th>
                  <th className="w-10 px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/70">
                {filtered.map((problem, index) => (
                  <tr
                    key={problem._id}
                    className="group transition hover:bg-zinc-800/40"
                  >
                    <td className="px-5 py-3.5 tabular-nums text-zinc-500">
                      {index + 1}
                    </td>
                    <td className="px-5 py-3.5">
                      <Link
                        to={`/problems/${problem._id}`}
                        className="font-medium text-zinc-100 transition group-hover:text-emerald-400"
                      >
                        {problem.title}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5">
                      <DifficultyBadge difficulty={problem.difficulty} />
                    </td>
                    <td className="hidden px-5 py-3.5 tabular-nums text-zinc-400 sm:table-cell">
                      {problem.testCases.length}
                    </td>
                    <td className="hidden px-5 py-3.5 text-zinc-400 md:table-cell">
                      {problem.editorial ? (
                        <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
                          <BookOpen className="h-3.5 w-3.5" />
                          Available
                        </span>
                      ) : (
                        <span className="text-xs text-zinc-600">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        to={`/problems/${problem._id}`}
                        aria-label={`Solve ${problem.title}`}
                        className="inline-flex text-zinc-500 transition group-hover:translate-x-0.5 group-hover:text-emerald-400"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {!loading && !error && (
        <p className="mt-3 text-right text-xs text-zinc-500">
          Showing {filtered.length} of {problems.length} problems
        </p>
      )}
    </div>
  );
}
