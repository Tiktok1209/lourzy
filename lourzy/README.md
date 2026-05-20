# LOU'RZY — E-Commerce Website

Bold unisex streetwear from Durban, South Africa.

## Features

### Customer portal
- Register with email/OTP verification (6-digit code)
- POPIA-compliant consent on registration
- Browse, filter, and search products
- Add to cart with size selection
- Place orders (logged-in users)
- Account dashboard: orders, profile, privacy rights
- Data access/deletion requests (POPIA rights)

### Admin portal
- Login: admin@lourzy.com / Admin@2025!
- Dashboard with revenue, orders, customer, stock stats
- Full order management with status updates
- Product management (add, edit, hide, delete)
- Customer management with POPIA consent visibility

### POPIA compliance
- Explicit consent checkbox on registration
- Marketing consent is separate and optional
- POPIA notice page (/popia)
- Privacy policy page (/privacy)
- Customer data request flow in account settings
- Account deletion with data removal

### Security (frontend simulation)
- Password hashing (simulated — use bcrypt on production backend)
- OTP verification before account activation
- Session-based auth via sessionStorage
- Password strength requirements enforced

---

## Quick start

\`\`\`bash
npm install
npm run dev
\`\`\`

Open http://localhost:5173

## Build for production

\`\`\`bash
npm run build
\`\`\`

Deploy the \`dist/\` folder to Vercel, Netlify, or any static host.

---

## Production backend requirements

This frontend is ready to deploy. To go live with real users, wire it to a backend:

| Feature | Solution |
|---|---|
| Database | PostgreSQL via Supabase (free tier) |
| Auth + sessions | Supabase Auth or NextAuth.js |
| Password hashing | bcrypt (server-side, Node.js) |
| Email OTP | SendGrid (100 emails/day free) |
| SMS OTP | Twilio (~R0.20/SMS) |
| File hosting | Frontend → Vercel (free) |
| Backend API | Railway or Render (free tier) |
| Payments | PayFast (South Africa) + Stripe |

Replace all functions in `src/utils/storage.js` with `fetch()` calls to your API endpoints.

---

## Pages

| Route | Description |
|---|---|
| / | Homepage |
| /shop | Product listing with filters |
| /product/:id | Product detail |
| /cart | Cart + checkout |
| /register | Registration + OTP verification |
| /login | Login |
| /account | Customer dashboard |
| /admin | Admin dashboard (admin only) |
| /about | Brand story |
| /popia | POPIA notice |
| /privacy | Privacy policy |
| /size-guide | Measurement tables |

---

Built for Lou'rzy · Durban, South Africa · 2025
