import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  adminGetOutletOrders, adminUpdateOrderStatus, adminGetOrdersCount, adminGetRevenue,
  adminAddMenuItem, adminUpdateMenuItem, adminDeleteMenuItem, getAllOutlets, getMenuByOutlet
} from '../api/services';
import toast from 'react-hot-toast';

const STATUSES = ['pending','accepted','preparing','ready','completed','cancelled'];
const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-700', accepted: 'bg-blue-100 text-blue-700',
  preparing: 'bg-orange-100 text-orange-700', ready: 'bg-green-100 text-green-700',
  completed: 'bg-purple-100 text-purple-700', cancelled: 'bg-red-100 text-red-700',
};

const NAV_ITEMS = [
  { key: 'overview', icon: 'insert_chart', label: 'Analytics' },
  { key: 'orders',   icon: 'receipt_long', label: 'Live Orders' },
  { key: 'menu',     icon: 'restaurant_menu', label: 'Manage Menu' },
];

/* ─── Stat Card ─── */
function StatCard({ icon, label, value, sub, ring }) {
  return (
    <div className={`glass-card p-6 rounded-xl shadow-[0_8px_32px_rgba(0,0,0,0.04)] flex flex-col justify-between ${ring ? 'ring-1 ring-primary/20' : ''}`}>
      <div className="flex justify-between items-start mb-3">
        <div>
          <p className="font-bold text-xs text-secondary uppercase tracking-wider">{label}</p>
          <h2 className="font-extrabold text-3xl text-on-surface mt-1">{value ?? '—'}</h2>
        </div>
        <div className="bg-primary/10 p-2 rounded-xl">
          <span className="material-symbols-outlined text-primary text-xl">{icon}</span>
        </div>
      </div>
      {sub && <p className="font-bold text-xs text-green-600 flex items-center gap-1"><span className="material-symbols-outlined text-sm">trending_up</span>{sub}</p>}
    </div>
  );
}

/* ─── Order Row ─── */
function OrderRow({ order, onStatus }) {
  const [updating, setUpdating] = useState(false);
  const next = { pending:'accepted', accepted:'preparing', preparing:'ready', ready:'completed' };

  const advance = async () => {
    if (!next[order.status]) return;
    setUpdating(true);
    try { await onStatus(order._id, next[order.status]); }
    finally { setUpdating(false); }
  };

  return (
    <div className="bg-white rounded-2xl p-4 border border-outline-variant/10 shadow-sm flex flex-col md:flex-row md:items-center gap-4">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="font-bold text-sm text-on-surface">Order #{order._id?.slice(-4).toUpperCase()}</span>
          <span className={`px-2 py-0.5 rounded-full font-bold text-xs ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-600'}`}>{order.status}</span>
        </div>
        <p className="text-secondary text-xs mt-0.5">{order.items?.length || 0} items · ₹{order.totalPrice} · {order.paymentMethod}</p>
        <div className="flex flex-wrap gap-1 mt-2">
          {order.items?.slice(0,3).map((it, i) => (
            <span key={i} className="text-[10px] font-bold bg-surface-container px-2 py-0.5 rounded-full text-on-surface-variant">{it.name} ×{it.quantity}</span>
          ))}
        </div>
      </div>
      <div className="flex gap-2 flex-shrink-0 flex-wrap">
        {next[order.status] && (
          <button onClick={advance} disabled={updating}
            className="px-4 py-2 bg-primary text-on-primary rounded-xl font-bold text-xs shadow-sm hover:shadow-md active:scale-95 transition-all disabled:opacity-60 flex items-center gap-1">
            {updating ? <div className="w-3 h-3 border-2 border-on-primary border-t-transparent rounded-full animate-spin" /> : null}
            → {next[order.status]}
          </button>
        )}
        {order.status !== 'cancelled' && order.status !== 'completed' && (
          <button onClick={() => onStatus(order._id, 'cancelled')}
            className="px-3 py-2 border border-error/30 text-error rounded-xl font-bold text-xs hover:bg-error-container/20 transition-all">Cancel</button>
        )}
      </div>
    </div>
  );
}

