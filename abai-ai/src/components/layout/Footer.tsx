import { Link } from 'react-router-dom';
import { Logo, OrnamentDivider } from '../ui/Ornament';
import { NAV } from './nav';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-white/[0.06] bg-navy-900/60">
      <div className="container-x py-12">
        <div className="grid gap-10 md:grid-cols-[1.3fr_repeat(4,1fr)]">
          <div>
            <div className="flex items-center gap-2.5">
              <Logo size={40} />
              <span className="font-serif text-xl font-bold gold-text">ABAI AI</span>
            </div>
            <p className="mt-3 font-serif italic text-ivory/70">«Абаймен сөйлес, ойлан, ізден, үйрен!»</p>
            <p className="mt-3 text-sm text-ivory/50">5–11 сынып оқушыларына арналған қазақ тілі мен әдебиеті бойынша AI білім беру платформасы.</p>
          </div>
          {NAV.slice(0, 4).map((g) => (
            <div key={g.label}>
              <p className="mb-3 text-sm font-semibold text-gold">{g.label}</p>
              <ul className="space-y-2">
                {g.items.map((it) => (
                  <li key={it.to}><Link to={it.to} className="text-sm text-ivory/60 hover:text-ivory">{it.label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <OrnamentDivider className="my-8" />
        <p className="text-center text-xs text-ivory/40">
          © {new Date().getFullYear()} ABAI AI. Абай дәйексөздері тексерілген қордан алынады; AI түсіндірмесі түпнұсқадан бөлек белгіленеді.
        </p>
      </div>
    </footer>
  );
}
