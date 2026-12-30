import Editor from '@monaco-editor/react';
import { RotateCcw } from 'lucide-react';
import { LANGUAGE_OPTIONS } from '../lib/starterCode';
import { useTheme } from '../lib/theme';
import type { SupportedLanguage } from '../types/api';

interface CodeEditorProps {
  language: SupportedLanguage;
  onLanguageChange: (language: SupportedLanguage) => void;
  code: string;
  onCodeChange: (code: string) => void;
  onReset: () => void;
  fontSize: number;
  onFontSizeChange: (size: number) => void;
}

export function CodeEditor({
  language,
  onLanguageChange,
  code,
  onCodeChange,
  onReset,
  fontSize,
  onFontSizeChange,
}: CodeEditorProps) {
  const { theme } = useTheme();
  const activeOption = LANGUAGE_OPTIONS.find((opt) => opt.id === language) ?? LANGUAGE_OPTIONS[0];

  return (
    <div className="flex h-full flex-col bg-zinc-950">
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-zinc-800 bg-zinc-900/70 px-3">
        <div className="flex items-center gap-2">
          <select
            value={language}
            onChange={(e) => onLanguageChange(e.target.value as SupportedLanguage)}
            aria-label="Select language"
            className="rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-xs font-medium text-zinc-100 outline-none focus:border-emerald-500"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}{opt.note ? ` (${opt.note})` : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-md border border-zinc-800 bg-zinc-950 text-[11px] text-zinc-400">
            <button
              type="button"
              onClick={() => onFontSizeChange(Math.max(12, fontSize - 1))}
              className="px-2 py-0.5 hover:text-zinc-100"
              title="Decrease font size"
            >
              A-
            </button>
            <span className="border-x border-zinc-800 px-1.5 tabular-nums text-zinc-300">
              {fontSize}
            </span>
            <button
              type="button"
              onClick={() => onFontSizeChange(Math.min(20, fontSize + 1))}
              className="px-2 py-0.5 hover:text-zinc-100"
              title="Increase font size"
            >
              A+
            </button>
          </div>

          <button
            type="button"
            onClick={onReset}
            title="Reset to starter code"
            className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-950 px-2 py-1 text-[11px] text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-100"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1">
        <Editor
          height="100%"
          language={activeOption.monacoId}
          theme={theme === 'dark' ? 'vs-dark' : 'light'}
          value={code}
          onChange={(val) => onCodeChange(val ?? '')}
          options={{
            fontSize,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 4,
            padding: { top: 12, bottom: 12 },
            fontFamily:
              '"JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
          }}
        />
      </div>
    </div>
  );
}
