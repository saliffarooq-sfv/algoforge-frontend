import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Code2, Moon, Settings2, Sun, User } from 'lucide-react';
import { USE_MOCK } from '../api/client';
import { useTheme } from '../lib/theme';
import { getUserId, setUserId } from '../lib/user';

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const [userId, setLocalUserId] = useState(getUserId);
  const [editingUser, setEditingUser] = useState(false);

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors px-3 py-1.5 rounded-md ${
      isActive
        ? 'bg-zinc-800 text-zinc-100'
        : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'
    }`;

  const saveUser = () => {
    const updated = setUserId(userId);
    setLocalUserId(updated);
    setEditingUser(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight text-zinc-100">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <Code2 className="h-4 w-4" />
            </span>
            <span>
              Algo<span className="text-emerald-400">Forge</span>
            </span>
          </Link>

          <nav className="flex items-center gap-1">
            <NavLink to="/problems" className={navClass}>
              Problems
            </NavLink>
            <NavLink to="/admin/problems" className={navClass}>
              <span className="inline-flex items-center gap-1.5">
                <Settings2 className="h-3.5 w-3.5" />
                Admin
              </span>
            </NavLink>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          {USE_MOCK && (
            <span className="hidden rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-300 sm:inline-flex">
              Mock Mode
            </span>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label="Toggle theme"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-800 bg-zinc-900 text-zinc-300 transition hover:border-zinc-700 hover:text-zinc-100"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-zinc-600" />
            )}
          </button>

          {editingUser ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveUser();
              }}
              className="flex items-center gap-1.5"
            >
              <input
                value={userId}
                onChange={(e) => setLocalUserId(e.target.value)}
                onBlur={saveUser}
                autoFocus
                className="w-32 rounded-md border border-zinc-700 bg-zinc-900 px-2 py-1 text-xs text-zinc-100 outline-none focus:border-emerald-500"
                placeholder="user-id"
              />
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setEditingUser(true)}
              title="Click to change mock userId"
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-300 transition hover:border-zinc-700 hover:text-zinc-100"
            >
              <User className="h-3.5 w-3.5 text-zinc-400" />
              <span className="max-w-[110px] truncate">{userId}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
