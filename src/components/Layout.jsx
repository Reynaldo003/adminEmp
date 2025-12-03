export default function Layout({ header, sidebar, children }) {
  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 flex-col bg-brand-900 text-white">
        <div className="px-6 py-5 text-lg font-bold">MSVO · Personal</div>
        <div className="px-3">{sidebar}</div>
        <div className="mt-auto px-6 py-4 text-xs text-white/60">© 2025</div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col">
        <header className="sticky top-0 z-10 bg-white/70 backdrop-blur border-b">
          <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
            {header}
          </div>
        </header>

        <main className="mx-auto max-w-7xl w-full px-4 py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
