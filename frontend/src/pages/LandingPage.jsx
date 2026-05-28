import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getPopularOutlets } from '../api/services';

const FOOD_TAGS = [
  { icon: 'lunch_dining', label: 'Fresh Burgers', color: 'text-primary', delay: '0s',    dur: '3s',   query: 'burger' },
  { icon: 'local_pizza',  label: 'Pizza',         color: 'text-tertiary', delay: '0.2s', dur: '2.5s', query: 'pizza' },
  { icon: 'coffee',       label: 'Coffee',        color: 'text-secondary',delay: '0.5s', dur: '3.2s', query: 'coffee' },
  { icon: 'ramen_dining', label: 'Hot Noodles',   color: 'text-primary',  delay: '0.8s', dur: '2.8s', query: 'noodles' },
];

const TESTIMONIALS = [
  { name: 'Aanya Sharma', role: 'CS Undergraduate', rating: 5, text: '"Saved me during exams. The live tracking is super accurate and the food is always hot when I pick it up!"', border: 'border-primary' },
  { name: 'Rohan Verma',  role: 'MBA Student',      rating: 4, text: '"Best food-tech app on campus. The interface is sleek and ordering takes literally 10 seconds."',          border: 'border-tertiary' },
  { name: 'Sneha Kapoor', role: 'Final Year Biotech',rating: 5, text: '"The skip the queue feature is a lifesaver. No more missing the first 10 mins of my 2 PM lecture."',       border: 'border-secondary' },
];

function Stars({ count }) {
  return (
    <div className="flex gap-0.5 text-tertiary-container">
      {[1,2,3,4,5].map(i => (
        <span key={i} className="material-symbols-outlined text-sm" style={{fontVariationSettings: i <= count ? "'FILL' 1" : "'FILL' 0"}}>star</span>
      ))}
    </div>
  );
}

