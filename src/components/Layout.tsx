import { Layers, Activity, BookOpen, Info, Search, Bell, User, Infinity, ArrowLeft } from "lucide-react";
import { Link, Outlet, useLocation } from "react-router-dom";

export function Layout() {
  const location = useLocation();

  const navItems = [
    { name: "Dashboard", path: "/dashboard", icon: Activity },
    { name: "New Case", path: "/cases/new", icon: Layers },
    { name: "Knowledge Base", path: "/knowledge", icon: BookOpen },
    { name: "About", path: "/about", icon: Info },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-main)] text-[var(--text-primary)] font-sans selection:bg-[#3D8B7A]/20">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 border-b border-[var(--border-ui)] bg-[var(--bg-surface)]/80 backdrop-blur-md">
        <div className="flex flex-col gap-3 px-3 py-3 sm:px-6 sm:py-0 sm:flex-row sm:items-center sm:justify-between sm:h-16">
          <div className="flex items-center justify-between gap-3 sm:gap-8 min-w-0">
            <Link to="/" className="flex items-center gap-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors shrink-0 pr-3 sm:border-r sm:border-[var(--border-ui)]">
              <ArrowLeft size={16} />
              <span className="text-sm font-medium">Home</span>
            </Link>

            <Link to="/dashboard" className="flex min-w-0 items-center gap-2 text-[var(--text-primary)]">
              <Infinity size={22} strokeWidth={2} className="text-[#3D8B7A] shrink-0" />
              <span className="truncate font-semibold text-base tracking-tight font-brand">ChroniGraph</span>
            </Link>
          </div>

          <div className="flex items-center justify-between gap-3 sm:gap-5">
            <nav className="hidden md:flex items-center space-x-1 overflow-x-auto">
              {navItems.map((item) => {
                const isActive = location.pathname.startsWith(item.path);
                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    className={`flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? "bg-[var(--bg-soft)] text-[var(--text-primary)]"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-soft)]/50"
                    }`}
                  >
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            <div className="hidden lg:flex items-center text-[10px] text-[#D9A441] bg-[#D9A441]/10 font-semibold uppercase tracking-widest px-2.5 py-1 rounded-sm border border-[#D9A441]/20">
              Research Mode
            </div>

            <div className="flex items-center gap-3 text-[var(--text-muted)] sm:gap-4">
              <button className="hover:text-[var(--text-primary)] transition-colors"><Search className="w-[18px] h-[18px]" /></button>
              <button className="hover:text-[var(--text-primary)] transition-colors"><Bell className="w-[18px] h-[18px]" /></button>
              <button className="hover:text-[var(--text-primary)] transition-colors bg-[var(--bg-soft)] p-1.5 rounded-full"><User className="w-[18px] h-[18px] text-[var(--text-primary)]" /></button>
            </div>
          </div>
        </div>

        <nav className="md:hidden flex overflow-x-auto border-t border-[var(--border-ui)] bg-[var(--bg-surface)]/95 px-3 py-2 no-scrollbar">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`shrink-0 rounded-md px-3 py-2 text-sm font-medium whitespace-nowrap ${
                  isActive
                    ? "bg-[var(--bg-soft)] text-[var(--text-primary)]"
                    : "text-[var(--text-muted)]"
                }`}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="relative flex w-full flex-1 flex-col overflow-x-hidden">
        <Outlet />
      </main>
    </div>
  );
}
