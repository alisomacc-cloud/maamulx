import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { QrCode, ChefHat, Lock, Send, ShoppingCart, Loader2 } from 'lucide-react';
import { useApp } from '../contexts/appContext';

export default function MaamulXSinglePagePOS({ branchId, currentUserRole }) {
  const { darkMode } = useApp();

  // Common States
  const [orders, setOrders] = useState([]);
  const [staffList, setStaffList] = useState([]);

  // Waiter States
  const [cart, setCart] = useState([]);
  const [showPinModal, setShowPinModal] = useState(false);
  const [enteredPin, setEnteredPin] = useState('');
  const [activeOrderId, setActiveOrderId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(true);

  // Realtime Data Fetching
  useEffect(() => {
    fetchOrders();
    fetchStaff();

    const channel = supabase
      .channel('unified_orders_channel')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        fetchOrders();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [branchId]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      let query = supabase.from('orders').select('*').order('created_at', { ascending: false });
      if (branchId) query = query.eq('branch_id', branchId);
      const { data } = await query;
      if (data) setOrders(data);
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStaff = async () => {
    try {
      let query = supabase.from('staff').select('*');
      if (branchId) query = query.eq('branch_id', branchId);
      const { data } = await query;
      if (data) setStaffList(data);
    } catch (err) {
      console.error('Error fetching staff:', err);
    }
  };

  // Waiter Action: Verify PIN & Send / Edit Order
  const verifyPinAndSubmit = async () => {
    const matchedWaiter = staffList.find(s => s.role === 'waiter' && String(s.pin_code) === String(enteredPin));
     
    if (!matchedWaiter) {
      setErrorMsg('PIN-ka waa khalad! Fadlan geli PIN-kaaga saxda ah.');
      return;
    }

    try {
      const currentTotal = cart.reduce((sum, i) => sum + (i.price * i.quantity), 0);

      if (activeOrderId) {
        // Edit Existing Order (Audit Trail)
        const oldOrder = orders.find(o => o.id === activeOrderId);
        const existingHistory = oldOrder?.history || [];
        const newHistoryLog = `Order edited by ${matchedWaiter.name} at ${new Date().toLocaleTimeString()}`;

        await supabase.from('orders').update({
          items: cart,
          total_price: currentTotal,
          history: [...existingHistory, newHistoryLog]
        }).eq('id', activeOrderId);

        alert(`Dalabkii waxaa wax ka beddelay ${matchedWaiter.name}!`);
      } else {
        // New Order Sent to Kitchen
        const newOrder = {
          branch_id: branchId,
          waiter_name: matchedWaiter.name,
          order_type: 'dine-in',
          total_price: currentTotal,
          status: 'preparing',
          items: cart,
          history: [`Created by ${matchedWaiter.name}`]
        };

        await supabase.from('orders').insert([newOrder]);
        alert(`Dalabka waxaa diray ${matchedWaiter.name} waxaana loo gudbiyay Jikada! 🚀`);
      }

      setShowPinModal(false);
      setCart([]);
      setActiveOrderId(null);
    } catch (err) {
      console.error(err);
      alert('Khalad ayaa dhacay.');
    }
  };

  const cardClassName = `relative rounded-2xl p-6 shadow-2xl transition-all duration-300 backdrop-blur-md overflow-hidden ${
    darkMode 
      ? 'bg-[#111827]/90 border border-orange-500/25 shadow-[0_0_25px_-5px_rgba(249,115,22,0.15)] text-[#F8FAFC]' 
      : 'bg-white/95 border border-orange-500/20 shadow-[0_10px_30px_-10px_rgba(15,23,42,0.08)] text-[#0F172A]'
  }`;

  return (
    <div className={`relative min-h-screen p-6 md:p-8 transition-colors duration-300 overflow-hidden font-sans ${
      darkMode ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#F8FAFC] text-[#0F172A]'
    }`}>
      
      {/* Background Ambient Layers with Glowing Effects */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {darkMode && (
          <div 
            className="absolute rounded-full filter blur-[24px] animate-pulse"
            style={{
              bottom: '-720px',
              left: '-150px',
              width: '750px',
              height: '750px',
              background: 'radial-gradient(circle at 50% 50%, rgba(255, 237, 213, 1) 0%, rgba(249, 115, 22, 0.95) 25%, rgba(194, 65, 12, 0.5) 50%, rgba(11, 17, 32, 0) 75%)',
              boxShadow: 'inset -15px 15px 50px rgba(255, 255, 255, 0.8), 0 0 80px rgba(249, 115, 22, 0.6)'
            }}
          />
        )}
        <div 
          className="absolute inset-0" 
          style={{
            backgroundImage: `radial-gradient(${darkMode ? 'rgba(255, 255, 255, 0.07)' : 'rgba(15, 23, 42, 0.035)'} 1.4px, transparent 1.4px)`,
            backgroundSize: '28px 28px'
          }}
        />
      </div>

      <div className="relative z-10 space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center pb-4 border-b border-orange-500/20">
          <div>
            <h1 className="text-xl md:text-2xl font-black text-orange-500">MaamulX POS & Orders Portal</h1>
            <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Nidaamka maamulka dalabyada iyo iibka maqaayadda</p>
          </div>
          <div className="bg-orange-500/10 border border-orange-500/30 px-3.5 py-1.5 rounded-xl text-xs font-bold text-orange-400 uppercase tracking-wider">
            Role: {currentUserRole}
          </div>
        </div>

        {/* ROLING SYSTEM: MANAGER VIEW */}
        {currentUserRole === 'manager' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* DHINACA BIDIX: Delivery & QR Code Pending Orders */}
            <div className={cardClassName}>
              <h3 className="text-base font-bold mb-4 flex items-center gap-2 text-blue-400">
                <QrCode size={18} /> Delivery & QR Code (Pending)
              </h3>
              <div className="space-y-3 max-h-[500px] overflow-y-auto">
                {orders.filter(o => o.status?.toLowerCase() === 'pending' && ['delivery', 'qr', 'qr_code'].includes(o.order_type?.toLowerCase())).length === 0 ? (
                  <p className="text-xs text-slate-500 italic">Ma jiraan dalabyo sugaya.</p>
                ) : (
                  orders
                    .filter(o => o.status?.toLowerCase() === 'pending' && ['delivery', 'qr', 'qr_code'].includes(o.order_type?.toLowerCase()))
                    .map(ord => (
                      <div key={ord.id} className={`p-4 rounded-xl border flex justify-between items-center ${darkMode ? 'bg-slate-800/50 border-slate-700/60' : 'bg-slate-50 border-slate-200'}`}>
                        <div>
                          <span className="text-[10px] bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded font-bold uppercase">{ord.order_type}</span>
                          <h4 className="font-semibold text-sm mt-1">{ord.customer_name || 'Macaamiil'}</h4>
                          <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{ord.total_price} ETB</p>
                        </div>
                        <span className="text-xs px-2.5 py-1 bg-amber-500/10 text-amber-400 rounded-full border border-amber-500/20 font-medium">Pending</span>
                      </div>
                    ))
                )}
              </div>
            </div>

            {/* DHINACA MIDIG: All Preparing Orders */}
            <div className={cardClassName}>
              <h3 className="text-base font-bold mb-4 flex items-center gap-2 text-orange-400">
                <ChefHat size={18} /> Active Preparing Orders (Kitchen)
              </h3>
              <div className="space-y-3 max-h-[500px] overflow-y-auto">
                {orders.filter(o => ['preparing', 'cooking', 'in_progress'].includes(o.status?.toLowerCase())).length === 0 ? (
                  <p className="text-xs text-slate-500 italic">Ma jiraan cuntooyin hadda la diyaarinayo.</p>
                ) : (
                  orders
                    .filter(o => ['preparing', 'cooking', 'in_progress'].includes(o.status?.toLowerCase()))
                    .map(ord => (
                      <div key={ord.id} className={`p-4 rounded-xl border flex justify-between items-center ${darkMode ? 'bg-slate-800/50 border-slate-700/60' : 'bg-slate-50 border-slate-200'}`}>
                        <div>
                          <span className="text-[10px] bg-orange-500/10 text-orange-400 px-2 py-0.5 rounded font-bold uppercase">{ord.order_type || 'Dine-In'}</span>
                          <h4 className="font-semibold text-sm mt-1">Miiska/Macaamiisha: {ord.table_number || ord.customer_name}</h4>
                          <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{ord.total_price} ETB - Waiter: <span className="font-medium text-current">{ord.waiter_name || 'N/A'}</span></p>
                        </div>
                        <span className="text-xs px-2.5 py-1 bg-orange-500/10 text-orange-400 rounded-full border border-orange-500/25 font-semibold animate-pulse">Preparing...</span>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* ROLING SYSTEM: WAITER VIEW */}
        {currentUserRole === 'waiter' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className={cardClassName}>
              <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
                <ShoppingCart size={16} className="text-orange-500" /> Abuurista & Wax ka beddelka Dalabka
              </h3>
              <button 
                onClick={() => setCart([...cart, { id: Date.now(), name: 'Burger Gaar ah', price: 250, quantity: 1 }])}
                className="bg-orange-600 hover:bg-orange-500 px-4 py-2 rounded-xl text-xs font-bold mb-4 text-white transition shadow-md shadow-orange-600/20"
              >
                + Ku dar Cunto (Demo)
              </button>

              <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
                {cart.map((item, i) => (
                  <div key={i} className={`flex justify-between text-xs p-2.5 rounded-lg border ${darkMode ? 'bg-slate-800/50 border-slate-700/50' : 'bg-slate-50 border-slate-200'}`}>
                    <span>{item.name} (x{item.quantity})</span>
                    <span className="text-orange-400 font-bold">{item.price * item.quantity} ETB</span>
                  </div>
                ))}
              </div>

              <button 
                onClick={() => { if(cart.length === 0) return alert('Gaارigu waa madhan yahay!'); setShowPinModal(true); setEnteredPin(''); setErrorMsg(''); }}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition"
              >
                <Send size={16} /> Send to Kitchen (Geli PIN)
              </button>
            </div>

            <div className={cardClassName}>
              <h3 className="text-sm font-bold mb-3">Dalabyadii Hadda Dhacay</h3>
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {loading ? (
                  <div className="flex justify-center p-6 text-orange-500"><Loader2 className="animate-spin" size={24} /></div>
                ) : orders.length === 0 ? (
                  <p className="text-xs text-slate-500 italic">Ma jiraan dalabyo.</p>
                ) : (
                  orders.map(ord => (
                    <div key={ord.id} className={`p-3 rounded-xl border flex justify-between items-center text-xs ${darkMode ? 'bg-slate-800/40 border-slate-700/50' : 'bg-slate-50 border-slate-200'}`}>
                      <div>
                        <span className="font-bold">Waiter: {ord.waiter_name || 'N/A'}</span>
                        <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{ord.total_price} ETB - Status: {ord.status}</p>
                      </div>
                      <button 
                        onClick={() => { 
                          setActiveOrderId(ord.id); 
                          setCart(ord.items || []); 
                          setShowPinModal(true); 
                        }}
                        className="bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 px-3 py-1.5 rounded-lg font-semibold transition"
                      >
                        Wax ka beddel (Edit)
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* PIN POPUP MODAL (Shared for Waiter Actions) */}
        {showPinModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className={`border p-6 rounded-2xl w-80 shadow-2xl ${darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
              <h3 className="text-base font-bold flex items-center gap-2 mb-2 text-orange-400">
                <Lock size={18} /> Geli Waiter PIN-kaaga
              </h3>
              <p className={`text-xs mb-4 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Geli 4-ta lambar si loo diiwaangeliyo magacaaga ama isbeddelka.</p>
              
              <input 
                type="password" 
                maxLength={4}
                value={enteredPin}
                onChange={(e) => setEnteredPin(e.target.value)}
                placeholder="****"
                className={`w-full border rounded-xl px-4 py-3 text-center text-xl tracking-widest outline-none focus:border-orange-500 mb-2 ${darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-100 border-slate-300 text-black'}`}
              />
              {errorMsg && <p className="text-xs text-red-400 mb-3">{errorMsg}</p>}

              <div className="flex gap-2 mt-4">
                <button 
                  onClick={() => setShowPinModal(false)}
                  className={`w-1/2 py-2.5 rounded-xl text-xs font-semibold transition ${darkMode ? 'bg-slate-800 hover:bg-slate-700 text-white' : 'bg-slate-200 hover:bg-slate-300 text-slate-800'}`}
                >
                  Ka laabo
                </button>
                <button 
                  onClick={verifyPinAndSubmit}
                  className="w-1/2 bg-orange-600 hover:bg-orange-500 text-white py-2.5 rounded-xl text-xs font-bold transition shadow-md shadow-orange-600/20"
                >
                  Xaqiiji
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}