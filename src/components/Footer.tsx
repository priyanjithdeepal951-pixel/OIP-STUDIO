import { ShieldCheck } from 'lucide-react';

interface FooterProps {
  onOpenAdminConsole: () => void;
}

export function Footer({ onOpenAdminConsole }: FooterProps) {
  return (
    <footer className="border-t border-slate-800/80 bg-[#060913] py-6">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-400">
          OIP STUDIO · App &amp; Website Design Studio · oipstudio.official@gmail.com
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={onOpenAdminConsole}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0D1426] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-[#22D3EE]/60 hover:text-[#22D3EE] cursor-pointer"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#22D3EE]" />
            <span>Admin Console</span>
          </button>
          <p className="text-xs text-slate-500">
            &copy; {new Date().getFullYear()} OIP STUDIO. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