/* ─── Menu Tab ─── */
function MenuTab({ outletId }) {
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [form, setForm] = useState({ name:'', price:'', description:'', available:true });

  const load = useCallback(async () => {
    if (!outletId) return;
    setLoading(true);
    try { const r = await getMenuByOutlet(outletId); setMenu(r.data.data || r.data.menu || r.data || []); }
    catch {} finally { setLoading(false); }
  }, [outletId]);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setEditing(null); setForm({ name:'', price:'', description:'', available:true }); setModal(true); };
  const openEdit = (item) => { setEditing(item); setForm({ name:item.name, price:String(item.price), description:item.description||'', available:item.available }); setModal(true); };

  const save = async () => {
    if (!form.name || !form.price) { toast.error('Name and price required'); return; }
    setSaving(true);
    const payload = { ...form, outletId, price: parseFloat(form.price), available: Boolean(form.available) };
    try {
      if (editing) { await adminUpdateMenuItem(editing._id, payload); toast.success('Updated!'); }
      else { await adminAddMenuItem(payload); toast.success('Added!'); }
      setModal(false); load();
    } catch(err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const del = async (id) => {
    if (!confirm('Delete this item?')) return;
    setDeleting(id);
    try { await adminDeleteMenuItem(id); setMenu(p => p.filter(i => i._id !== id)); toast.success('Deleted!'); }
    catch { toast.error('Delete failed'); }
    finally { setDeleting(null); }
  };

  const toggleAvail = async (item) => {
    try {
      await adminUpdateMenuItem(item._id, { ...item, available: !item.available });
      setMenu(prev => prev.map(i => i._id === item._id ? {...i, available: !i.available} : i));
      toast.success(item.available ? 'Marked unavailable' : 'Marked available');
    } catch { toast.error('Failed to update'); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-bold text-2xl text-on-surface">Manage Menu</h2>
          <p className="text-secondary text-sm">{menu.length} items · {menu.filter(i=>i.available).length} available</p>
        </div>
        <button onClick={openAdd} className="bg-primary text-on-primary px-5 py-3 rounded-2xl font-bold text-sm shadow-md hover:-translate-y-0.5 active:scale-95 transition-all flex items-center gap-2">
          <span className="material-symbols-outlined">add</span> Add Item
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">{[...Array(4)].map((_,i) => <div key={i} className="h-20 shimmer rounded-2xl"/>)}</div>
      ) : menu.length === 0 ? (
        <div className="text-center py-16">
          <span className="material-symbols-outlined text-5xl text-primary/20 block mb-3">restaurant_menu</span>
          <p className="font-bold text-on-surface">No menu items yet</p>
          <button onClick={openAdd} className="mt-4 text-primary font-bold text-sm hover:underline">Add your first item</button>
        </div>
      ) : (
        <div className="space-y-3">
          {menu.map(item => (
            <div key={item._id} className="bg-white rounded-2xl p-4 border border-outline-variant/10 shadow-sm flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-primary/5 overflow-hidden flex-shrink-0">
                {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-cover"/> : <div className="w-full h-full flex items-center justify-center"><span className="material-symbols-outlined text-primary/30">lunch_dining</span></div>}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-sm text-on-surface truncate">{item.name}</h4>
                  {!item.available && <span className="text-[10px] font-bold bg-error-container/30 text-error px-2 py-0.5 rounded-full">Out of Stock</span>}
                </div>
                <p className="font-bold text-primary text-sm">₹{item.price}</p>
                {item.description && <p className="text-secondary text-xs line-clamp-1">{item.description}</p>}
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button onClick={() => toggleAvail(item)}
                  className={`relative w-11 h-6 rounded-full transition-colors ${item.available ? 'bg-primary' : 'bg-surface-container-highest'}`}>
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${item.available ? 'left-6' : 'left-1'}`}/>
                </button>
                <button onClick={() => openEdit(item)} className="w-8 h-8 rounded-xl hover:bg-surface-container-high flex items-center justify-center transition-colors">
                  <span className="material-symbols-outlined text-secondary text-lg">edit</span>
                </button>
                <button onClick={() => del(item._id)} disabled={deleting === item._id}
                  className="w-8 h-8 rounded-xl hover:bg-error-container/20 flex items-center justify-center transition-colors">
                  {deleting === item._id ? <div className="w-3 h-3 border-2 border-error border-t-transparent rounded-full animate-spin"/> : <span className="material-symbols-outlined text-error text-lg">delete</span>}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-4">
          <div className="glass-panel rounded-3xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex justify-between items-center mb-5">
              <h3 className="font-bold text-lg text-on-surface">{editing ? 'Edit Item' : 'Add Menu Item'}</h3>
              <button onClick={() => setModal(false)} className="w-8 h-8 rounded-full hover:bg-surface-container-high flex items-center justify-center">
                <span className="material-symbols-outlined text-secondary">close</span>
              </button>
            </div>
            <div className="space-y-4">
              {[['name','Item Name','text'],['price','Price (₹)','number'],['description','Description (optional)','text']].map(([field, label, type]) => (
                <div key={field}>
                  <label className="font-bold text-xs text-on-surface-variant uppercase tracking-wider block mb-1 ml-1">{label}</label>
                  <input type={type} value={form[field]} onChange={e => setForm({...form, [field]: e.target.value})}
                    className="w-full h-12 px-4 bg-surface-container-low border-none rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all outline-none" />
                </div>
              ))}
              <label className="flex items-center justify-between p-4 bg-surface-container-low rounded-xl cursor-pointer">
                <span className="font-bold text-sm text-on-surface">Available</span>
                <div onClick={() => setForm({...form, available: !form.available})}
                  className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${form.available ? 'bg-primary' : 'bg-surface-container-highest'}`}>
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.available ? 'left-6' : 'left-1'}`}/>
                </div>
              </label>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setModal(false)} className="flex-1 py-3 border border-outline-variant/50 rounded-xl font-bold text-sm text-on-surface hover:bg-surface-container-low transition-colors">Cancel</button>
              <button onClick={save} disabled={saving} className="flex-1 py-3 bg-primary text-on-primary rounded-xl font-bold text-sm shadow-md active:scale-95 transition-all disabled:opacity-60 flex items-center justify-center gap-2">
                {saving ? <div className="w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full animate-spin"/> : null}
                {editing ? 'Save Changes' : 'Add Item'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Main Component ─── */
export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({ total: null, revenue: null, pending: null });
  const [loading, setLoading] = useState(true);
  const [outletId, setOutletId] = useState(user?.outletId || null);

  const loadOrders = useCallback(async () => {
    try { const r = await adminGetOutletOrders(); setOrders(r.data.data || r.data.orders || r.data || []); }
    catch {}
  }, []);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      try {
        const [cR, rR] = await Promise.all([adminGetOrdersCount(), adminGetRevenue()]);
        setStats({ total: cR.data.data?.total ?? cR.data.total, revenue: rR.data.data?.revenue ?? rR.data.revenue, pending: cR.data.data?.pending ?? cR.data.pending });
        if (!outletId) {
          const oR = await getAllOutlets();
          const outlets = oR.data.data || oR.data.outlets || oR.data || [];
          const myOutlet = outlets.find(o => o.adminId === user?._id || o.admin === user?._id) || outlets[0];
          if (myOutlet) setOutletId(myOutlet._id);
        }
      } catch {}
      await loadOrders();
      setLoading(false);
    };
    init();
  }, [loadOrders, outletId, user]);

  const handleStatus = async (id, status) => {
    try {
      await adminUpdateOrderStatus({ orderId: id, status });
      setOrders(prev => prev.map(o => o._id === id ? {...o, status} : o));
      toast.success(`Order marked as ${status}`);
    } catch { toast.error('Update failed'); }
  };

  const pendingOrders = orders.filter(o => ['pending','accepted','preparing','ready'].includes(o.status));
  const completedOrders = orders.filter(o => ['completed','cancelled'].includes(o.status));
  const initials = user?.name?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) || 'A';

  return (
    <div className="bg-background min-h-screen flex">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col h-screen w-64 border-r border-outline-variant/10 bg-surface shadow-xl z-40 fixed top-0 left-0 overflow-y-auto">
        <div className="flex flex-col h-full py-6">
          <div className="px-6 mb-8">
            <span className="font-extrabold text-xl text-primary tracking-tight">CampusBites</span>
            <div className="mt-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary text-sm">{initials}</div>
              <div>
                <p className="font-bold text-sm text-on-surface leading-tight">{user?.name || 'Admin'}</p>
                <p className="text-secondary text-xs">Outlet Admin</p>
              </div>
            </div>
          </div>
          <nav className="flex-1 px-3 space-y-1">
            {NAV_ITEMS.map(item => (
              <button key={item.key} onClick={() => setTab(item.key)}
                className={`w-full text-left m-1 p-3 rounded-xl flex items-center gap-3 transition-all ${tab === item.key ? 'bg-primary-container/20 text-on-primary-container font-bold' : 'text-on-surface-variant hover:bg-surface-container-highest'}`}>
                <span className="material-symbols-outlined text-xl">{item.icon}</span>
                <span className="text-sm">{item.label}</span>
              </button>
            ))}
          </nav>
          <div className="px-6 pt-4 border-t border-outline-variant/10">
            <button onClick={() => { logout(); navigate('/'); }} className="flex items-center gap-2 text-secondary hover:text-error transition-colors text-sm font-bold">
              <span className="material-symbols-outlined text-lg">logout</span> Logout
            </button>
          </div>
          <div className="px-6 pt-3">
            <p className="text-xs text-secondary">CampusBites Admin v1.0</p>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="fixed top-0 left-0 right-0 md:left-64 z-40 bg-surface/80 backdrop-blur-xl border-b border-outline-variant/20 shadow-[0_8px_32px_rgba(0,0,0,0.04)] h-16 flex justify-between items-center px-5 md:px-10">
          <h1 className="font-bold text-lg text-on-surface">
            {tab === 'overview' ? 'Dashboard Overview' : tab === 'orders' ? 'Live Orders' : 'Manage Menu'}
          </h1>
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/notifications')} className="p-2 rounded-full hover:bg-primary/10 transition-colors">
              <span className="material-symbols-outlined text-primary">notifications</span>
            </button>
            <button onClick={() => { logout(); navigate('/'); }} className="p-2 rounded-full hover:bg-error/10 transition-colors md:hidden">
              <span className="material-symbols-outlined text-error">logout</span>
            </button>
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary text-xs md:hidden">{initials}</div>
          </div>
        </header>

        <main className="pt-20 pb-24 px-5 md:px-10 md:pt-8 space-y-6">
          {/* Mobile nav chips */}
          <div className="flex gap-2 md:hidden overflow-x-auto no-scrollbar pb-1">
            {NAV_ITEMS.map(item => (
              <button key={item.key} onClick={() => setTab(item.key)}
                className={`px-4 py-2 rounded-full font-bold text-xs whitespace-nowrap flex items-center gap-1.5 ${tab === item.key ? 'bg-primary text-on-primary shadow-sm' : 'bg-surface-container text-on-surface-variant'}`}>
                <span className="material-symbols-outlined text-sm">{item.icon}</span>{item.label}
              </button>
            ))}
          </div>

          {/* OVERVIEW TAB */}
          {tab === 'overview' && (
            <>
              <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatCard icon="receipt_long" label="Total Orders" value={loading ? '—' : stats.total} sub={stats.total ? '12% vs yesterday' : null} />
                <StatCard icon="payments" label="Revenue" value={loading ? '—' : `₹${(stats.revenue||0).toLocaleString()}`} sub="Daily target: 85%" />
                <StatCard icon="timer" label="Pending" value={loading ? '—' : pendingOrders.length} ring />
              </section>

              {/* Recent orders preview */}
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-lg text-on-surface">Live Orders</h3>
                  <button onClick={() => setTab('orders')} className="text-primary font-bold text-xs hover:underline flex items-center gap-1">
                    View all <span className="material-symbols-outlined text-sm">arrow_forward</span>
                  </button>
                </div>
                {loading ? (
                  <div className="space-y-3">{[...Array(3)].map((_,i) => <div key={i} className="h-24 shimmer rounded-2xl"/>)}</div>
                ) : pendingOrders.length === 0 ? (
                  <div className="text-center py-10 glass-card rounded-2xl">
                    <span className="material-symbols-outlined text-4xl text-primary/20 block mb-2">check_circle</span>
                    <p className="font-bold text-on-surface text-sm">All orders fulfilled!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {pendingOrders.slice(0,5).map(o => <OrderRow key={o._id} order={o} onStatus={handleStatus}/>)}
                  </div>
                )}
              </section>

              {/* Simple bar chart visualization */}
              <section className="glass-card p-6 rounded-2xl border border-white/60">
                <h3 className="font-bold text-base text-on-surface mb-5">Order Status Breakdown</h3>
                <div className="space-y-3">
                  {['pending','accepted','preparing','ready','completed'].map(s => {
                    const count = orders.filter(o => o.status === s).length;
                    const pct = orders.length ? Math.round((count/orders.length)*100) : 0;
                    const clr = { pending:'bg-yellow-400', accepted:'bg-blue-400', preparing:'bg-primary', ready:'bg-green-500', completed:'bg-purple-400' }[s];
                    return (
                      <div key={s} className="flex items-center gap-3">
                        <span className="text-xs font-bold text-secondary capitalize w-20 flex-shrink-0">{s}</span>
                        <div className="flex-1 h-2.5 bg-surface-container rounded-full overflow-hidden">
                          <div className={`h-full ${clr} rounded-full transition-all duration-700`} style={{width:`${pct}%`}}/>
                        </div>
                        <span className="text-xs font-bold text-on-surface w-8 text-right">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {/* ORDERS TAB */}
          {tab === 'orders' && (
            <>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-2xl text-on-surface">Live Orders</h2>
                  <p className="text-secondary text-sm">{pendingOrders.length} active · {completedOrders.length} completed</p>
                </div>
                <button onClick={loadOrders} className="p-2 rounded-full hover:bg-surface-container-high transition-colors">
                  <span className="material-symbols-outlined text-secondary">refresh</span>
                </button>
              </div>

              {loading ? (
                <div className="space-y-3">{[...Array(5)].map((_,i) => <div key={i} className="h-24 shimmer rounded-2xl"/>)}</div>
              ) : orders.length === 0 ? (
                <div className="text-center py-20">
                  <span className="material-symbols-outlined text-5xl text-primary/20 block mb-3">receipt_long</span>
                  <p className="font-bold text-on-surface">No orders yet</p>
                </div>
              ) : (
                <>
                  {pendingOrders.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="font-bold text-sm text-on-surface uppercase tracking-wider flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-primary animate-pulse"/>Active
                      </h3>
                      {pendingOrders.map(o => <OrderRow key={o._id} order={o} onStatus={handleStatus}/>)}
                    </div>
                  )}
                  {completedOrders.length > 0 && (
                    <div className="space-y-3 opacity-70">
                      <h3 className="font-bold text-sm text-secondary uppercase tracking-wider">Completed</h3>
                      {completedOrders.slice(0,10).map(o => <OrderRow key={o._id} order={o} onStatus={handleStatus}/>)}
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {/* MENU TAB */}
          {tab === 'menu' && <MenuTab outletId={outletId} />}
        </main>
      </div>
    </div>
  );
}