# Clothing Store (React + Tailwind + Firebase)

A storefront with WhatsApp / cash-on-delivery checkout and an admin dashboard.

## Quick start (demo mode)
`npm install` then `npm run dev`.
Without a `.env` file the app runs in **demo mode**: sample products and orders are stored in your browser.
Admin login in demo mode: `admin@demo.store` / `admin123`.

## Go live with Firebase
1. Create a project at https://console.firebase.google.com
2. Add a **Web app**, copy its config into `.env` (see `.env.example`).
3. **Authentication** > Sign-in method > enable **Email/Password**. Add your admin user under Users and copy its **UID** into `.env` (`VITE_ADMIN_UID`).
4. **Firestore Database** > Create database. Open the **Rules** tab, paste `firestore.rules`, replace `PASTE_ADMIN_UID_HERE` with the same UID, and publish.
5. Restart `npm run dev`.

## Use
- Store: `/#/`  ·  Admin: `/#/admin`
- In **Admin > Settings** set your store name, WhatsApp number (with country code, e.g. 923001234567), delivery fee and categories.

## Folder structure
```
src/
  main.jsx, App.jsx          entry + routes
  config/                    firebase init, site defaults (statuses, sizes, hero slides)
  services/                  data access: products, orders, settings, auth (Firestore or localStorage demo)
  context/                   AuthContext, StoreContext (products + settings), CartContext
  hooks/                     useOrders
  routes/                    ProtectedRoute (admin guard)
  layouts/
    store/                   StoreLayout, AnnouncementBar, Header, Footer
    admin/                   AdminLayout, Sidebar, Topbar
  components/
    ui/                      Button, Form fields, Badge, Modal, Icon, Spinner, EmptyState
    shared/                  Logo, ProductCard, ProductGrid, ProductImage, PriceTag
  features/
    home/                    HeroSlider, ServicePerks, CategoryTiles, ProductRow, PromoBanner
    cart/                    CartItem, OrderSummary, CheckoutForm
    admin/                   StatCard, RevenueChart, ProductForm, OrderDetails, Card, PageHeader
  pages/
    store/                   Home, Collection, Product, Cart, NotFound
    admin/                   Login, Overview, Products, Orders, Settings
  data/seedData.js           demo products & orders
  utils/                     formatting, WhatsApp links, image compression
  styles/index.css           Tailwind + theme tokens
```

## Deploy (free)
`npm i -g firebase-tools && firebase login && firebase init hosting` (public dir `dist`, single-page app: yes), then `npm run build && firebase deploy`.
