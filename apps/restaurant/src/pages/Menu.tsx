import React, { useState, useEffect } from 'react';
import { supabase } from '../../../../packages/auth/supabaseClient';
import { Utensils, Plus, Search, Edit, Trash2, CheckCircle2, X, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function MenuManagement() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    category: 'Cunto Qoys',
    price: '',
    description: '',
    is_available: true
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchMenuData();
  }, []);

  const fetchMenuData = async () => {
    try {
      setLoading(true);
      const { data: prodData, error: prodError } = await supabase
        .from('products')
        .select('*');

      if (prodError) throw prodError;
      setProducts(prodData || []);

      setCategories([
        { id: 'all', name: 'Dhammaan Cuntooyinka' },
        { id: 'Cunto Qoys', name: 'Cunto Qoys' },
        { id: 'Cabitaanno', name: 'Cabitaanno' },
        { id: 'Karis & Hilib', name: 'Karis & Hilib' }
      ]);
    } catch (err) {
      console.error('Error fetching menu:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price) {
      toast.error('Fadlan buuxi magaca iyo qiimaha cunnada!');
      return;
    }

    try {
      setSubmitting(true);
      const { error } = await supabase.from('products').insert([
        {
          name: newProduct.name,
          category: newProduct.category,
          price: parseFloat(newProduct.price),
          description: newProduct.description,
          is_available: newProduct.is_available
        }
      ]);

      if (error) throw error;

      toast.error ? toast.success('Cunnada si guul leh ayaa loogu daray!') : alert('Success');
      setIsModalOpen(false);
      setNewProduct({ name: '', category: 'Cunto Qoys', price: '', description: '', is_available: true });
      fetchMenuData();
    } catch (err: any) {
      toast.error('Cillad ayaa dhacday: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredProducts = products.filter((p: any) => {
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="p-8 space-y-8 text-slate-100 min-h-screen">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight">Maamulka Menu-ga</h1>
          <p className="text-slate-400 text-sm mt-1">Ku dar, wax ka beddel, oo kontorool cuntooyinka iyo qiimaha la bixiyo</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl transition shadow-lg shadow-orange-500/20 text-xs"
        >
          <Plus size={16} /> Ku dar Cunto Cusub
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#111827] border border-[#334155] p-4 rounded-2xl">
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                selectedCategory === cat.id
                  ? 'bg-orange-500 text-white shadow'
                  : 'bg-[#1F2937] text-slate-400 hover:text-white'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Raadi cunto..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#1F2937] border border-[#334155] rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-orange-500"
          />
        </div>
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="flex justify-center items-center py-20 text-orange-500">
          <Loader2 className="animate-spin" size={32} />
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-16 bg-[#111827] border border-[#334155] rounded-2xl">
          <Utensils className="mx-auto text-slate-600 mb-3" size={40} />
          <p className="text-slate-400 text-sm">Cunto lama helin.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((prod: any) => (
            <div key={prod.id} className="bg-[#111827] border border-[#334155] rounded-2xl overflow-hidden shadow-xl group">
              <div className="h-40 bg-slate-800 relative flex items-center justify-center">
                <Utensils size={40} className="text-slate-600 group-hover:scale-110 transition duration-300" />
                <span className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-semibold border flex items-center gap-1 ${
                  prod.is_available !== false 
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                    : 'bg-red-500/10 text-red-400 border-red-500/20'
                }`}>
                  <CheckCircle2 size={12} /> {prod.is_available !== false ? 'Diyaar ah' : 'Ma maqna'}
                </span>
              </div>
              <div className="p-5 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-base text-white">{prod.name}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">Qaybta: {prod.category}</p>
                  </div>
                  <span className="text-sm font-black text-orange-400">{prod.price} ETB</span>
                </div>
                <div className="pt-3 border-t border-[#334155] flex items-center justify-between">
                  <span className="text-[11px] text-slate-400 truncate max-w-[150px]">{prod.description || 'Faahfaahin malahan'}</span>
                  <div className="flex items-center gap-2">
                    <button className="p-2 rounded-lg bg-[#1F2937] hover:bg-slate-700 text-slate-300 transition">
                      <Edit size={14} />
                    </button>
                    <button className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-[#111827] border border-[#334155] w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-[#334155]">
              <h3 className="font-bold text-lg text-white">Ku dar Cunto Cusub</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleAddProduct} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Magaca Cunnada</label>
                <input 
                  type="text"
                  required
                  placeholder="Tusaale: Baasto iyo Hilib"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                  className="w-full bg-[#1F2937] border border-[#334155] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Qaybta (Category)</label>
                <select
                  value={newProduct.category}
                  onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                  className="w-full bg-[#1F2937] border border-[#334155] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-orange-500"
                >
                  <option value="Cunto Qoys">Cunto Qoys</option>
                  <option value="Cabitaanno">Cabitaanno</option>
                  <option value="Karis & Hilib">Karis & Hilib</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Qiimaha (ETB)</label>
                <input 
                  type="number"
                  required
                  placeholder="350"
                  value={newProduct.price}
                  onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
                  className="w-full bg-[#1F2937] border border-[#334155] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Faahfaahin Kooban</label>
                <textarea 
                  rows={2}
                  placeholder="Qoraal kooban oo ku saabsan cunnada..."
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                  className="w-full bg-[#1F2937] border border-[#334155] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-orange-500 resize-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input 
                  type="checkbox"
                  id="avail"
                  checked={newProduct.is_available}
                  onChange={(e) => setNewProduct({...newProduct, is_available: e.target.checked})}
                  className="rounded bg-[#1F2937] border-[#334155] text-orange-500 focus:ring-0"
                />
                <label htmlFor="avail" className="text-xs text-slate-300 font-medium">Cunnadu waa ay jirtaa hadda (Available)</label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#334155]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-[#1F2937] text-slate-300 hover:bg-slate-800 text-xs font-semibold transition"
                >
                  Jooji
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold transition flex items-center gap-2 shadow-lg shadow-orange-500/20"
                >
                  {submitting && <Loader2 className="animate-spin" size={14} />}
                  Keydi Cunnada
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}