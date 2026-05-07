import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProfile, UserRole } from '../types';
import { Shield, UserPlus, UserX } from 'lucide-react';
import { cn } from '../lib/utils';

export function UserManagement() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'users'), (snapshot) => {
      setUsers(snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() }) as UserProfile));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const updateRole = async (uid: string, newRole: UserRole) => {
    if (confirm(`Change user role to ${newRole}?`)) {
      try {
        await updateDoc(doc(db, 'users', uid), { role: newRole });
      } catch (err) {
        alert("Failed to update role. Ensure you have admin permissions.");
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="border border-[#141414] bg-white overflow-hidden shadow-[4px_4px_0px_0px_rgba(20,20,20,1)]">
        <div className="p-4 border-b border-[#141414] bg-[#141414] text-[#E4E3E0] flex justify-between items-center">
          <h3 className="text-xs font-bold uppercase font-mono">Organization Roles</h3>
          <Shield size={16} className="opacity-60" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#141414] bg-[#141414]/5">
                <th className="p-4 text-[10px] font-serif italic uppercase opacity-50">User</th>
                <th className="p-4 text-[10px] font-serif italic uppercase opacity-50">Email</th>
                <th className="p-4 text-[10px] font-serif italic uppercase opacity-50">Current Role</th>
                <th className="p-4 text-[10px] font-serif italic uppercase opacity-50 text-right">Promote/Demote</th>
              </tr>
            </thead>
            <tbody className="font-mono text-xs">
              {users.map((u) => (
                <tr key={u.uid} className="border-b border-[#141414]/10 hover:bg-[#141414]/5 transition-colors">
                  <td className="p-4 font-bold">{u.displayName || 'Unnamed User'}</td>
                  <td className="p-4 opacity-70">{u.email}</td>
                  <td className="p-4">
                    <span className={cn(
                      "px-2 py-0.5 rounded text-[10px] font-bold uppercase",
                      u.role === 'admin' ? "bg-purple-100 text-purple-800" : 
                      u.role === 'manager' ? "bg-orange-100 text-orange-800" : 
                      "bg-gray-100 text-gray-800"
                    )}>
                      {u.role}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-2">
                    <select 
                      className="bg-white border border-[#141414] p-1 text-[10px] font-mono outline-none"
                      value={u.role}
                      onChange={(e) => updateRole(u.uid, e.target.value as UserRole)}
                    >
                      <option value="staff">STAFF</option>
                      <option value="manager">MANAGER</option>
                      <option value="admin">ADMIN</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {loading && <div className="text-center p-8 font-mono text-xs uppercase opacity-50">Syncing user directory...</div>}
      <div className="p-4 border border-[#141414] bg-[#141414]/5 font-mono text-[10px] uppercase italic opacity-60">
        Note: New users are registered as 'Staff' by default. Admin intervention required for escalation.
      </div>
    </div>
  );
}
