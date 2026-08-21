import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getAllOutlets, searchMenuItems } from '../api/services';
import { useAuth } from '../context/AuthContext';

const RECENT_KEY_BASE = 'cb_recent_searches';
const TRENDING = ['#BurgerWeek', '#LatteArt', '#MidnightSnacks', '#HealthyBowls', 'Lapinoz', 'Main Canteen'];

function normalizeQuery(value) {
  return (value || '').trim().toLowerCase();
}

function getAltQuery(value) {
  if (value.endsWith('s') && value.length > 3) return value.slice(0, -1);
  return '';
}

function OutletCard({ outlet, featured }) {
  const navigate = useNavigate();

  if (featured) {
    return (
      <div onClick={() => navigate(`/outlet/${outlet._id}`)}
        className="bg-white rounded-2xl overflow-hidden shadow-[0_20px_40px_rgba(0,0,0,0.04)] group cursor-pointer md:col-span-2 flex flex-col md:flex-row hover:shadow-xl transition-all">
        <div className="relative md:w-1/2 h-48 md:h-64 overflow-hidden">
          {outlet.image
            ? <img src={outlet.image} alt={outlet.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/>
            : <div className="w-full h-full bg-gradient-to-br from-primary/15 to-tertiary/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-7xl text-primary/20">storefront</span>
              </div>}
          <div className="absolute top-4 left-4 glass-tag px-3 py-1 rounded-full flex items-center gap-1.5">
            <span className="material-symbols-outlined text-sm text-tertiary-container" style={{fontVariationSettings:"'FILL' 1"}}>star</span>
            <span className="font-bold text-xs text-on-surface">4.8</span>
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/30 hidden md:block"/>
        </div>
        <div className="p-6 flex flex-col justify-between md:w-1/2">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-primary-container/20 text-primary font-bold text-[10px] px-2 py-0.5 rounded uppercase tracking-wider">Top Pick</span>
              {!outlet.isSuspended && <span className="flex items-center gap-1 text-[10px] font-bold text-green-600"><span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"/>Open</span>}
            </div>
            <h3 className="font-bold text-xl text-on-surface group-hover:text-primary transition-colors">{outlet.name}</h3>
            <p className="text-secondary text-sm mt-1 leading-relaxed line-clamp-3">{outlet.description || 'Great campus food, fast pickup'}</p>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs text-secondary font-bold">
              <span className="material-symbols-outlined text-primary text-base">schedule</span>
              {outlet.timing || '10-15 min'}
            </div>
            <button className="bg-primary text-on-primary px-5 py-2.5 rounded-full font-bold text-xs shadow-md hover:shadow-lg active:scale-95 transition-all">
              Order Now →
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div onClick={() => navigate(`/outlet/${outlet._id}`)}
      className="bg-white rounded-2xl overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.04)] group cursor-pointer hover:shadow-xl transition-all hover:-translate-y-0.5">
      <div className="relative h-40 overflow-hidden">
        {outlet.image
          ? <img src={outlet.image} alt={outlet.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/>
          : <div className="w-full h-full bg-gradient-to-br from-primary/10 to-tertiary/10 flex items-center justify-center">
              <span className="material-symbols-outlined text-5xl text-primary/20">storefront</span>
            </div>}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"/>
        <div className="absolute bottom-3 left-3">
          <div className="flex items-center gap-1.5 text-white">
            <span className="material-symbols-outlined text-sm text-tertiary-container" style={{fontVariationSettings:"'FILL' 1"}}>star</span>
            <span className="font-bold text-xs">4.8</span>
          </div>
        </div>
        <div className="absolute top-3 right-3">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${outlet.isSuspended ? 'bg-error/80 text-white' : 'bg-green-500/90 text-white'}`}>
            {outlet.isSuspended ? 'Closed' : 'Open'}
          </span>
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-bold text-sm text-on-surface group-hover:text-primary transition-colors">{outlet.name}</h3>
        {outlet.description && <p className="text-secondary text-xs mt-0.5 line-clamp-1">{outlet.description}</p>}
        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center gap-1 text-xs text-secondary font-bold">
            <span className="material-symbols-outlined text-primary text-sm">schedule</span>
            {outlet.timing || '10-15 min'}
          </div>
          <span className="text-primary font-bold text-xs flex items-center gap-0.5">Order <span className="material-symbols-outlined text-sm">arrow_forward</span></span>
        </div>
      </div>
    </div>
  );
}

export default function SearchPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [outlets, setOutlets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [menuMatchOutletIds, setMenuMatchOutletIds] = useState([]);

  // Scope recent searches to the logged-in user so different accounts on the
  // same browser don't share (or overwrite) each other's search history.
  const recentKey = `${RECENT_KEY_BASE}_${user?._id || user?.id || 'guest'}`;
  const [recentSearches, setRecentSearches] = useState(() => {
    try { return JSON.parse(localStorage.getItem(recentKey) || '[]'); } catch { return []; }
  });

  useEffect(() => {
    try { setRecentSearches(JSON.parse(localStorage.getItem(recentKey) || '[]')); }
    catch { setRecentSearches([]); }
  }, [recentKey]);

  useEffect(() => {
    getAllOutlets()
      .then(r => setOutlets(r.data.data || r.data.outlets || r.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const q = searchParams.get('q') || '';
    setQuery(q);
  }, [searchParams]);

  const normalizedQuery = normalizeQuery(query);
  const altQuery = getAltQuery(normalizedQuery);
  const menuSearchTerm = altQuery || normalizedQuery;

  useEffect(() => {
    if (menuSearchTerm.length < 2) {
      setMenuMatchOutletIds([]);
      return;
    }

    let isActive = true;
    searchMenuItems(menuSearchTerm)
      .then(r => {
        const ids = r.data?.data || r.data || [];
        if (isActive) setMenuMatchOutletIds(ids.map(String));
      })
      .catch(() => {
        if (isActive) setMenuMatchOutletIds([]);
      });

    return () => { isActive = false; };
  }, [menuSearchTerm]);

  const handleSearch = (q) => {
    const trimmed = q.trim();
    setQuery(trimmed);
    if (trimmed) {
      setSearchParams({ q: trimmed });
      const updated = [trimmed, ...recentSearches.filter(s => s !== trimmed)].slice(0, 6);
      setRecentSearches(updated);
      localStorage.setItem(recentKey, JSON.stringify(updated));
    } else {
      setSearchParams({});
    }
  };

  const clearRecent = () => {
    setRecentSearches([]);
    localStorage.removeItem(recentKey);
  };

  const keywords = [normalizedQuery, altQuery].filter(Boolean);
  const hasQuery = menuSearchTerm.length > 1;
  const menuMatchSet = new Set(menuMatchOutletIds);

  const matchesText = (value) =>
    keywords.some(k => value?.toLowerCase().includes(k));

  const filtered = hasQuery
    ? outlets.filter(o => {
        const nameMatch = matchesText(o.name);
        const descMatch = matchesText(o.description);
        const menuMatch = menuMatchSet.has(String(o._id));
        return nameMatch || descMatch || menuMatch;
      })
    : outlets;

  return (
    <div className="bg-background min-h-screen pb-28">
      <main className="pt-20 pb-10 px-5 md:px-10 max-w-screen-xl mx-auto">

        {/* Search bar + filter chips */}
        <section className="mt-4 mb-6">
          <div className="relative group">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary transition-colors text-xl">search</span>
            <input
              autoFocus
              value={query}
              onChange={e => handleSearch(e.target.value)}
              className="w-full h-14 pl-12 pr-12 bg-surface-container-low border-none rounded-xl font-medium focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-outline/60 shadow-sm text-sm outline-none"
              placeholder="Search outlets or menu items — burger, pizza, coffee..."
            />
            {query && (
              <button onClick={() => handleSearch('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full hover:bg-surface-container-high flex items-center justify-center transition-colors">
                <span className="material-symbols-outlined text-secondary text-lg">close</span>
              </button>
            )}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left sidebar */}
          <aside className="lg:col-span-4 space-y-5">
            {recentSearches.length > 0 && (
              <div className="glass-card p-6 rounded-xl border border-white/60">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold text-base text-on-surface">Recent Searches</h3>
                  <button onClick={clearRecent} className="text-primary font-bold text-xs hover:underline">Clear</button>
                </div>
                <ul className="space-y-2.5">
                  {recentSearches.map(s => (
                    <li key={s} onClick={() => handleSearch(s)}
                      className="flex items-center gap-3 text-secondary hover:text-primary cursor-pointer group transition-colors">
                      <span className="material-symbols-outlined text-outline group-hover:text-primary transition-colors text-lg">history</span>
                      <span className="font-medium text-sm">{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="glass-card p-6 rounded-xl border border-white/60 overflow-hidden relative">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <span className="material-symbols-outlined text-8xl">trending_up</span>
              </div>
              <h3 className="font-bold text-base text-on-surface mb-4">Trending Near You</h3>
              <div className="flex flex-wrap gap-2">
                {TRENDING.map(tag => (
                  <button key={tag} onClick={() => handleSearch(tag.replace('#', ''))}
                    className="px-3 py-1.5 bg-surface-container-highest rounded-lg font-bold text-xs text-on-surface-variant hover:bg-primary/10 hover:text-primary transition-colors">
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick category shortcuts */}
            <div className="glass-card p-6 rounded-xl border border-white/60">
              <h3 className="font-bold text-base text-on-surface mb-4">Browse by Type</h3>
              <div className="space-y-2">
                {[
                  { icon: 'lunch_dining', label: 'Burgers', q: 'burger' },
                  { icon: 'local_pizza',  label: 'Pizza',   q: 'pizza' },
                  { icon: 'coffee',       label: 'Coffee',  q: 'coffee' },
                  { icon: 'ramen_dining', label: 'Noodles', q: 'noodles' },
                  { icon: 'icecream',     label: 'Desserts',q: 'desserts' },
                ].map(c => (
                  <button key={c.label} onClick={() => handleSearch(c.q)}
                    className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-surface-container-low transition-colors group text-left">
                    <span className="material-symbols-outlined text-primary text-xl">{c.icon}</span>
                    <span className="font-bold text-sm text-on-surface group-hover:text-primary transition-colors">{c.label}</span>
                    <span className="material-symbols-outlined text-secondary text-sm ml-auto group-hover:translate-x-1 transition-transform">arrow_forward</span>
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Right: results */}
          <div className="lg:col-span-8">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-xl text-on-surface">
                {hasQuery ? `Results for "${query}"` : 'All Outlets'}
              </h2>
              <span className="text-secondary font-bold text-xs">{filtered.length} outlet{filtered.length !== 1 ? 's' : ''}</span>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[...Array(6)].map((_,i) => (
                  <div key={i} className={`bg-white rounded-2xl overflow-hidden border border-outline-variant/10 ${i===0 ? 'md:col-span-2' : ''}`}>
                    <div className={`${i===0 ? 'h-64' : 'h-40'} shimmer`}/>
                    <div className="p-4 space-y-2">
                      <div className="h-4 shimmer rounded-full w-3/4"/>
                      <div className="h-3 shimmer rounded-full w-1/2"/>
                    </div>
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-20">
                <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="material-symbols-outlined text-4xl text-primary/30">search_off</span>
                </div>
                <p className="font-bold text-on-surface">No outlets match "{query}"</p>
                <p className="text-secondary text-sm mt-1">Try a different keyword or outlet name</p>
                <button onClick={() => handleSearch('')} className="mt-4 text-primary font-bold text-sm hover:underline">Show all outlets</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filtered.map((outlet, i) => (
                  <OutletCard key={outlet._id} outlet={outlet} featured={i === 0 && !hasQuery} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}