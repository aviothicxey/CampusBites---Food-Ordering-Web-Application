# 🍽️ CampusBites - Campus Food Ordering App

A full-stack food ordering web application built for campus environments. Students can browse outlets, add items to their cart, place orders, and track them in real time. Admins manage menus and orders through a dedicated dashboard, while a superadmin oversees the entire platform.

---

## 📁 Project Structure

```
my reat one/
├── backend/          # Node.js + Express REST API
│   ├── server.js
│   └── src/
│       ├── app.js
│       ├── config/       # Passport (Google OAuth)
│       ├── controllers/  # Business logic
│       ├── db/           # MongoDB connection
│       ├── middlewares/  # Auth, roles, validation, error handling
│       ├── models/       # Mongoose schemas
│       ├── routes/       # API route definitions
│       ├── utils/        # JWT, error helpers, response formatter
│       └── validators/   # Joi validation schemas
└── frontend/         # React + Vite SPA
    ├── index.html
    └── src/
        ├── api/          # Axios instance + service functions
        ├── assets/       # Static images
        ├── components/
        │   ├── common/   # FoodItemModal, ProtectedRoute, UI helpers
        │   └── layout/   # Navbar, CartSidebar
        ├── context/      # AuthContext, CartContext
        └── pages/        # All route-level page components
```

---

## 🛠️ Tech Stack

| Layer      | Technology                                      |
|------------|-------------------------------------------------|
| Frontend   | React 19, React Router v7, Tailwind CSS v4, Vite |
| Backend    | Node.js, Express 4                              |
| Database   | MongoDB Atlas (Mongoose ODM)                    |
| Auth       | JWT, Google OAuth 2.0 (Passport.js)             |
| Validation | Joi                                             |
| Security   | Helmet, bcrypt, CORS                            |

---

## ✨ Features

### Students
- Browse food outlets and view menus
- Search for menu items across all outlets
- Add items to cart and manage quantities
- Place orders (Cash on Delivery or Online payment)
- Schedule a pickup time
- Track order status in real time
- View order history and profile

### Admins (per outlet)
- Add, edit, and delete menu items
- View and manage outlet orders
- Update order statuses (`Pending → Accepted → Preparing → Ready → Completed`)
- View order count and revenue stats

### Superadmin
- All admin capabilities
- View and manage all users (update roles, block/unblock)
- Suspend or reinstate any outlet
- Access platform-wide analytics dashboard

---

## 🔐 User Roles

| Role         | Description                                          |
|--------------|------------------------------------------------------|
| `student`    | Default role. Can browse, order, and track orders.   |
| `admin`      | Manages a specific outlet's menu and orders.         |
| `superadmin` | Full platform control — users, outlets, analytics.   |

---

## 🔗 API Routes

### Auth — `/api/auth`
| Method | Endpoint              | Access  | Description               |
|--------|-----------------------|---------|---------------------------|
| POST   | `/signup`             | Public  | Register a new user       |
| POST   | `/signin`             | Public  | Login with email/password |
| GET    | `/google`             | Public  | Initiate Google OAuth     |
| GET    | `/google/callback`    | Public  | Google OAuth callback     |
| GET    | `/me`                 | Auth    | Get current user profile  |

### Outlets — `/api/outlets`
| Method | Endpoint        | Access  | Description              |
|--------|-----------------|---------|--------------------------|
| GET    | `/all`          | Public  | Get all outlets          |
| GET    | `/popular`      | Public  | Get popular outlets      |
| GET    | `/:id`          | Public  | Get a single outlet      |
| POST   | `/create`       | Admin   | Create a new outlet      |

### Menu — `/api/menu`
| Method | Endpoint            | Access  | Description                |
|--------|---------------------|---------|----------------------------|
| GET    | `/outlet/:outletId` | Public  | Get menu for an outlet     |
| GET    | `/search?q=`        | Public  | Search menu items          |
| POST   | `/create`           | Admin   | Add a menu item            |
| PUT    | `/update/:id`       | Admin   | Edit a menu item           |
| DELETE | `/delete/:id`       | Admin   | Remove a menu item         |

### Cart — `/api/cart`
| Method | Endpoint  | Access  | Description             |
|--------|-----------|---------|-------------------------|
| GET    | `/`       | Student | Get current cart        |
| POST   | `/add`    | Student | Add item to cart        |
| PUT    | `/update` | Student | Update item quantity    |
| DELETE | `/remove` | Student | Remove item from cart   |
| DELETE | `/clear`  | Student | Clear the entire cart   |

