import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  getAllOutlets, adminGetOrdersCount, adminGetRevenue, adminToggleOutletSuspension,
  adminGetAllUsers, adminUpdateUserRole, adminToggleUserBlock,
} from '../api/services';
import toast from 'react-hot-toast';

const SA_NAV = [
  { key: 'analytics', icon: 'insert_chart', label: 'Analytics' },
  { key: 'outlets',   icon: 'storefront',   label: 'Outlets' },
  { key: 'users',     icon: 'group',        label: 'Users' },
  { key: 'settings',  icon: 'settings',     label: 'Settings' },
];

function MetricCard({ icon, label, value, sub, color='text-primary', bg='bg-primary/10', trend }) {
  return (
    <div className="glass-card p-6 rounded-xl border border-white/40 shadow-[0_20px_40px_rgba(0,0,0,0.04)] hover:shadow-lg transition-all flex flex-col justify-between">
      <div className="flex justify-between items-start mb-3">
        <div className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center`}>
          <span className={`material-symbols-outlined ${color} text-2xl`}>{icon}</span>
        </div>
        {trend && <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full">{trend}</span>}
      </div>
      <div>
        <p className="font-bold text-xs text-secondary uppercase tracking-wider">{label}</p>
        <h2 className="font-extrabold text-3xl text-on-surface mt-1">{value ?? '—'}</h2>
        {sub && <p className="text-secondary text-xs mt-1">{sub}</p>}
      </div>
    </div>
  );
}

export default function SuperAdminAnalytics() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('analytics');
  const [outlets, setOutlets] = useState([]);
  const [stats, setStats] = useState({ total: null, revenue: null, outlets: null });
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(null);

  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersLoaded, setUsersLoaded] = useState(false);
  const [userActionId, setUserActionId] = useState(null);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      try {
        const [oR, cR, rR] = await Promise.all([getAllOutlets(), adminGetOrdersCount(), adminGetRevenue()]);
        setOutlets(oR.data.data || oR.data.outlets || oR.data || []);
        setStats({
          total: cR.data.data?.total ?? cR.data.total,
          revenue: rR.data.data?.revenue ?? rR.data.revenue,
          outlets: (oR.data.data || oR.data.outlets || oR.data || []).length,
        });
      } catch {} finally { setLoading(false); }
    };
    init();
  }, []);

  // Users tab: the backend endpoints already exist, they just weren't wired
  // up to the UI before. Load lazily the first time the tab is opened.
  useEffect(() => {
    if (tab !== 'users' || usersLoaded) return;
    setUsersLoading(true);
    adminGetAllUsers()
      .then(r => setUsers(r.data.data || r.data.users || r.data || []))
      .catch(() => toast.error('Failed to load users'))
      .finally(() => { setUsersLoading(false); setUsersLoaded(true); });
  }, [tab, usersLoaded]);

  const handleRoleChange = async (id, role) => {
    setUserActionId(id);
    try {
      await adminUpdateUserRole(id, { role });
      setUsers(prev => prev.map(u => u._id === id ? { ...u, role } : u));
      toast.success('Role updated');
    } catch { toast.error('Failed to update role'); }
    finally { setUserActionId(null); }
  };

  const handleUserBlock = async (id, blocked) => {
    setUserActionId(id);
    try {
      await adminToggleUserBlock(id, { blocked: !blocked });
      setUsers(prev => prev.map(u => u._id === id ? { ...u, blocked: !blocked } : u));
      toast.success(blocked ? 'User unblocked' : 'User blocked');
    } catch { toast.error('Failed to update user'); }
    finally { setUserActionId(null); }
  };

  const handleToggle = async (id, suspended) => {
    setToggling(id);
    try {
      await adminToggleOutletSuspension(id);
      setOutlets(prev => prev.map(o => o._id === id ? {...o, isSuspended: !suspended} : o));
      toast.success(suspended ? 'Outlet reopened' : 'Outlet suspended');
    } catch { toast.error('Failed to update outlet'); }
    finally { setToggling(null); }
  };

  const initials = user?.name?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) || 'SA';
  const activeOutlets = outlets.filter(o => !o.isSuspended);
  const suspendedOutlets = outlets.filter(o => o.isSuspended);

  // Mock weekly data for visualization
  const weekDays = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const mockRevenue = [8200, 12400, 9800, 15600, 18200, 22100, 19800];
  const maxRev = Math.max(...mockRevenue);

  return (
    <div className="bg-background min-h-screen flex">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 rounded-r-xl bg-surface border-r border-outline-variant/10 shadow-xl z-50 hidden md:flex flex-col py-6 overflow-y-auto">
        <div className="px-6 mb-8">
          <span className="font-extrabold text-xl text-primary tracking-tight">CampusBites</span>
          <div className="mt-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center font-bold text-on-primary-container text-sm">{initials}</div>
            <div>
              <p className="font-bold text-sm text-on-surface leading-tight">{user?.name || 'Super Admin'}</p>
              <p className="text-secondary text-xs">Super Admin</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {SA_NAV.map(item => (
            <button key={item.key} onClick={() => setTab(item.key)}
              className={`w-full text-left m-1 p-3 rounded-xl flex items-center gap-3 transition-all ${tab === item.key ? 'bg-primary-container/20 text-on-primary-container font-bold' : 'text-on-surface-variant hover:bg-surface-container-highest group'}`}>
              <span className={`material-symbols-outlined text-xl ${tab !== item.key ? 'group-hover:text-primary' : ''}`} style={tab===item.key?{fontVariationSettings:"'FILL' 1"}:{}}>{item.icon}</span>
              <span className="text-sm">{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="px-6 pt-4 border-t border-outline-variant/10">
          <button onClick={() => { logout(); navigate('/'); }} className="flex items-center gap-2 text-secondary hover:text-error transition-colors text-sm font-bold">
            <span className="material-symbols-outlined text-lg">logout</span> Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="md:ml-64 flex-1 min-h-screen pb-24">
        {/* Header */}
        <header className="fixed top-0 md:left-64 left-0 right-0 z-40 bg-surface/80 backdrop-blur-xl border-b border-outline-variant/20 shadow-[0_8px_32px_rgba(0,0,0,0.04)] flex justify-between items-center px-5 md:px-10 h-16">
          <h1 className="font-bold text-lg text-primary">Dashboard Overview</h1>
          <div className="flex items-center gap-3">
            <button className="hidden md:flex items-center gap-2 bg-primary text-on-primary px-4 py-2 rounded-xl font-bold text-xs shadow-md hover:shadow-lg active:scale-95 transition-all">
              <span className="material-symbols-outlined text-lg">file_download</span> Export
            </button>
            <button className="p-2 rounded-full hover:bg-primary/10 transition-colors">
              <span className="material-symbols-outlined text-primary">notifications</span>
            </button>
            <button onClick={() => { logout(); navigate('/'); }} className="p-2 rounded-full hover:bg-error/10 transition-colors md:hidden">
              <span className="material-symbols-outlined text-error">logout</span>
            </button>
          </div>
        </header>

        <div className="px-5 md:px-10 pt-24 md:pt-8 space-y-6">
          {/* Mobile nav */}
          <div className="flex gap-2 md:hidden overflow-x-auto no-scrollbar pb-1">
            {SA_NAV.map(item => (
              <button key={item.key} onClick={() => setTab(item.key)}
                className={`px-4 py-2 rounded-full font-bold text-xs whitespace-nowrap flex items-center gap-1.5 ${tab === item.key ? 'bg-primary text-on-primary' : 'bg-surface-container text-on-surface-variant'}`}>
                <span className="material-symbols-outlined text-sm">{item.icon}</span>{item.label}
              </button>
            ))}
          </div>

          {/* ANALYTICS TAB */}
          {tab === 'analytics' && (
            <>
              {/* Metrics grid */}
              <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <MetricCard icon="receipt_long" label="Total Orders" value={loading ? '—' : (stats.total||0).toLocaleString()} trend="+12%" />
                <MetricCard icon="payments" label="Revenue" value={loading ? '—' : `₹${((stats.revenue||0)/1000).toFixed(1)}k`} sub="This month" color="text-tertiary" bg="bg-tertiary/10" />
                <MetricCard icon="storefront" label="Active Outlets" value={loading ? '—' : activeOutlets.length} color="text-green-600" bg="bg-green-50" />
                <MetricCard icon="group" label="Students" value="5.2k" sub="Registered users" color="text-secondary" bg="bg-secondary-container/30" />
              </section>

              {/* Charts bento */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Revenue chart */}
                <div className="lg:col-span-2 glass-card p-6 rounded-2xl border border-white/40 shadow-[0_8px_32px_rgba(0,0,0,0.04)]">
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h3 className="font-bold text-base text-on-surface">Weekly Revenue Trend</h3>
                      <p className="text-secondary text-xs">Orders & revenue this week</p>
                    </div>
                    <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full">+18% ↑</span>
                  </div>
                  <div className="flex items-end gap-2 h-32">
                    {weekDays.map((day, i) => {
                      const pct = (mockRevenue[i] / maxRev) * 100;
                      const isToday = i === new Date().getDay() - 1;
                      return (
                        <div key={day} className="flex-1 flex flex-col items-center gap-1">
                          <div className="w-full relative" style={{height:`${pct}%`, minHeight:'8px'}}>
                            <div className={`w-full h-full rounded-t-lg ${isToday ? 'bg-primary shadow-md' : 'bg-primary/25'} transition-all hover:bg-primary/60`}/>
                          </div>
                          <span className={`text-[10px] font-bold ${isToday ? 'text-primary' : 'text-secondary'}`}>{day}</span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-3 pt-3 border-t border-outline-variant/10 flex justify-between">
                    <span className="text-xs text-secondary">Total this week</span>
                    <span className="font-bold text-sm text-primary">₹{mockRevenue.reduce((a,b)=>a+b,0).toLocaleString()}</span>
                  </div>
                </div>

                {/* Top outlets */}
                <div className="glass-card p-6 rounded-2xl border border-white/40 shadow-[0_8px_32px_rgba(0,0,0,0.04)]">
                  <h3 className="font-bold text-base text-on-surface mb-4">Top Outlets</h3>
                  {loading ? (
                    <div className="space-y-3">{[...Array(4)].map((_,i) => <div key={i} className="h-10 shimmer rounded-xl"/>)}</div>
                  ) : (
                    <div className="space-y-3">
                      {outlets.slice(0,5).map((o, i) => (
                        <div key={o._id} className="flex items-center gap-3">
                          <span className="font-extrabold text-sm text-primary/40 w-5">{i+1}</span>
                          <div className="w-8 h-8 rounded-lg bg-primary/10 overflow-hidden flex-shrink-0">
                            {o.image ? <img src={o.image} alt={o.name} className="w-full h-full object-cover"/> : <div className="w-full h-full flex items-center justify-center"><span className="material-symbols-outlined text-primary/30 text-sm">storefront</span></div>}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-xs text-on-surface truncate">{o.name}</p>
                            <div className="w-full h-1.5 bg-surface-container-high rounded-full mt-1 overflow-hidden">
                              <div className="h-full bg-primary rounded-full" style={{width:`${Math.max(20, 100-(i*18))}%`}}/>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* OUTLETS TAB */}
          {tab === 'outlets' && (
            <>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-2xl text-on-surface">All Outlets</h2>
                  <p className="text-secondary text-sm">{activeOutlets.length} active · {suspendedOutlets.length} suspended</p>
                </div>
              </div>
              {loading ? (
                <div className="space-y-3">{[...Array(5)].map((_,i) => <div key={i} className="h-20 shimmer rounded-2xl"/>)}</div>
              ) : (
                <div className="space-y-3">
                  {outlets.map(o => (
                    <div key={o._id} className={`bg-white rounded-2xl p-4 border border-outline-variant/10 shadow-sm flex items-center gap-4 ${o.isSuspended ? 'opacity-60' : ''}`}>
                      <div className="w-14 h-14 rounded-xl bg-primary/5 overflow-hidden flex-shrink-0">
                        {o.image ? <img src={o.image} alt={o.name} className="w-full h-full object-cover"/> : <div className="w-full h-full flex items-center justify-center"><span className="material-symbols-outlined text-primary/30">storefront</span></div>}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-bold text-sm text-on-surface">{o.name}</h4>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${o.isSuspended ? 'bg-error-container/30 text-error' : 'bg-green-50 text-green-600'}`}>
                            {o.isSuspended ? 'Suspended' : 'Active'}
                          </span>
                        </div>
                        {o.description && <p className="text-secondary text-xs line-clamp-1 mt-0.5">{o.description}</p>}
                        {o.timing && <p className="text-xs text-on-surface-variant">{o.timing}</p>}
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button onClick={() => navigate(`/outlet/${o._id}`)} className="px-3 py-2 border border-outline-variant/50 rounded-xl font-bold text-xs text-on-surface hover:bg-surface-container-low transition-colors">
                          View
                        </button>
                        <button onClick={() => handleToggle(o._id, o.isSuspended)} disabled={toggling === o._id}
                          className={`px-3 py-2 rounded-xl font-bold text-xs transition-all disabled:opacity-60 flex items-center gap-1 ${o.isSuspended ? 'bg-green-500 text-white hover:bg-green-600' : 'bg-error/10 text-error hover:bg-error/20'}`}>
                          {toggling === o._id ? <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin"/> : null}
                          {o.isSuspended ? 'Reopen' : 'Suspend'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* USERS TAB */}
          {tab === 'users' && (
            <>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-2xl text-on-surface">Users</h2>
                  <p className="text-secondary text-sm">{users.length} registered</p>
                </div>
                <button onClick={() => setUsersLoaded(false)} className="p-2 rounded-full hover:bg-surface-container-high transition-colors">
                  <span className="material-symbols-outlined text-secondary">refresh</span>
                </button>
              </div>

              {usersLoading ? (
                <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-16 shimmer rounded-2xl" />)}</div>
              ) : users.length === 0 ? (
                <div className="text-center py-16">
                  <span className="material-symbols-outlined text-5xl text-primary/20 block mb-3">group</span>
                  <p className="font-bold text-on-surface">No users found</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {users.map(u => (
                    <div key={u._id} className={`bg-white rounded-2xl p-4 border border-outline-variant/10 shadow-sm flex flex-wrap items-center gap-4 ${u.blocked ? 'opacity-60' : ''}`}>
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary text-xs flex-shrink-0">
                        {(u.name || '?').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                      </div>
                      <div className="flex-1 min-w-[140px]">
                        <p className="font-bold text-sm text-on-surface">{u.name || 'Unnamed'}</p>
                        <p className="text-secondary text-xs">{u.email}</p>
                      </div>
                      <select
                        value={u.role || 'student'}
                        disabled={userActionId === u._id}
                        onChange={e => handleRoleChange(u._id, e.target.value)}
                        className="px-3 py-2 rounded-xl border border-outline-variant/40 text-xs font-bold bg-surface-container-low"
                      >
                        <option value="student">Student</option>
                        <option value="admin">Admin</option>
                        <option value="superadmin">Super Admin</option>
                      </select>
                      <button
                        onClick={() => handleUserBlock(u._id, u.blocked)}
                        disabled={userActionId === u._id}
                        className={`px-3 py-2 rounded-xl font-bold text-xs transition-all disabled:opacity-60 flex items-center gap-1 ${u.blocked ? 'bg-green-500 text-white hover:bg-green-600' : 'bg-error/10 text-error hover:bg-error/20'}`}
                      >
                        {userActionId === u._id ? <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" /> : null}
                        {u.blocked ? 'Unblock' : 'Block'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* SETTINGS TAB */}
          {tab === 'settings' && (
            <div className="max-w-xl space-y-5">
              <div>
                <h2 className="font-bold text-2xl text-on-surface">Settings</h2>
                <p className="text-secondary text-sm">Your Super Admin account</p>
              </div>

              <div className="glass-card p-6 rounded-2xl border border-white/40 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-primary-container flex items-center justify-center font-bold text-on-primary-container text-sm">{initials}</div>
                  <div>
                    <p className="font-bold text-sm text-on-surface">{user?.name || 'Super Admin'}</p>
                    <p className="text-secondary text-xs">{user?.email}</p>
                  </div>
                </div>
                <div className="pt-2 border-t border-outline-variant/10 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-sm text-on-surface">Role</p>
                    <p className="text-secondary text-xs">Full platform access</p>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary uppercase">Super Admin</span>
                </div>
              </div>

              <div className="glass-card p-6 rounded-2xl border border-white/40">
                <button onClick={() => { logout(); navigate('/'); }} className="flex items-center gap-2 text-error font-bold text-sm hover:underline">
                  <span className="material-symbols-outlined text-lg">logout</span> Log out of this account
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}