function OutletCard({ outlet }) {
  const navigate = useNavigate();
  return (
    <div onClick={() => navigate(`/outlet/${outlet._id}`)}
      className="snap-start min-w-[280px] md:min-w-[320px] group cursor-pointer">
      <div className="relative h-48 rounded-3xl overflow-hidden mb-4 shadow-md">
        {outlet.image
          ? <img src={outlet.image} alt={outlet.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"/>
          : <div className="w-full h-full bg-gradient-to-br from-primary/15 to-tertiary/10 flex items-center justify-center">
              <span className="material-symbols-outlined text-6xl text-primary/20">storefront</span>
            </div>}
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full flex items-center gap-1 shadow-sm">
          <span className="material-symbols-outlined text-sm text-tertiary-container" style={{fontVariationSettings:"'FILL' 1"}}>star</span>
          <span className="font-bold text-xs text-on-surface">4.8</span>
        </div>
        {!outlet.isSuspended && (
          <div className="absolute bottom-3 left-3 glass-tag px-2.5 py-1 rounded-full flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500"/>
            <span className="font-bold text-[10px] text-on-surface">Open</span>
          </div>
        )}
      </div>
      <h4 className="font-bold text-lg text-on-surface group-hover:text-primary transition-colors">{outlet.name}</h4>
      <p className="text-secondary text-sm mt-0.5 line-clamp-1">{outlet.description || 'Campus Outlet'}</p>
      <div className="flex items-center gap-2 mt-2">
        <span className="material-symbols-outlined text-primary text-base">schedule</span>
        <span className="font-bold text-xs text-primary">{outlet.timing || '10-15 min'}</span>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const navigate = useNavigate();
  const [popularOutlets, setPopularOutlets] = useState([]);
  const [loadingOutlets, setLoadingOutlets] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    getPopularOutlets(4)
      .then(r => setPopularOutlets(r.data.data || []))
      .catch(() => {})
      .finally(() => setLoadingOutlets(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/search${searchQuery.trim() ? `?q=${encodeURIComponent(searchQuery.trim())}` : ''}`);
  };

  return (
    <div className="min-h-screen overflow-x-hidden">
      {/* ── HERO ──────────────────────────────────────────── */}
      <section className="relative min-h-[751px] flex flex-col justify-center items-center px-5 overflow-hidden">
        {/* Background image overlay */}
        <div className="absolute inset-0 z-0">
          <div className="w-full h-full bg-gradient-to-br from-primary/4 via-background to-tertiary/4" />
          {/* Decorative blobs */}
          <div className="absolute top-1/3 -left-20 w-72 h-72 bg-primary/6 rounded-full blur-3xl" />
          <div className="absolute bottom-1/3 -right-20 w-64 h-64 bg-tertiary/6 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 text-center max-w-4xl mx-auto space-y-6">
          {/* Live badge */}
          <div className="inline-flex items-center gap-2 bg-primary-container/20 px-4 py-1.5 rounded-full border border-primary/20">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-primary font-bold text-xs">LIVE: Popular Outlets Open Now</span>
          </div>

          {/* Headline */}
          <h1 className="font-extrabold text-5xl md:text-[56px] text-on-surface leading-tight px-4" style={{letterSpacing:'-1px'}}>
            Order ahead, <br/>
            <span className="text-primary italic">skip the queue</span>
          </h1>

          <p className="text-secondary text-lg max-w-xl mx-auto px-4 leading-relaxed">
            Get your favorite campus meals ready for pickup. No more waiting between lectures.
          </p>

          {/* Search bar */}
          <div className="max-w-2xl mx-auto w-full px-4 pt-2">
            <form onSubmit={handleSearch}>
              <div className="glass-card p-2 rounded-full flex items-center shadow-xl border border-outline-variant/30">
                <span className="material-symbols-outlined ml-4 text-secondary">search</span>
                <input
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="flex-1 bg-transparent border-none focus:outline-none focus:ring-0 px-4 py-3 text-on-surface text-sm font-medium placeholder:text-secondary/50"
                  placeholder="Search for burgers, rolls, or your favourite outlet..."
                />
                <button type="submit" className="bg-primary text-on-primary px-7 py-3 rounded-full font-bold text-sm shadow-md hover:-translate-y-0.5 active:scale-95 transition-all flex-shrink-0">
                  Find Food
                </button>
              </div>
            </form>
          </div>

          {/* Animated food tags */}
          <div className="flex flex-wrap justify-center gap-3 pt-2 px-4">
            {FOOD_TAGS.map(t => (
              <div key={t.label}
                className="glass-card px-5 py-2.5 rounded-full flex items-center gap-2.5 border border-primary/10 shadow-sm hover:scale-105 transition-transform cursor-pointer animate-bounce"
                style={{animationDuration: t.dur, animationDelay: t.delay}}
                onClick={() => navigate(`/search?q=${encodeURIComponent(t.query)}`)}>
                <span className={`material-symbols-outlined ${t.color}`}>{t.icon}</span>
                <span className="font-bold text-xs text-on-surface">{t.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES BENTO ───────────────────────────────── */}
      <section className="py-12 px-5 md:px-10 bg-surface-container-low/50">
        <div className="max-w-screen-xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { icon:'bolt',      title:'Fast Pickup',    desc:'Ready in 10 minutes. Skip the line and grab your meal on the way to class.',    color:'text-primary',   bg:'bg-primary/10' },
            { icon:'location_on',title:'Live Tracking', desc:'Know exactly when your order is prepped and ready for hand-off.',               color:'text-tertiary',  bg:'bg-tertiary/10' },
            { icon:'payments',  title:'Easy Pay',       desc:'Pay with student wallet, UPI, or cards seamlessly within the app.',             color:'text-secondary', bg:'bg-secondary/10' },
          ].map(f => (
            <div key={f.title} className="glass-card p-6 rounded-3xl flex flex-col items-center text-center gap-4 hover:bg-white hover:shadow-xl transition-all duration-300 group">
              <div className={`w-16 h-16 rounded-2xl ${f.bg} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                <span className={`material-symbols-outlined ${f.color} text-3xl`}>{f.icon}</span>
              </div>
              <h3 className="font-bold text-xl text-on-surface">{f.title}</h3>
              <p className="text-secondary text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── POPULAR OUTLETS CAROUSEL ─────────────────────── */}
      <section className="py-12 px-5 md:px-10 max-w-screen-xl mx-auto overflow-hidden">
        <div className="flex justify-between items-end mb-6 px-1">
          <div className="space-y-1">
            <h2 className="font-bold text-3xl md:text-4xl text-on-surface">Popular Outlets</h2>
            <p className="text-secondary text-sm">Campus favourites ranked by orders</p>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/search" className="text-primary font-bold text-sm hover:underline flex items-center gap-1">
              View all <span className="material-symbols-outlined text-base">arrow_forward</span>
            </Link>
          </div>
        </div>

        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-6 snap-x px-1">
          {loadingOutlets ? (
            Array(4).fill(0).map((_, i) => (
              <div key={i} className="snap-start min-w-[280px] md:min-w-[320px]">
                <div className="h-48 shimmer rounded-3xl mb-4" />
                <div className="h-5 shimmer rounded-full w-2/3 mb-2" />
                <div className="h-4 shimmer rounded-full w-1/2" />
              </div>
            ))
          ) : popularOutlets.length === 0 ? (
            <div className="py-12 text-center w-full">
              <p className="text-secondary text-sm">No outlets yet</p>
            </div>
          ) : (
            popularOutlets.map(o => <OutletCard key={o._id} outlet={o} />)
          )}
        </div>
      </section>

      {/* ── TRENDING TODAY ──────────────────────────────── */}
      <section className="py-12 px-5 md:px-10 bg-surface-container-low/30">
        <div className="max-w-screen-xl mx-auto">
          <div className="mb-6 px-1">
            <h2 className="font-bold text-3xl text-on-surface">Trending Today</h2>
            <p className="text-secondary text-sm">The most ordered categories this week</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 px-1">
            {[
              { icon:'local_pizza', label:'Pizza',   query:'pizza',   badge:'Best Seller', badgeBg:'bg-tertiary-container text-on-tertiary-container' },
              { icon:'lunch_dining',label:'Burgers', query:'burger',  badge:'Must Try',    badgeBg:'bg-primary-container text-on-primary-container' },
              { icon:'coffee',      label:'Coffee',  query:'coffee',  badge:null,          badgeBg:'' },
              { icon:'icecream',    label:'Desserts',query:'desserts',badge:'New',          badgeBg:'bg-secondary-container text-on-secondary-container' },
            ].map(cat => (
              <div key={cat.label} onClick={() => navigate(`/search?q=${cat.query}`)}
                className="glass-card rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 group cursor-pointer">
                <div className="relative h-36 bg-gradient-to-br from-primary/10 to-tertiary/10 flex items-center justify-center overflow-hidden group-hover:from-primary/20">
                  <span className="material-symbols-outlined text-6xl text-primary/30 group-hover:text-primary/50 group-hover:scale-110 transition-all duration-300">{cat.icon}</span>
                  {cat.badge && (
                    <span className={`absolute top-3 left-3 ${cat.badgeBg} font-bold text-[10px] px-2 py-0.5 rounded uppercase tracking-wider`}>{cat.badge}</span>
                  )}
                </div>
                <div className="p-4 flex justify-between items-center">
                  <h5 className="font-bold text-base text-on-surface">{cat.label}</h5>
                  <button className="w-8 h-8 rounded-full bg-surface-container-highest/50 hover:bg-primary hover:text-white transition-all flex items-center justify-center">
                    <span className="material-symbols-outlined text-sm">arrow_forward</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ─────────────────────────────────── */}
      <section className="py-12 px-5 md:px-10 overflow-hidden">
        <div className="max-w-screen-xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="font-bold text-3xl text-on-surface">Student Voices</h2>
            <p className="text-secondary text-sm mt-2">Why thousands of students trust CampusBites</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TESTIMONIALS.map(t => (
              <div key={t.name} className={`glass-card p-6 rounded-3xl space-y-4 border-l-4 ${t.border} shadow-sm`}>
                <Stars count={t.rating} />
                <p className="text-on-surface-variant text-sm italic leading-relaxed">{t.text}</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-secondary-fixed flex items-center justify-center font-bold text-secondary text-sm">
                    {t.name[0]}
                  </div>
                  <div>
                    <p className="font-bold text-xs text-on-surface">{t.name}</p>
                    <p className="text-secondary text-[10px]">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA SECTION ──────────────────────────────────── */}
      <section className="py-10 px-5 md:px-10">
        <div className="max-w-screen-xl mx-auto bg-primary rounded-[2.5rem] p-12 md:p-20 text-center text-on-primary overflow-hidden relative group">
          <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
          <div className="relative z-10 space-y-6">
            <h2 className="font-extrabold text-4xl md:text-5xl">Hungry? Don't wait.</h2>
            <p className="text-on-primary/90 text-lg max-w-lg mx-auto">
              Join 5,000+ students already skipping the queue every day.
            </p>
            <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-2">
              <Link to="/signup"
                className="bg-white text-primary px-10 py-4 rounded-full font-extrabold text-base shadow-xl hover:scale-105 active:scale-95 transition-transform">
                Register Now — It's Free
              </Link>
              <Link to="/outlets"
                className="bg-transparent border-2 border-white/30 text-white px-10 py-4 rounded-full font-bold text-base hover:bg-white/10 transition-all">
                Browse Outlets
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── DESKTOP FOOTER ───────────────────────────────── */}
      <footer className="hidden md:block py-16 bg-surface-container px-10 mt-4">
        <div className="max-w-screen-xl mx-auto grid grid-cols-4 gap-8">
          <div className="col-span-2 space-y-4">
            <span className="font-extrabold text-xl text-primary tracking-tight">CampusBites</span>
            <p className="text-secondary text-sm max-w-sm leading-relaxed">Elevating the campus dining experience with modern tech, live tracking, and seamless payments.</p>
            <div className="flex gap-3">
              <span className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary material-symbols-outlined cursor-pointer hover:bg-primary/20 transition-colors">public</span>
              <span className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary material-symbols-outlined cursor-pointer hover:bg-primary/20 transition-colors">mail</span>
            </div>
          </div>
          <div className="space-y-4">
            <h6 className="font-bold text-xs text-on-surface uppercase tracking-widest">Company</h6>
            <ul className="space-y-2 text-secondary text-sm">
              {['About Us', 'Partners', 'Contact'].map(l => <li key={l} className="hover:text-primary cursor-pointer transition-colors">{l}</li>)}
            </ul>
          </div>
          <div className="space-y-4">
            <h6 className="font-bold text-xs text-on-surface uppercase tracking-widest">Support</h6>
            <ul className="space-y-2 text-secondary text-sm">
              {['Help Center', 'Safety', 'Refunds'].map(l => <li key={l} className="hover:text-primary cursor-pointer transition-colors">{l}</li>)}
            </ul>
          </div>
        </div>
        <div className="max-w-screen-xl mx-auto border-t border-outline-variant/30 mt-12 pt-8 flex justify-between text-xs text-secondary">
          <p>© 2025 CampusBites. All rights reserved.</p>
          <div className="flex gap-6">
            <span className="hover:text-primary cursor-pointer">Privacy Policy</span>
            <span className="hover:text-primary cursor-pointer">Terms of Service</span>
          </div>
        </div>
      </footer>

      {/* Mobile bottom padding */}
      <div className="md:hidden h-20" />
    </div>
  );
}