### Orders — `/api/order`
| Method | Endpoint    | Access  | Description                    |
|--------|-------------|---------|--------------------------------|
| POST   | `/create`   | Student | Place an order from cart       |
| GET    | `/myorders` | Student | Get student's order history    |
| GET    | `/`         | Admin   | Get all orders for an outlet   |
| PUT    | `/status`   | Admin   | Update an order's status       |

### Admin — `/api/admin`
| Method | Endpoint                    | Access      | Description                        |
|--------|-----------------------------|-------------|------------------------------------|
| POST   | `/menu`                     | Admin       | Add menu item                      |
| PUT    | `/menu/:id`                 | Admin       | Update menu item                   |
| DELETE | `/menu/:id`                 | Admin       | Delete menu item                   |
| GET    | `/orders/outlet/:outletId`  | Admin       | View outlet's orders               |
| PUT    | `/orders/status`            | Admin       | Update order status                |
| GET    | `/stats/orders-count`       | Admin       | Get order count stats              |
| GET    | `/stats/revenue`            | Admin       | Get revenue summary                |
| GET    | `/users`                    | Superadmin  | List all users                     |
| PUT    | `/users/:id/role`           | Superadmin  | Change a user's role               |
| PUT    | `/users/:id/block`          | Superadmin  | Block or unblock a user            |
| PUT    | `/outlets/:id/suspend`      | Superadmin  | Suspend or reinstate an outlet     |

---

## ⚙️ Environment Variables

### Backend (`backend/.env`)

```env
MONGOURI=your_mongodb_connection_string
PORT=5000
JWT_SECRET=your_jwt_secret

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

CLIENT_URL=http://localhost:5173
```

> ⚠️ **Never commit your `.env` file.** Make sure it is listed in `.gitignore`.

### Frontend (`frontend/.env`)

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- A MongoDB Atlas account (or a local MongoDB instance)
- A Google Cloud project with OAuth 2.0 credentials (for Google login)

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd "my reat one"
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Create a `.env` file based on the variables listed above, then start the server:

```bash
# Development (with hot reload)
npm run dev

# Production
npm start
```

The API will be available at `http://localhost:5000`.

### 3. Set up the frontend

```bash
cd ../frontend
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the dev server:

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

---

## 🗂️ Data Models

### User
| Field         | Type    | Notes                                    |
|---------------|---------|------------------------------------------|
| name          | String  | Required                                 |
| email         | String  | Unique, required                         |
| phone         | String  | Required for non-Google signups          |
| password      | String  | Required for non-Google signups (hashed) |
| role          | String  | `student` / `admin` / `superadmin`       |
| googleId      | String  | Set on Google OAuth sign-in              |
| isGoogleAuth  | Boolean | True if signed up via Google             |
| isBlocked     | Boolean | Superadmin-controlled                    |

### Order
| Field         | Type    | Notes                                                          |
|---------------|---------|----------------------------------------------------------------|
| userId        | Ref     | The student who placed the order                               |
| outletId      | Ref     | The outlet fulfilling the order                                |
| items         | Array   | `[{ menuItemId, name, price, quantity }]`                      |
| totalPrice    | Number  | Computed from cart                                             |
| orderStatus   | String  | `Pending → Accepted → Preparing → Ready → Completed / Cancelled` |
| paymentMethod | String  | `COD` or `ONLINE`                                              |
| paymentStatus | String  | `Pending`, `Paid`, `Failed`, `Refunded`                        |
| orderNumber   | String  | Unique identifier, e.g. `ORD-1715280000000-1234`               |
| pickupTime    | Date    | Optional scheduled pickup                                      |

---

## 🖥️ Frontend Pages

| Route                | Access     | Page                    |
|----------------------|------------|-------------------------|
| `/`                  | Public     | Landing Page            |
| `/outlets`           | Public     | Browse Outlets          |
| `/outlet/:id`        | Public     | Outlet Menu             |
| `/search`            | Public     | Search Menu Items       |
| `/login`             | Guest only | Login                   |
| `/signup`            | Guest only | Sign Up                 |
| `/checkout`          | Student    | Checkout                |
| `/order-success`     | Student    | Order Confirmation      |
| `/order/track/:id`   | Student    | Order Tracking          |
| `/my-orders`         | Student    | Order History           |
| `/profile`           | Student    | User Profile            |
| `/notifications`     | Student    | Notifications           |
| `/admin`             | Admin      | Admin Dashboard         |
| `/superadmin`        | Superadmin | Analytics Dashboard     |
| `/auth/callback`     | —          | Google OAuth Callback   |

---

## 📦 Scripts

### Backend
```bash
npm run dev    # Start with nodemon (hot reload)
npm start      # Start in production mode
```

### Frontend
```bash
npm run dev      # Start Vite dev server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```
