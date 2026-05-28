import API from './axios';

// Auth
export const signUp = (data) => API.post('/auth/signup', data);
export const signIn = (data) => API.post('/auth/signin', data);
export const getMe  = ()     => API.get('/auth/me');

// Outlets
export const getAllOutlets      = ()        => API.get('/outlets/all');
export const getPopularOutlets  = (limit=4) => API.get(`/outlets/popular?limit=${limit}`);
export const getOutletById      = (id)      => API.get(`/outlets/${id}`);
export const createOutlet  = (data)   => API.post('/outlets/create', data);

// Menu
export const getMenuByOutlet = (outletId) => API.get(`/menu/outlet/${outletId}`);
export const searchMenuItems = (q) => API.get('/menu/search', { params: { q } });
export const createMenuItem  = (data)     => API.post('/menu/create', data);
export const updateMenuItem  = (id, data) => API.put(`/menu/update/${id}`, data);
export const deleteMenuItem  = (id)       => API.delete(`/menu/delete/${id}`);

// Cart
export const getCart        = ()       => API.get('/cart');
export const addToCart      = (data)   => API.post('/cart/add', data);
export const updateCartItem = (data)   => API.put('/cart/update', data);
export const removeCartItem = (data)   => API.delete('/cart/remove', { data });
export const clearCart      = ()       => API.delete('/cart/clear');

// Orders
export const createOrder       = (data) => API.post('/order/create', data);
export const getMyOrders       = ()     => API.get('/order/myorders');
export const getAllOrders       = (outletId) => API.get('/order', { params: outletId ? { outletId } : {} });
export const updateOrderStatus = (data) => API.put('/order/status', data);

// Admin — menu
export const adminAddMenuItem    = (data)     => API.post('/admin/menu', data);
export const adminUpdateMenuItem = (id, data) => API.put(`/admin/menu/${id}`, data);
export const adminDeleteMenuItem = (id)       => API.delete(`/admin/menu/${id}`);

// Admin — orders
export const adminGetOutletOrders    = (outletId) => API.get(`/admin/orders/outlet/${outletId}`);
export const adminUpdateOrderStatus  = (data)     => API.put('/admin/orders/status', data);

// Admin — stats
export const adminGetOrdersCount = () => API.get('/admin/stats/orders-count');
export const adminGetRevenue     = () => API.get('/admin/stats/revenue');

// Superadmin — users
export const adminGetAllUsers        = ()         => API.get('/admin/users');
export const adminUpdateUserRole     = (id, data) => API.put(`/admin/users/${id}/role`, data);
export const adminToggleUserBlock    = (id, data) => API.put(`/admin/users/${id}/block`, data);

// Superadmin — outlets
export const adminToggleOutletSuspension = (id, data) => API.put(`/admin/outlets/${id}/suspend`, data);

// Aliases for page compatibility
export const getUserOrders           = ()           => API.get('/order/myorders');
export const getOrderById            = (id)         => API.get(`/order/${id}`);
export const getUserNotifications    = ()           => API.get('/notifications');
export const markNotificationRead    = (id)         => API.put(`/notifications/${id}/read`);
