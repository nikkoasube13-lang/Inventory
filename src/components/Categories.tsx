import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Category } from '../types';
import { Plus, Edit2, Trash2 } from 'lucide-react';

export function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'categories'), (snapshot) => {
      setCategories(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as Category));
    });
    return () => unsub();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      await updateDoc(doc(db, 'categories', editingId), { name, description: desc });
      setEditingId(null);
    } else {
      await addDoc(collection(db, 'categories'), { name, description: desc });
    }
    setName('');
    setDesc('');
  };

  const deleteCategory = async (id: string, name: string) => {
    if (confirm(`Delete category "${name}"? This will not delete items but they may become unindexed.`)) {
      await deleteDoc(doc(db, 'categories', id));
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-1">
        <div className="border border-[#141414] bg-white p-6 shadow-[4px_4px_0px_0px_rgba(20,20,20,1)]">
          <h3 className="text-xs font-bold uppercase font-mono mb-6">{editingId ? 'Update' : 'Add'} Category</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase opacity-60">Category Name</label>
              <input 
                required
                className="w-full bg-white border border-[#141414] p-2 text-xs font-mono outline-none"
                value={name}
                onChange={e => setName(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase opacity-60">Description</label>
              <textarea 
                className="w-full bg-white border border-[#141414] p-2 text-xs font-mono outline-none resize-none"
                rows={4}
                value={desc}
                onChange={e => setDesc(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <button 
                type="submit" 
                className="flex-1 bg-[#141414] text-[#E4E3E0] py-3 text-xs font-mono uppercase hover:invert transition-all"
              >
                {editingId ? 'Update' : 'Create'}
              </button>
              {editingId && (
                <button 
                  type="button"
                  onClick={() => { setEditingId(null); setName(''); setDesc(''); }}
                  className="px-4 border border-[#141414] hover:bg-[#141414] hover:text-[#E4E3E0] transition-all"
                >
                  ✕
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      <div className="lg:col-span-2">
        <div className="border border-[#141414] bg-white overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#141414] bg-[#141414]/5">
                <th className="p-4 text-[10px] font-serif italic uppercase opacity-50">Name</th>
                <th className="p-4 text-[10px] font-serif italic uppercase opacity-50">Description</th>
                <th className="p-4 text-[10px] font-serif italic uppercase opacity-50 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="font-mono text-xs">
              {categories.map((cat) => (
                <tr key={cat.id} className="border-b border-[#141414]/10 hover:bg-[#141414]/5 transition-colors">
                  <td className="p-4 font-bold uppercase tracking-tight">{cat.name}</td>
                  <td className="p-4 text-[10px] opacity-70">{cat.description || 'No description provided'}</td>
                  <td className="p-4 text-right space-x-2">
                    <button 
                      onClick={() => { setEditingId(cat.id); setName(cat.name); setDesc(cat.description || ''); }}
                      className="p-1 hover:text-blue-600 transition-colors"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button 
                      onClick={() => deleteCategory(cat.id, cat.name)}
                      className="p-1 hover:text-red-600 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && (
                <tr>
                  <td colSpan={3} className="p-8 text-center italic opacity-40">No categories defined yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
