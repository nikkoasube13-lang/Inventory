import React, { useEffect, useState } from 'react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { StockTransaction } from '../types';
import { cn } from '../lib/utils';

export function TransactionHistory() {
  const [transactions, setTransactions] = useState<StockTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'transactions'), orderBy('timestamp', 'desc'));
    const unsub = onSnapshot(q, (snapshot) => {
      setTransactions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as StockTransaction));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  return (
    <div className="space-y-6">
      <div className="border border-[#141414] bg-white overflow-hidden shadow-[4px_4px_0px_0px_rgba(20,20,20,1)]">
        <div className="p-4 border-b border-[#141414] bg-[#141414] text-[#E4E3E0] flex justify-between items-center">
          <h3 className="text-xs font-bold uppercase font-mono">Full Audit Log</h3>
          <span className="text-[10px] font-mono opacity-60">{transactions.length} entries stored</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#141414] bg-[#141414]/5">
                <th className="p-4 text-[10px] font-serif italic uppercase opacity-50">Date</th>
                <th className="p-4 text-[10px] font-serif italic uppercase opacity-50">Type</th>
                <th className="p-4 text-[10px] font-serif italic uppercase opacity-50">Quantity</th>
                <th className="p-4 text-[10px] font-serif italic uppercase opacity-50">Reason</th>
                <th className="p-4 text-[10px] font-serif italic uppercase opacity-50">Performed By</th>
              </tr>
            </thead>
            <tbody className="font-mono text-xs">
              {transactions.map((tx) => (
                <tr key={tx.id} className="border-b border-[#141414]/10 hover:bg-[#141414]/5 transition-colors">
                  <td className="p-4 whitespace-nowrap opacity-60">
                    {tx.timestamp?.toDate ? tx.timestamp.toDate().toLocaleString() : 'Processing...'}
                  </td>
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
                  <td className="p-4 font-bold">{tx.quantity}</td>
                  <td className="p-4 italic opacity-80">{tx.reason}</td>
                  <td className="p-4 truncate max-w-[150px] opacity-60">{tx.performedBy}</td>
                </tr>
              ))}
              {!loading && transactions.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-12 text-center italic opacity-40 font-serif">No transactions recorded in the audit system.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {loading && <div className="text-center p-8 font-mono text-xs uppercase opacity-50">Loading activity history...</div>}
    </div>
  );
}
