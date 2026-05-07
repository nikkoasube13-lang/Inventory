import React, { useEffect, useState } from 'react';
import { collection, query, getDocs, limit, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Item, StockTransaction } from '../types';
import { Package, TrendingUp, AlertTriangle, ArrowRightLeft } from 'lucide-react';
import { formatCurrency, cn } from '../lib/utils';

export function Dashboard() {
  const [stats, setStats] = useState({
    totalItems: 0,
    totalValue: 0,
    lowStockCount: 0,
    recentTransactionsCount: 0
  });
  const [recentTransactions, setRecentTransactions] = useState<StockTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const itemsSnap = await getDocs(collection(db, 'items'));
        const items = itemsSnap.docs.map(doc => doc.data() as Item);
        
        const totalItems = items.length;
        const totalValue = items.reduce((acc, item) => acc + (item.price * item.currentStock), 0);
        const lowStockCount = items.filter(item => item.currentStock <= item.minStockLevel).length;

        const transactionsQuery = query(collection(db, 'transactions'), orderBy('timestamp', 'desc'), limit(5));
        const transactionsSnap = await getDocs(transactionsQuery);
        const transactions = transactionsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }) as StockTransaction);

        setStats({
          totalItems,
          totalValue,
          lowStockCount,
          recentTransactionsCount: transactions.length
        });
        setRecentTransactions(transactions);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) return <div className="font-mono text-xs uppercase opacity-50">Loading metrics...</div>;

  return (
    <div className="space-y-8">
      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          label="Total Items" 
          value={stats.totalItems.toString()} 
          icon={Package} 
          sub="Products tracked" 
        />
        <StatCard 
          label="Inventory Value" 
          value={formatCurrency(stats.totalValue)} 
          icon={TrendingUp} 
          sub="Current asset worth" 
        />
        <StatCard 
          label="Low Stock Items" 
          value={stats.lowStockCount.toString()} 
          icon={AlertTriangle} 
          sub="Reorder required" 
          warning={stats.lowStockCount > 0}
        />
        <StatCard 
          label="Active Movements" 
          value={recentTransactions.length.toString()} 
          icon={ArrowRightLeft} 
          sub="Recent transactions" 
        />
      </div>

      {/* Recent Activity Table */}
      <div className="border border-[#141414] bg-white/50">
        <div className="p-4 border-b border-[#141414] flex justify-between items-center">
          <h3 className="text-xs font-bold uppercase tracking-tight font-mono">Recent Activity</h3>
          <span className="text-[10px] font-mono italic opacity-50">Last 5 operations</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#141414]">
                <th className="p-4 text-[10px] font-serif italic uppercase opacity-50">Type</th>
                <th className="p-4 text-[10px] font-serif italic uppercase opacity-50">Item ID</th>
                <th className="p-4 text-[10px] font-serif italic uppercase opacity-50">Quantity</th>
                <th className="p-4 text-[10px] font-serif italic uppercase opacity-50">Performed By</th>
                <th className="p-4 text-[10px] font-serif italic uppercase opacity-50 text-right">Time</th>
              </tr>
            </thead>
            <tbody className="font-mono text-xs">
              {recentTransactions.map((tx) => (
                <tr key={tx.id} className="border-b border-[#141414]/10 hover:bg-[#141414] hover:text-[#E4E3E0] transition-colors cursor-default">
                  <td className="p-4">
                    <span className={cn(
                      "px-2 py-0.5 rounded-full text-[10px] font-bold",
                      tx.type === 'IN' ? "bg-green-100 text-green-800" : 
                      tx.type === 'OUT' ? "bg-red-100 text-red-800" : 
                      "bg-blue-100 text-blue-800"
                    )}>
                      {tx.type}
                    </span>
                  </td>
                  <td className="p-4 truncate max-w-[120px]">{tx.itemId}</td>
                  <td className="p-4">{tx.quantity}</td>
                  <td className="p-4">{tx.performedBy.substring(0, 8)}...</td>
                  <td className="p-4 text-right opacity-60">
                    {tx.timestamp?.toDate ? tx.timestamp.toDate().toLocaleTimeString() : 'Just now'}
                  </td>
                </tr>
              ))}
              {recentTransactions.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center italic opacity-40">No recent activity detected.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, sub, warning }: any) {
  return (
    <div className={cn(
      "border border-[#141414] p-6 bg-white flex flex-col justify-between transition-transform hover:-translate-y-1 hover:shadow-[4px_4px_0px_0px_rgba(20,20,20,1)]",
      warning && "bg-red-50 border-red-900 shadow-[4px_4px_0px_0px_rgba(153,27,27,1)]"
    )}>
      <div className="flex justify-between items-start mb-4">
        <span className="text-[10px] font-mono tracking-widest uppercase opacity-60">{label}</span>
        <Icon size={16} className={warning ? "text-red-900" : "opacity-60"} />
      </div>
      <div className="mb-1">
        <span className="text-3xl font-bold tracking-tighter">{value}</span>
      </div>
      <span className="text-[10px] font-mono italic opacity-40 uppercase">{sub}</span>
    </div>
  );
}
