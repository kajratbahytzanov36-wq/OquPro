import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, LogOut, Menu, Star, X, UserCircle2 } from 'lucide-react';
import { Logo } from '../ui/Ornament';
import { NAV } from './nav';
import { useAuth } from '../../context/AuthContext';

export function Header() {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const [userMenu, setUserMenu] = useState(false);
  const { user, signOut } = useAuth();
  const loc = useLocation();
  const nav = useNavigate();

  useEffect(() => { setOpen(false); setMenu(null); setUserMenu(false); }, [loc.pathname]);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-navy/85 backdrop-blur-xl">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <Logo size={36} />
          <div className="leading-none">
            <span className="block font-serif text-lg font-bold tracking-wide gold-text">ABAI AI</span>
            <span className="hidden text-[10px] uppercase tracking-[0.18em] text-ivory/45 sm:block">Абаймен сөйлес</span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" onMouseLeave={() => setMenu(null)}>
          {NAV.map((g) => (
            <div key={g.label} className="relative" onMouseEnter={() => setMenu(g.label)}>
              <button
                onClick={() => setMenu(menu === g.label ? null : g.label)}
                className={`flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition ${menu === g.label ? 'text-gold' : 'text-ivory/80 hover:text-ivory'}`}
              >
                {g.label}
                <ChevronDown className={`h-3.5 w-3.5 transition ${menu === g.label ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence>
                {menu === g.label && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.15 }}
                    className="absolute left-1/2 top-full w-80 -translate-x-1/2 pt-2"
                  >
                    <div className="card p-2">
                      {g.items.map((it) => (
                        <NavLink key={it.to} to={it.to} className={({ isActive }) => `flex items-start gap-3 rounded-xl p-2.5 transition hover:bg-white/5 ${isActive ? 'bg-gold/10' : ''}`}>
                          <it.icon className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                          <span>
                            <span className="block text-sm font-semibold">{it.label}</span>
                            <span className="block text-xs text-ivory/55">{it.desc}</span>
                          </span>
                        </NavLink>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <div className="relative">
              <button onClick={() => setUserMenu(!userMenu)} className="flex items-center gap-2 rounded-xl border border-white/10 py-1.5 pl-1.5 pr-3 hover:border-gold/40">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gold-grad text-sm font-bold text-navy-900">{user.name[0]?.toUpperCase()}</span>
                <span className="hidden max-w-[120px] truncate text-sm sm:block">{user.name}</span>
                <span className="hidden items-center gap-0.5 text-xs text-gold sm:flex"><Star className="h-3 w-3" />{user.points}</span>
              </button>
              {userMenu && (
                <div className="card absolute right-0 top-full mt-2 w-56 p-1.5">
                  <Link to={user.role === 'teacher' ? '/mugalim' : '/kabinet'} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-white/5">
                    <UserCircle2 className="h-4 w-4 text-gold" /> {user.role === 'teacher' ? 'Мұғалім кабинеті' : 'Жеке кабинет'}
                  </Link>
                  <button onClick={async () => { await signOut(); nav('/'); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-rose-300 hover:bg-white/5">
                    <LogOut className="h-4 w-4" /> Шығу
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/kiru" className="btn-gold !px-3.5 !py-2">Кіру</Link>
          )}
          <button className="rounded-lg p-2 text-ivory lg:hidden" onClick={() => setOpen(true)} aria-label="Мәзір"><Menu className="h-6 w-6" /></button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[60] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
            <motion.aside
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'tween', duration: 0.25 }}
              className="absolute right-0 top-0 flex h-full w-[86%] max-w-sm flex-col overflow-y-auto border-l border-white/10 bg-navy-800 p-4"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="font-serif text-lg font-bold gold-text">ABAI AI</span>
                <button onClick={() => setOpen(false)} className="rounded-lg p-2" aria-label="Жабу"><X className="h-6 w-6" /></button>
              </div>
              {NAV.map((g) => (
                <div key={g.label} className="mb-4">
                  <p className="mb-1 px-2 text-xs font-semibold uppercase tracking-widest text-gold/70">{g.label}</p>
                  {g.items.map((it) => (
                    <NavLink key={it.to} to={it.to} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-2 py-2.5 text-sm ${isActive ? 'bg-gold/10 text-gold' : 'text-ivory/85'}`}>
                      <it.icon className="h-5 w-5 text-gold" /> {it.label}
                    </NavLink>
                  ))}
                </div>
              ))}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
