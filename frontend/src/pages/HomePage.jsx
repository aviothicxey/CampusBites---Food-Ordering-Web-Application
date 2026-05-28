import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getAllOutlets } from '../api/services';

const CATEGORIES = [
  { icon: 'lunch_dining', label: 'Burgers',  query: 'burger' },
  { icon: 'local_pizza',  label: 'Pizza',    query: 'pizza' },
  { icon: 'coffee',       label: 'Coffee',   query: 'coffee' },
  { icon: 'ramen_dining', label: 'Noodles',  query: 'noodles' },
  { icon: 'icecream',     label: 'Desserts', query: 'desserts' },
];

function OutletCard({ outlet }) {
  const navigate = useNavigate();
  return (
    <div onClick={() => navigate(`/outlet/${outlet._id}`)}
      className="group cursor-pointer bg-white rounded-2xl overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.04)] hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-outline-variant/5">
      <div className="relative h-48 overflow-hidden">
        {outlet.image
          ? <img src={outlet.image} alt={outlet.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/>
          : <div className="w-full h-full bg-gradient-to-br from-primary/10 to-tertiary/10 flex items-center justify-center">
              <span className="material-symbols-outlined text-6xl text-primary/20">storefront</span>
            </div>}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"/>
        <div className="absolute top-3 right-3">
          <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${outlet.isSuspended ? 'bg-error/80 text-white' : 'bg-green-500/90 text-white'} backdrop-blur-sm`}>
            {outlet.isSuspended ? 'Closed' : 'Open'}
          </span>
        </div>
        <div className="absolute top-3 left-3 glass-tag px-2 py-0.5 rounded-full flex items-center gap-1">
          <span className="material-symbols-outlined text-sm text-tertiary-container" style={{fontVariationSettings:"'FILL' 1"}}>star</span>
          <span className="font-bold text-xs text-on-surface">4.8</span>
        </div>
        {outlet.isSuspended && <div className="absolute inset-0 bg-black/30"/>}
      </div>
      <div className="p-4">
        <h4 className="font-bold text-base text-on-surface group-hover:text-primary transition-colors leading-tight">{outlet.name}</h4>
        {outlet.description && <p className="text-secondary text-xs mt-0.5 line-clamp-1">{outlet.description}</p>}
        <div className="flex items-center gap-1.5 mt-3">
          <span className="material-symbols-outlined text-primary text-sm">schedule</span>
          <span className="font-bold text-xs text-primary">{outlet.timing || '10-15 min'}</span>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [outlets, setOutlets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState(searchParams.get('q') || '');

  useEffect(() => {
    getAllOutlets()
      .then(r => setOutlets(r.data.data || r.data.outlets || r.data || []))
      .catch(() => setError('Failed to load outlets. Please try again.'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = outlets.filter(o =>
    o.name?.toLowerCase().includes(search.toLowerCase()) ||
    o.description?.toLowerCase().includes(search.toLowerCase())
  );
  const active = filtered.filter(o => !o.isSuspended);
  const suspended = filtered.filter(o => o.isSuspended);

  return (
    <div className="bg-background min-h-screen pb-32">
      <main className="pt-24 pb-8 px-5 md:px-10 max-w-screen-xl mx-auto">
        {/* Page header */}
        <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="font-extrabold text-3xl md:text-4xl text-on-surface tracking-tight">All Outlets</h1>
            <p className="text-secondary text-sm mt-1">
              {loading ? 'Loading...' : `${active.length} open now`}
            </p>
          </div>
          {/* Search */}
          <div className="relative w-full md:max-w-sm">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-secondary text-lg">search</span>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full h-12 pl-11 pr-10 bg-surface-container-low border-none rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all outline-none placeholder:text-secondary/60"
              placeholder="Search outlets..."
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full hover:bg-surface-container-high flex items-center justify-center">
                <span className="material-symbols-outlined text-secondary text-sm">close</span>
              </button>
            )}
          </div>
        </div>

        {/* Category chips */}
        <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-2 mb-6">
          {CATEGORIES.map(c => (
            <button key={c.label} onClick={() => navigate(`/search?q=${encodeURIComponent(c.query)}`)}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-outline-variant/30 rounded-full font-bold text-xs whitespace-nowrap text-secondary hover:text-primary hover:border-primary/40 hover:shadow-sm transition-all flex-shrink-0">
              <span className="material-symbols-outlined text-primary text-base">{c.icon}</span>
              {c.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="flex items-center gap-3 p-4 bg-error-container/20 rounded-2xl text-error text-sm font-medium mb-6">
            <span className="material-symbols-outlined">error</span>{error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array(8).fill(0).map((_,i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden border border-outline-variant/10">
                <div className="h-48 shimmer"/>
                <div className="p-4 space-y-2">
                  <div className="h-4 shimmer rounded-full w-3/4"/>
                  <div className="h-3 shimmer rounded-full w-1/2"/>
                  <div className="h-3 shimmer rounded-full w-1/3"/>
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-4xl text-primary/30">search_off</span>
            </div>
            <p className="font-bold text-on-surface">No outlets match "{search}"</p>
            <button onClick={() => setSearch('')} className="mt-3 text-primary font-bold text-sm hover:underline">Clear search</button>
          </div>
        ) : (
          <>
            {active.length > 0 && (
              <section className="mb-10">
                <h2 className="font-bold text-base text-on-surface-variant uppercase tracking-wider mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"/>
                  Open Now · {active.length}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {active.map(o => <OutletCard key={o._id} outlet={o}/>)}
                </div>
              </section>
            )}
            {suspended.length > 0 && (
              <section className="opacity-60">
                <h2 className="font-bold text-base text-secondary uppercase tracking-wider mb-4">Currently Closed · {suspended.length}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {suspended.map(o => <OutletCard key={o._id} outlet={o}/>)}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
