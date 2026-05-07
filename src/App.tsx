import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { Inventory } from './components/Inventory';
import { Categories } from './components/Categories';
import { TransactionHistory } from './components/TransactionHistory';
import { UserManagement } from './components/UserManagement';
import { LogIn, Package } from 'lucide-react';

function AppContent() {
  const { user, profile, loading, signIn } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  if (loading) {
    return (
      <div className="h-screen bg-[#E4E3E0] flex flex-col items-center justify-center font-mono">
        <Package className="animate-bounce mb-4" size={48} />
        <p className="text-xs uppercase tracking-widest opacity-50">Initializing Core Systems...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="h-screen bg-[#E4E3E0] flex flex-col items-center justify-center p-6 text-[#141414]">
        <div className="max-w-md w-full border-2 border-[#141414] bg-white p-12 shadow-[12px_12px_0px_0px_rgba(20,20,20,1)] text-center">
          <h1 className="text-3xl font-serif italic mb-2 tracking-tighter">InventoryMaster PRO</h1>
          <p className="font-mono text-[10px] uppercase tracking-widest opacity-60 mb-8">Access Control Terminal</p>
          
          <button 
            onClick={signIn}
            className="w-full flex items-center justify-center gap-3 bg-[#141414] text-[#E4E3E0] py-4 px-6 text-sm font-mono uppercase hover:invert transition-all group"
          >
            <LogIn size={20} className="group-hover:rotate-12 transition-transform" />
            Authenticate with Google
          </button>
          
          <div className="mt-8 pt-8 border-t border-[#141414]/10 text-[10px] font-mono leading-relaxed opacity-40 uppercase">
             By entering this terminal, you agree to the enterprise tracking and auditing protocols of InvMaster Corp.
          </div>
        </div>
      </div>
    );
  }

  // Basic authorization routing
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'inventory': return <Inventory />;
      case 'categories': return <Categories />;
      case 'history': return <TransactionHistory />;
      case 'users': return <UserManagement />;
      case 'reports': return (
        <div className="p-20 text-center border-2 border-dashed border-[#141414]/20">
          <h2 className="text-xl font-serif italic mb-4 opacity-40">Enterprise Reporting Module</h2>
          <p className="font-mono text-xs uppercase opacity-40">Module scheduled for next system patch. Contact your administrator for raw CSV exports.</p>
        </div>
      );
      default: return <Dashboard />;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderContent()}
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
