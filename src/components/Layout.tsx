import { Layers, Activity, BookOpen, Info, Search, Bell, User, Infinity, ArrowLeft } from "lucide-react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { ChatBot } from "./ChatBot";

export function Layout() {
  const location = useLocation();

  const navItems = [
    { name: "Dashboard", path: "/dashboard", icon: Activity },
    { name: "New Case", path: "/cases/new", icon: Layers },
    { name: "Knowledge Base", path: "/knowledge", icon: BookOpen },
    { name: "About", path: "/about", icon: Info },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] font-sans selection:bg-[#3D8B7A]/20">
      {/* Top Navigation */}
      <header className="h-16 border-b border-[var(--border-ui)] bg-[var(--bg-surface)]/80 backdrop-blur-md sticky top-0 z-50 flex items-center justify-between px-6">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors pr-4 border-r border-[var(--border-ui)]">
             <ArrowLeft size={16} />
             <span className="text-sm font-medium">Home</span>
          </Link>
          
          <Link to="/dashboard" className="flex items-center group gap-2 text-[var(--text-primary)]">
             <Infinity size={22} strokeWidth={2} className="text-[#3D8B7A]" />
             <span className="font-semibold text-base tracking-tight font-brand">ChroniGraph</span>
          </Link>
          
          <nav className="hidden md:flex items-center space-x-1">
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
        </div>
        
        <div className="flex items-center gap-5">
           <div className="hidden lg:flex items-center text-[10px] text-[#D9A441] bg-[#D9A441]/10 font-semibold uppercase tracking-widest px-2.5 py-1 rounded-sm border border-[#D9A441]/20">
             Research Mode
           </div>
           
           <div className="flex items-center gap-4 text-[var(--text-muted)]">
             <button className="hover:text-[var(--text-primary)] transition-colors"><Search className="w-[18px] h-[18px]" /></button>
             <button className="hover:text-[var(--text-primary)] transition-colors"><Bell className="w-[18px] h-[18px]" /></button>
             <button className="hover:text-[var(--text-primary)] transition-colors bg-[var(--bg-soft)] p-1.5 rounded-full"><User className="w-[18px] h-[18px] text-[var(--text-primary)]" /></button>
           </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative w-full overflow-hidden">
        <Outlet />
      </main>

      {/* Global ChatBot */}
      <ChatBot />
    </div>
  );
}
