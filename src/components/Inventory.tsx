import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, query, addDoc, updateDoc, doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Item, Category, OperationType } from '../types';
import { Plus, Search, Edit3, Trash2, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';
import { cn, formatCurrency, handleFirestoreError } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';

export function Inventory() {
  const { profile } = useAuth();
  const [items, setItems] = useState<Item[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showItemModal, setShowItemModal] = useState(false);
  const [showStockModal, setShowStockModal] = useState(false);
  const [currentItem, setCurrentItem] = useState<Item | null>(null);
  const [stockAction, setStockAction] = useState<'IN' | 'OUT'>('IN');

  useEffect(() => {
    const q = query(collection(db, 'items'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setItems(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as Item));
      setLoading(false);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'items'));

    const unsubscribeCats = onSnapshot(collection(db, 'categories'), (snapshot) => {
      setCategories(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as Category));
    });

    return () => {
      unsubscribe();
      unsubscribeCats();
    };
  }, []);

  const filteredItems = items.filter(item => 
    item.name.toLowerCase().includes(search.toLowerCase()) || 
    item.sku.toLowerCase().includes(search.toLowerCase())
  );

  const canManage = profile?.role === 'admin' || profile?.role === 'manager';

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 opacity-30" size={16} />
          <input 
            type="text" 
            placeholder="Search SKU or Name..." 
            className="w-full bg-white border border-[#141414] py-2 pl-10 pr-4 font-mono text-xs focus:ring-1 focus:ring-[#141414] outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {canManage && (
          <button 
            onClick={() => { setCurrentItem(null); setShowItemModal(true); }}
            className="bg-[#141414] text-[#E4E3E0] px-4 py-2 text-xs font-mono uppercase flex items-center gap-2 hover:bg-[#141414]/90 transition-all"
          >
            <Plus size={16} /> Add Item
          </button>
        )}
      </div>

      <div className="border border-[#141414] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#141414] bg-[#141414]/5">
                <th className="p-4 text-[10px] font-serif italic uppercase opacity-50">SKU</th>
                <th className="p-4 text-[10px] font-serif italic uppercase opacity-50">Name</th>
                <th className="p-4 text-[10px] font-serif italic uppercase opacity-50">Category</th>
                <th className="p-4 text-[10px] font-serif italic uppercase opacity-50">Stock</th>
                <th className="p-4 text-[10px] font-serif italic uppercase opacity-50">Price</th>
                <th className="p-4 text-[10px] font-serif italic uppercase opacity-50 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="font-mono text-xs">
              {filteredItems.map((item) => (
                <tr key={item.id} className="border-b border-[#141414]/10 hover:bg-[#141414]/5 transition-colors">
                  <td className="p-4 font-bold">{item.sku}</td>
                  <td className="p-4">{item.name}</td>
                  <td className="p-4 text-[10px] uppercase opacity-60">
                    {categories.find(c => c.id === item.categoryId)?.name || 'Unknown'}
                  </td>
                  <td className="p-4">
                    <span className={cn(
                      "font-bold",
                      item.currentStock <= item.minStockLevel ? "text-red-600" : "text-[#141414]"
                    )}>
                      {item.currentStock} {item.unit}
                    </span>
                  </td>
                  <td className="p-4">{formatCurrency(item.price)}</td>
                  <td className="p-4 text-right space-x-2">
                    <button 
                      title="Stock In" 
                      onClick={() => { setCurrentItem(item); setStockAction('IN'); setShowStockModal(true); }}
                      className="p-1 hover:text-green-600 transition-colors"
                    >
                      <ArrowUpCircle size={18} />
                    </button>
                    <button 
                      title="Stock Out" 
                      onClick={() => { setCurrentItem(item); setStockAction('OUT'); setShowStockModal(true); }}
                      className="p-1 hover:text-red-600 transition-colors"
                    >
                      <ArrowDownCircle size={18} />
                    </button>
                    {canManage && (
                      <button 
                        title="Edit" 
                        onClick={() => { setCurrentItem(item); setShowItemModal(true); }}
                        className="p-1 hover:text-blue-600 transition-colors"
                      >
                        <Edit3 size={18} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {filteredItems.length === 0 && !loading && (
                <tr>
                  <td colSpan={6} className="p-8 text-center italic opacity-40">No items found matching your criteria.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {loading && <div className="text-center p-8 font-mono text-xs uppercase opacity-50">Syncing inventory database...</div>}

      {/* Modals will be implemented next */}
      {showItemModal && (
        <ItemFormModal 
          item={currentItem} 
          categories={categories} 
          onClose={() => setShowItemModal(false)} 
        />
      )}
      {showStockModal && currentItem && (
        <StockModal 
          item={currentItem} 
          type={stockAction} 
          onClose={() => setShowStockModal(false)} 
        />
      )}
    </div>
  );
}

function ItemFormModal({ item, categories, onClose }: any) {
  const [formData, setFormData] = useState({
    sku: item?.sku || '',
    name: item?.name || '',
    description: item?.description || '',
    categoryId: item?.categoryId || categories[0]?.id || '',
    unit: item?.unit || 'pc',
    price: item?.price || 0,
    minStockLevel: item?.minStockLevel || 10,
    currentStock: item?.currentStock || 0
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (item) {
        await updateDoc(doc(db, 'items', item.id), {
          ...formData,
          updatedAt: serverTimestamp()
        });
      } else {
        await addDoc(collection(db, 'items'), {
          ...formData,
          updatedAt: serverTimestamp()
        });
      }
      onClose();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#141414]/40 backdrop-blur-[2px] p-4">
      <div className="bg-[#E4E3E0] border-2 border-[#141414] w-full max-w-lg shadow-[8px_8px_0px_0px_rgba(20,20,20,1)]">
        <div className="p-4 border-b border-[#141414] flex justify-between items-center bg-[#141414] text-[#E4E3E0]">
          <h3 className="text-xs font-bold uppercase font-mono">{item ? 'Edit' : 'New'} Item</h3>
          <button onClick={onClose} className="hover:opacity-60">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase opacity-60">SKU Code</label>
              <input 
                required
                className="w-full bg-white border border-[#141414] p-2 text-xs font-mono outline-none"
                value={formData.sku}
                onChange={e => setFormData({...formData, sku: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase opacity-60">Name</label>
              <input 
                required
                className="w-full bg-white border border-[#141414] p-2 text-xs font-mono outline-none"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-mono uppercase opacity-60">Category</label>
            <select 
              className="w-full bg-white border border-[#141414] p-2 text-xs font-mono outline-none"
              value={formData.categoryId}
              onChange={e => setFormData({...formData, categoryId: e.target.value})}
            >
              {categories.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase opacity-60">Unit (e.g. pc, kg)</label>
              <input 
                className="w-full bg-white border border-[#141414] p-2 text-xs font-mono outline-none"
                value={formData.unit}
                onChange={e => setFormData({...formData, unit: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase opacity-60">Price</label>
              <input 
                type="number"
                step="0.01"
                className="w-full bg-white border border-[#141414] p-2 text-xs font-mono outline-none"
                value={formData.price}
                onChange={e => setFormData({...formData, price: parseFloat(e.target.value)})}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase opacity-60">Min Stock Warning</label>
              <input 
                type="number"
                className="w-full bg-white border border-[#141414] p-2 text-xs font-mono outline-none"
                value={formData.minStockLevel}
                onChange={e => setFormData({...formData, minStockLevel: parseInt(e.target.value)})}
              />
            </div>
            {!item && (
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase opacity-60">Initial Stock</label>
                <input 
                  type="number"
                  className="w-full bg-white border border-[#141414] p-2 text-xs font-mono outline-none"
                  value={formData.currentStock}
                  onChange={e => setFormData({...formData, currentStock: parseInt(e.target.value)})}
                />
              </div>
            )}
          </div>
          <button 
            type="submit" 
            className="w-full bg-[#141414] text-[#E4E3E0] py-3 mt-4 text-xs font-mono uppercase hover:invert transition-all"
          >
            {item ? 'Save Changes' : 'Create Item'}
          </button>
        </form>
      </div>
    </div>
  );
}

function StockModal({ item, type, onClose }: any) {
  const { user } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState(type === 'IN' ? 'Stock delivery' : 'Sale / Usage');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    
    try {
      const batch = writeBatch(db);
      
      const newQty = type === 'IN' 
        ? item.currentStock + quantity 
        : item.currentStock - quantity;

      if (newQty < 0) throw new Error("Insufficient stock");

      const txRef = doc(collection(db, 'transactions'));
      batch.set(txRef, {
        itemId: item.id,
        type: type,
        quantity: quantity,
        reason: reason,
        performedBy: user.uid,
        timestamp: serverTimestamp()
      });

      batch.update(doc(db, 'items', item.id), {
        currentStock: newQty,
        updatedAt: serverTimestamp()
      });

      await batch.commit();
      onClose();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error processing stock");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#141414]/40 backdrop-blur-[2px] p-4">
      <div className="bg-[#E4E3E0] border-2 border-[#141414] w-full max-w-sm shadow-[8px_8px_0px_0px_rgba(20,20,20,1)]">
        <div className={cn(
          "p-4 border-b border-[#141414] flex justify-between items-center text-[#E4E3E0]",
          type === 'IN' ? "bg-green-800" : "bg-red-800"
        )}>
          <h3 className="text-xs font-bold uppercase font-mono">Stock {type} - {item.sku}</h3>
          <button onClick={onClose} className="hover:opacity-60">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <p className="text-[10px] font-mono italic opacity-60">
            Current: {item.currentStock} {item.unit}
          </p>
          <div className="space-y-1">
            <label className="text-[10px] font-mono uppercase opacity-60">Quantity ({item.unit})</label>
            <input 
              required
              type="number"
              min="1"
              className="w-full bg-white border border-[#141414] p-2 text-xs font-mono outline-none"
              value={quantity}
              onChange={e => setQuantity(parseInt(e.target.value))}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-mono uppercase opacity-60">Reason / Reference</label>
            <textarea 
              className="w-full bg-white border border-[#141414] p-2 text-xs font-mono outline-none resize-none"
              rows={3}
              value={reason}
              onChange={e => setReason(e.target.value)}
            />
          </div>
          <button 
            disabled={submitting}
            type="submit" 
            className={cn(
              "w-full text-[#E4E3E0] py-3 mt-4 text-xs font-mono uppercase hover:invert transition-all",
              type === 'IN' ? "bg-green-900" : "bg-red-900"
            )}
          >
            {submitting ? 'Processing...' : `Confirm Stock ${type}`}
          </button>
        </form>
      </div>
    </div>
  );
}
