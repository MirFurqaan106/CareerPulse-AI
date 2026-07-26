import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  MessageSquareCode,
  FileSignature,
  Compass,
  History,
  User,
  LogOut,
  Menu,
  X,
  Sparkles,
  Video,
  Sun,
  Moon
} from "lucide-react";

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains("dark"));

  const toggleTheme = () => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.remove("dark");
      localStorage.setItem("theme", "light");
      setIsDark(false);
    } else {
      root.classList.add("dark");
      localStorage.setItem("theme", "dark");
      setIsDark(true);
    }
  };

  const menuItems = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Resume Analyzer", path: "/resumes", icon: FileText },
    { name: "AI CV Builder", path: "/builder", icon: Sparkles },
    { name: "Job Match", path: "/job-match", icon: Briefcase },
    { name: "Mock Interview", path: "/mock-interview", icon: MessageSquareCode },
    { name: "Video Interview", path: "/video-interview", icon: Video },
    { name: "Generators", path: "/generators", icon: FileSignature },
    { name: "Career Insights", path: "/career-insights", icon: Compass },
    { name: "History", path: "/history", icon: History },
    { name: "Profile", path: "/profile", icon: User },
  ];

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <>
      {/* Mobile Header Bar */}
      <header className="md:hidden flex items-center justify-between px-6 py-4 border-b bg-card border-border sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-primary" />
          <span className="font-bold text-lg tracking-tight">CareerPulse AI</span>
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-1 border rounded border-border hover:bg-secondary transition"
          aria-label="Toggle navigation menu"
        >
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Main Drawer Overlay for mobile navigation */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed top-0 left-0 bottom-0 z-50 flex flex-col justify-between w-64 bg-card border-r border-border py-6 px-4 transition-transform duration-300 md:translate-x-0 md:sticky md:h-screen ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          {/* Logo */}
          <div className="flex items-center gap-3 px-3 mb-8">
            <div className="p-2 bg-primary text-primary-foreground rounded-lg">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="font-bold text-xl tracking-tight">CareerPulse AI</span>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition duration-200 ${
                    isActive
                      ? "bg-secondary text-primary font-semibold"
                      : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-primary" : "text-muted-foreground"}`} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer Actions */}
        <div className="space-y-4 pt-4 border-t border-border">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="flex items-center justify-between w-full px-3 py-2 text-sm font-medium rounded-lg text-muted-foreground hover:bg-secondary/50 hover:text-foreground transition duration-200"
          >
            <span className="flex items-center gap-3">
              {isDark ? (
                <>
                  <Sun className="w-4 h-4 text-muted-foreground" />
                  Light Mode
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-muted-foreground" />
                  Dark Mode
                </>
              )}
            </span>
          </button>

          {/* User profile row */}
          {user && (
            <div className="flex items-center justify-between px-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-secondary border border-border flex items-center justify-center font-semibold text-sm text-foreground overflow-hidden">
                  {user.avatar_url ? (
                    <img src={user.avatar_url} alt={user.full_name} className="w-full h-full object-cover" />
                  ) : (
                    getInitials(user.full_name)
                  )}
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold truncate max-w-[120px]">{user.full_name}</span>
                  <span className="text-xs text-muted-foreground truncate max-w-[120px]">{user.email}</span>
                </div>
              </div>
              <button
                onClick={logout}
                className="p-1.5 rounded-md hover:bg-secondary text-muted-foreground hover:text-destructive transition"
                title="Log Out"
                aria-label="Log Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
