import { Zap } from 'lucide-react';

export default function Logo({ variant = 'light', size = 'md' }) {
  const sizes = {
    sm: { box: 'w-8 h-8 rounded-xl', icon: 'w-4 h-4', text: 'text-lg' },
    md: { box: 'w-10 h-10 rounded-2xl', icon: 'w-5 h-5', text: 'text-xl' },
    lg: { box: 'w-12 h-12 rounded-2xl', icon: 'w-6 h-6', text: 'text-2xl' },
  };
  const s = sizes[size] || sizes.md;

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${s.box} bg-[#F7D51D] flex items-center justify-center shadow-sm border border-black/10 shrink-0`}
      >
        <Zap className={`${s.icon} text-[#111111] fill-[#111111]`} strokeWidth={2.2} />
      </div>
      <div className="leading-none">
        <span
          className={`${s.text} font-extrabold tracking-tight ${
            variant === 'dark' ? 'text-white' : 'text-[#111111]'
          }`}
        >
          Quick<span className="text-[#0C831F]">Kart</span>
        </span>
      </div>
    </div>
  );
}
