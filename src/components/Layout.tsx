import React from 'react';
import { motion } from 'motion/react';
import { 
  BarChart3, 
  Box, 
  History, 
  Layers, 
  LayoutDashboard, 
  LogOut, 
  Package, 
  Settings, 
  Users 
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { cn } from '../lib/utils';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function Layout({ children, activeTab, setActiveTab }: LayoutProps) {
  const { profile, logout } = useAuth();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['staff', 'manager', 'admin'] },
    { id: 'inventory', label: 'Inventory', icon: Box, roles: ['staff', 'manager', 'admin'] },
    { id: 'categories', label: 'Categories', icon: Layers, roles: ['manager', 'admin'] },
    { id: 'history', label: 'Transactions', icon: History, roles: ['staff', 'manager', 'admin'] },
    { id: 'users', label: 'Users', icon: Users, roles: ['admin'] },
    { id: 'reports', label: 'Reports', icon: BarChart3, roles: ['manager', 'admin'] },
  ];

  const filteredItems = navItems.filter(item => profile && item.roles.includes(profile.role));

  return (
    <div className="flex h-screen bg-[#E4E3E0] text-[#141414] font-sans selection:bg-[#141414] selection:text-[#E4E3E0]">
      {/* Sidebar */}
      <aside className="w-64 border-r border-[#141414] flex flex-col">
        <div className="p-6 border-bottom border-[#141414]">
          <h1 className="text-xl font-bold tracking-tight uppercase italic font-serif">
            InvMaster<span className="text-xs ml-1 font-mono align-top">PRO</span>
          </h1>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1">
          {filteredItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 text-sm font-mono tracking-tighter uppercase transition-all duration-200",
                activeTab === item.id 
                  ? "bg-[#141414] text-[#E4E3E0]" 
                  : "hover:bg-[#141414]/5"
              )}
            >
              <item.icon size={18} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-[#141414]">
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="w-8 h-8 rounded-full bg-[#141414] flex items-center justify-center text-[#E4E3E0] text-xs font-mono">
              {profile?.displayName?.[0] || profile?.email[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold truncate">{profile?.displayName || 'User'}</p>
              <p className="text-[10px] text-[#141414]/60 uppercase font-mono">{profile?.role}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full mt-2 flex items-center gap-3 px-4 py-3 text-xs font-mono uppercase hover:bg-[#141414] hover:text-[#E4E3E0] transition-colors"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <header className="h-16 border-b border-[#141414] flex items-center justify-between px-8 bg-[#E4E3E0]/80 backdrop-blur-sm sticky top-0 z-10">
          <div className="text-[10px] font-mono uppercase tracking-widest opacity-60">
            System / {activeTab}
          </div>
          <div className="flex items-center gap-4">
             <div className="text-[10px] font-mono uppercase">
               Local Time: {new Date().toLocaleTimeString()}
             </div>
          </div>
        </header>

        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="p-8"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
