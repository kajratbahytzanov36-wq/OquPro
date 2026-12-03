import { Link } from 'react-router-dom';
import { OrnamentDivider } from '../components/ui/Ornament';

export default function NotFound() {
  return (
    <div className="container-x py-24 text-center">
      <h1 className="h-display text-7xl gold-text">404</h1>
      <p className="mt-4 font-serif text-xl">Бұл бет табылмады</p>
      <p className="mt-2 text-ivory/60">«Ақырын жүріп, анық бас» — басты беттен бастайық.</p>
      <OrnamentDivider className="my-6" />
      <Link to="/" className="btn-gold">Басты бетке</Link>
    </div>
  );
}
