import { useState } from 'react';
import { Menu, Bell, User, Sun, Moon } from 'lucide-react';

export default function Topbar({ pageName, mobileSidebarOpen, setMobileSidebarOpen }) {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  return (
    <div className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-white/30 bg-white/80 backdrop-blur-md px-6">
      <button
        onClick={() => setMobileSidebarOpen((prev) => !prev)}
        className="lg:hidden p-2 text-muted-foreground hover:text-foreground transition-colors"
        aria-label="Toggle sidebar"
      >
        <Menu size={20} strokeWidth={2} />
      </button>

      <div className="flex items-center gap-1">
        <span className="text-sm font-semibold text-foreground">{pageName}</span>
      </div>

      <div className="ml-auto flex items-center gap-4">
        <div className="relative">
          <button
            onClick={() => setNotificationsOpen((prev) => !prev)}
            className="relative p-2 text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Notifications"
          >
            <Bell size={20} strokeWidth={2} />
          </button>
          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-48 rounded-xl border border-white/60 bg-white shadow-lg p-4">
              <h3 className="text-xs font-semibold text-foreground mb-3">Notifications</h3>
              <p className="text-xs text-muted-foreground">No new notifications</p>
            </div>
          )}
        </div>

        <button
          onClick={() => setIsDarkMode((prev) => !prev)}
          className="p-2 text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Toggle theme"
        >
          {isDarkMode ? <Sun size={18} strokeWidth={2} /> : <Moon size={18} strokeWidth={2} />}
        </button>

        <div className="flex items-center gap-2 pl-4 border-l border-white/60">
          <div className="text-sm text-muted-foreground hidden sm:block">Admin</div>
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-semibold">
            A
          </div>
        </div>
      </div>
    </div>
  );
}
