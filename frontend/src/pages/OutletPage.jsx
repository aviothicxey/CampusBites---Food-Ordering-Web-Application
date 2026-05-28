import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getOutletById, getMenuByOutlet } from '../api/services';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { PageLoader } from '../components/common/UI';
import toast from 'react-hot-toast';

function MenuCard({ item, onAdd, adding }) {
  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-[0_8px_20px_rgba(0,0,0,0.04)] border border-outline-variant/10 hover:shadow-lg transition-shadow group flex flex-col">
      <div className="relative h-48 overflow-hidden bg-primary/5">
        {item.image
          ? <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          : <div className="w-full h-full flex items-center justify-center"><span className="material-symbols-outlined text-5xl text-primary/20">lunch_dining</span></div>}
        {!item.available && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-white text-xs font-bold bg-black/60 px-3 py-1 rounded-full">Unavailable</span>
          </div>
        )}
        {item.available && (
          <span className="absolute top-3 left-3 glass-tag px-2 py-0.5 rounded text-[10px] font-bold text-on-surface flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500" /> Veg
          </span>
        )}
      </div>
      <div className="p-4 flex flex-col gap-2 flex-1">
        <div className="flex justify-between items-start">
          <h3 className="font-bold text-base text-on-surface leading-tight flex-1">{item.name}</h3>
          <span className="font-bold text-primary text-base ml-2 flex-shrink-0">₹{item.price}</span>
        </div>
        {item.description && <p className="text-secondary text-sm line-clamp-2 flex-1">{item.description}</p>}
        <div className="flex justify-between items-center mt-auto pt-2">
          <div className="flex items-center gap-1">
            <span className="material-symbols-outlined text-base text-tertiary-container material-symbols-filled" style={{fontVariationSettings:"'FILL' 1"}}>star</span>
            <span className="font-bold text-xs">4.5</span>
          </div>
          <button
            onClick={() => onAdd(item._id)}
            disabled={!item.available || adding === item._id}
            className="bg-primary text-on-primary px-5 py-2 rounded-full font-bold text-xs shadow-md hover:shadow-lg active:scale-95 transition-all disabled:opacity-50 flex items-center gap-1"
          >
            {adding === item._id
              ? <div className="w-3 h-3 border-2 border-on-primary border-t-transparent rounded-full animate-spin" />
              : <><span className="material-symbols-outlined text-sm">add</span>Add</>}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function OutletPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const { addToCart, setCartOpen } = useCart();
  const [outlet, setOutlet] = useState(null);
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(null);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('All');

  useEffect(() => {
    Promise.all([getOutletById(id), getMenuByOutlet(id)])
      .then(([oR, mR]) => {
        setOutlet(oR.data.data || oR.data.outlet || oR.data);
        const items = mR.data.data || mR.data.menu || mR.data || [];
        setMenu(Array.isArray(items) ? items : []);
      })
      .catch(() => toast.error('Failed to load outlet'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAdd = async (menuItemId) => {
    if (!user) { navigate('/login'); return; }
    if (isAdmin) { toast.error('Admins cannot order'); return; }
    setAdding(menuItemId);
    const ok = await addToCart(menuItemId, 1);
    if (ok) setCartOpen(true);
    setAdding(null);
  };

  const filtered = menu.filter(i => i.name?.toLowerCase().includes(search.toLowerCase()));
  const available = filtered.filter(i => i.available);
  const unavailable = filtered.filter(i => !i.available);

  if (loading) return <PageLoader />;
  if (!outlet) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <span className="material-symbols-outlined text-5xl text-primary/20 block mb-3">store_mall_directory</span>
        <p className="font-bold text-on-surface">Outlet not found</p>
        <button onClick={() => navigate('/outlets')} className="mt-4 text-primary font-bold text-sm hover:underline">← Back to outlets</button>
      </div>
    </div>
  );

  return (
    <div className="bg-background min-h-screen pb-32">
      {/* Hero Banner */}
      <section className="relative w-full h-[280px] md:h-[380px] overflow-hidden">
        {outlet.image
          ? <img src={outlet.image} alt={outlet.name} className="w-full h-full object-cover" />
          : <div className="w-full h-full bg-gradient-to-br from-primary/20 via-tertiary/10 to-primary/5 flex items-center justify-center">
              <span className="material-symbols-outlined text-8xl text-primary/20">storefront</span>
            </div>}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="absolute bottom-0 left-0 w-full p-5 md:p-10">
          <div className="max-w-screen-xl mx-auto flex flex-col gap-2">
            <div className="flex gap-2 flex-wrap">
              <span className="glass-tag px-3 py-1 rounded-full font-bold text-xs flex items-center gap-1">
                <span className="material-symbols-outlined text-sm material-symbols-filled text-tertiary-container" style={{fontVariationSettings:"'FILL' 1"}}>star</span>4.8
              </span>
              {outlet.timing && (
                <span className="glass-tag px-3 py-1 rounded-full font-bold text-xs flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm">schedule</span>{outlet.timing}
                </span>
              )}
            </div>
            <h1 className="font-bold text-2xl md:text-4xl text-white">{outlet.name}</h1>
            {outlet.description && <p className="text-white/80 text-sm max-w-lg">{outlet.description}</p>}
            <div className="flex items-center gap-3 flex-wrap">
              {!outlet.isSuspended ? (
                <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-green-500/20 backdrop-blur-md border border-green-500/30">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-[10px] font-bold text-white uppercase tracking-wider">Open Now</span>
                </div>
              ) : (
                <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-red-500/20 backdrop-blur-md border border-red-500/30">
                  <div className="w-2 h-2 rounded-full bg-red-500" />
                  <span className="text-[10px] font-bold text-white uppercase tracking-wider">Closed</span>
                </div>
              )}
            </div>
          </div>
        </div>
        {/* Back button */}
        <button onClick={() => navigate(-1)} className="absolute top-20 left-5 glass-tag w-10 h-10 rounded-full flex items-center justify-center shadow-md hover:bg-white/90 transition-colors">
          <span className="material-symbols-outlined text-on-surface text-xl">arrow_back</span>
        </button>
      </section>

      {/* Sticky search + tab */}
      <nav className="sticky top-16 z-40 bg-surface/90 backdrop-blur-md border-b border-outline-variant/20">
        <div className="max-w-screen-xl mx-auto px-5 md:px-10">
          <div className="flex items-center gap-4 h-14">
            <div className="relative flex-1 max-w-xs">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-secondary text-lg">search</span>
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-surface-container-low rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 border-none"
                placeholder="Search menu..."
              />
            </div>
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              {['All', 'Available', 'Unavailable'].map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-full font-bold text-xs whitespace-nowrap transition-all ${activeTab === tab ? 'bg-primary text-on-primary shadow-sm' : 'text-secondary hover:text-primary'}`}>
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>
      </nav>

      {/* Menu */}
      <section className="max-w-screen-xl mx-auto px-5 md:px-10 mt-6">
        {menu.length === 0 ? (
          <div className="text-center py-20">
            <span className="material-symbols-outlined text-5xl text-primary/20 block mb-3">restaurant_menu</span>
            <p className="font-bold text-on-surface">No menu items yet</p>
          </div>
        ) : (
          <>
            {(activeTab === 'All' || activeTab === 'Available') && available.length > 0 && (
              <div className="mb-10">
                <div className="flex justify-between items-end mb-5">
                  <div>
                    <h2 className="font-bold text-xl text-on-surface">Menu</h2>
                    <p className="text-secondary text-sm">{available.length} items available</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {available.map(item => <MenuCard key={item._id} item={item} onAdd={handleAdd} adding={adding} />)}
                </div>
              </div>
            )}
            {(activeTab === 'All' || activeTab === 'Unavailable') && unavailable.length > 0 && (
              <div className="opacity-60">
                <h3 className="font-bold text-sm text-secondary uppercase tracking-wider mb-4">Currently Unavailable</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {unavailable.map(item => <MenuCard key={item._id} item={item} onAdd={handleAdd} adding={adding} />)}
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* Sticky view cart */}
      {user && !isAdmin && (
        <div className="fixed bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 z-40">
          <button
            onClick={() => setCartOpen(true)}
            className="bg-primary text-on-primary px-8 py-4 rounded-full font-bold shadow-[0_8px_24px_rgba(153,71,0,0.4)] hover:shadow-[0_12px_32px_rgba(153,71,0,0.5)] hover:-translate-y-0.5 transition-all flex items-center gap-3"
          >
            <span className="material-symbols-outlined">shopping_cart</span>
            View Cart
          </button>
        </div>
      )}
    </div>
  );
}
