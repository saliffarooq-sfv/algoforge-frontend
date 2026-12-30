import { useState } from 'react';
import { Clock, Terminal } from 'lucide-react';
import type { SubmissionStatus, TestCase } from '../types/api';
import { StatusBadge } from './StatusBadge';

export interface RunResult {
  mode: 'run' | 'submit';
  status: SubmissionStatus;
  output?: string;
  runtimeMs?: number;
  message?: string;
}

interface TestCasePanelProps {
  testCases: TestCase[];
  result: RunResult | null;
  activeTab: 'cases' | 'result';
  onTabChange: (tab: 'cases' | 'result') => void;
}

export function TestCasePanel({
  testCases,
  result,
  activeTab,
  onTabChange,
}: TestCasePanelProps) {
  const [selectedCase, setSelectedCase] = useState(0);
  const currentCase = testCases[selectedCase] ?? testCases[0];

  return (
    <div className="flex h-full flex-col bg-zinc-950">
      <div className="flex h-9 shrink-0 items-center gap-1 border-b border-zinc-800 bg-zinc-900/70 px-3">
        <button
          type="button"
          onClick={() => onTabChange('cases')}
          className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
            activeTab === 'cases'
              ? 'bg-zinc-800 text-zinc-100'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Testcases ({testCases.length})
        </button>
        <button
          type="button"
          onClick={() => onTabChange('result')}
          className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
            activeTab === 'result'
              ? 'bg-zinc-800 text-zinc-100'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Terminal className="h-3 w-3" />
          Result
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {activeTab === 'cases' ? (
          currentCase ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {testCases.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedCase(idx)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                      selectedCase === idx
                        ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                        : 'border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    Case {idx + 1}
                  </button>
                ))}
              </div>

              <div>
                <div className="mb-1 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  Input
                </div>
                <pre className="overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-900 p-2.5 font-mono text-xs text-zinc-200">
                  {currentCase.input}
                </pre>
              </div>

              <div>
                <div className="mb-1 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  Expected Output
                </div>
                <pre className="overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-900 p-2.5 font-mono text-xs text-emerald-300">
                  {currentCase.output}
                </pre>
              </div>
            </div>
          ) : (
            <p className="text-xs text-zinc-500">No sample test cases provided.</p>
          )
        ) : result ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={result.status} />
              <span className="text-xs uppercase tracking-wider text-zinc-500">
                {result.mode === 'run' ? 'Sample Run' : 'Submission'}
              </span>
              {result.runtimeMs !== undefined && (
                <span className="inline-flex items-center gap-1 text-xs tabular-nums text-zinc-400">
                  <Clock className="h-3 w-3" />
                  {result.runtimeMs} ms
                </span>
              )}
            </div>

            {result.message && (
              <p className="text-xs text-zinc-300">{result.message}</p>
            )}

            {result.output !== undefined && (
              <div>
                <div className="mb-1 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  Output
                </div>
                <pre className="overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-900 p-2.5 font-mono text-xs text-zinc-200">
                  {result.output}
                </pre>
              </div>
            )}
          </div>
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-zinc-500">
            Click Run or Submit to see execution output here.
          </div>
        )}
      </div>
    </div>
  );
}
