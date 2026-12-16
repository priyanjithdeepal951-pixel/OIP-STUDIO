export function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-[#060913] py-6">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-400">
          OIP STUDIO · App &amp; Website Design Studio · oipstudio.official@gmail.com
        </p>
        <p className="text-xs text-slate-500">
          &copy; {new Date().getFullYear()} OIP STUDIO. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
