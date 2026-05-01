import { NavLink } from 'react-router-dom';

export default function Nav() {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-xs tracking-widest uppercase transition-colors ${
      isActive
        ? 'text-[#39ff14] glow-sm'
        : 'text-neutral-500 hover:text-[#39ff14]'
    }`;

  return (
    <nav className="border-b border-[rgba(57,255,20,0.2)] bg-black px-6 py-4 flex items-center justify-between sticky top-0 z-50">
      <span className="text-[#39ff14] font-bold tracking-widest text-lg glow-sm select-none">
        COLLECT[IQ]
      </span>
      <div className="flex items-center gap-8">
        <NavLink to="/" end className={linkClass}>Dashboard</NavLink>
        <NavLink to="/upload" className={linkClass}>Upload</NavLink>
        <a
          href="#"
          className="text-xs tracking-widest uppercase text-neutral-500 hover:text-[#39ff14] transition-colors"
        >
          Docs
        </a>
      </div>
    </nav>
  );
}
