<div align="center">

# TOP ציפויים — E-Commerce Platform

**Full-stack e-commerce platform for vehicle coatings & protection**

PPF | Window Tinting | Ceramic Coating | 4x4 Accessories

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?logo=supabase)](https://supabase.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.2-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)
[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000?logo=vercel)](https://vercel.com/)

[Live Site](https://top-tzipuim.vercel.app) · [Admin Panel](https://top-tzipuim.vercel.app/admin)

</div>

---

## Screenshots

### Storefront

<div align="center">

**Homepage Hero**
![Homepage Hero](public/screenshots/homepage-hero.png)

**Categories & Services**
![Homepage Categories](public/screenshots/homepage-categories.png)

**Product Catalog**
![Product Catalog](public/screenshots/products-catalog.png)

</div>

### Admin Panel

> The admin panel includes a full analytics dashboard, drag-and-drop homepage builder with AI suggestions, product management wizard, order lifecycle tracking, customer CRM, visual theme editor with WCAG contrast validation, media library, and more.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Vercel (CDN + Edge)                  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   Next.js 16 — App Router                                   │
│                                                             │
│   ┌──────────────────────┐  ┌────────────────────────────┐  │
│   │   (store)/           │  │   admin/(panel)/            │  │
│   │                      │  │                            │  │
│   │  • Homepage (SSR)    │  │  • Dashboard + Analytics   │  │
│   │  • Product Catalog   │  │  • Page Builder (DnD)     │  │
│   │  • Checkout Flow     │  │  • Product Wizard         │  │
│   │  • Vehicle Selector  │  │  • Order Management       │  │
│   │                      │  │  • Theme Editor           │  │
│   │  Server Components   │  │  • AI Assistant           │  │
│   │  + Zustand (client)  │  │  • Media Library          │  │
│   └──────────┬───────────┘  └─────────────┬──────────────┘  │
│              │                            │                 │
│   ┌──────────┴────────────────────────────┴──────────────┐  │
│   │              Server Actions (lib/actions/)           │  │
│   │   Products · Orders · Homepage · Theme · AI · ...    │  │
│   └──────────────────────┬───────────────────────────────┘  │
│                          │                                  │
├──────────────────────────┼──────────────────────────────────┤
│                          ▼                                  │
│   ┌──────────────────────────────────────────────────────┐  │
│   │                    Supabase                          │  │
│   │                                                      │  │
│   │   PostgreSQL    Auth (RLS)    Storage    Realtime    │  │
│   └──────────────────────────────────────────────────────┘  │
│                                                             │
│   ┌───────────────┐  ┌───────────────┐  ┌──────────────┐   │
│   │    Stripe      │  │  Claude AI    │  │  WhatsApp    │   │
│   │   Payments     │  │  Assistant    │  │  Integration │   │
│   └───────────────┘  └───────────────┘  └──────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js 16 (App Router, Server Components, Server Actions) |
| **UI** | React 19, Tailwind CSS 4.2, Framer Motion, Lucide Icons |
| **State** | Zustand (cart, filters, vehicle selector, UI) |
| **Database** | Supabase PostgreSQL with Row-Level Security |
| **Auth** | Supabase Auth (email/password, admin roles) |
| **Storage** | Supabase Storage (product images, media library) |
| **Payments** | Stripe (with mock provider for development) |
| **AI** | Anthropic Claude API (content assistant) |
| **Validation** | Zod schemas on all form inputs and API boundaries |
| **DnD** | @dnd-kit (sortable sections, reorderable products) |
| **Deployment** | Vercel (CI/CD from GitHub) |
| **Language** | TypeScript 5.9 (strict, ~194 files) |

---

## Key Features

### 🏗️ Custom CMS & Page Builder
Drag-and-drop homepage builder with **9 section types** (Hero, Categories, Products, Before/After, Testimonials, FAQ, Vehicle Selector, Why Us, Bottom CTA). Supports section variants, live preview, undo/redo, templates, and a full draft/publish workflow.

### 🤖 AI-Powered Content Assistant
Integrated AI panel (Claude API) that analyzes page content and suggests improvements. Returns structured **action cards** with confidence scoring — changes require explicit admin approval before execution.

### 🎨 Visual Theme Editor
Real-time theme customization with color pickers, typography settings, and layout options. Includes **WCAG contrast validation** to ensure accessibility compliance, plus preset themes.

### 🚗 Vehicle Compatibility System
Hierarchical **Make → Model → Year** selector that filters the entire product catalog. Synced across homepage, catalog pages, and individual product pages. Vehicle compatibility matrix managed per product.

### 📦 Product Management
Multi-step product wizard with image gallery, pricing (sale price support), stock tracking, SEO fields, vehicle compatibility matrix, and category assignment. Bulk operations and reordering.

### 📋 Order Lifecycle
Full order management with **stock reservation system** preventing overselling during concurrent checkouts. Status tracking (pending → confirmed → shipped → delivered), payment capture/cancel, and email notifications.

### 👥 Customer CRM
Customer profiles with tagging system, order history, lifetime value (LTV) tracking, and conversion metrics. Returning customer analysis.

### 🎟️ Coupon System
Percentage and fixed-amount discounts with usage limits, date ranges, minimum order thresholds, and per-customer restrictions.

### 📁 Media Library
Centralized asset management with drag-and-drop upload, folder organization, and bulk operations. Used across products, homepage sections, and gallery.

### 📊 Analytics Dashboard
Revenue charts, conversion rates, top-selling products, UTM source tracking, and content statistics. Configurable date ranges (7/30 days).

### 💬 WhatsApp Integration
Context-aware WhatsApp links for product inquiries, order updates, and customer support. Floating action button with smart pre-filled messages.

### 📱 Mobile-Optimized
Responsive design with mobile action bar, drawer navigation, touch-friendly interactions, and optimized product cards.

---

## Project Structure

```
top-cipuyim/
├── app/
│   ├── (store)/               # Public storefront
│   │   ├── (catalog)/         #   Product catalog pages
│   │   ├── checkout/          #   Checkout flow
│   │   └── order-*/           #   Order result pages
│   ├── admin/
│   │   ├── (panel)/           # Protected admin routes
│   │   │   ├── homepage/      #   Page builder
│   │   │   ├── products/      #   Product management
│   │   │   ├── orders/        #   Order management
│   │   │   ├── customers/     #   Customer CRM
│   │   │   ├── design/        #   Theme editor
│   │   │   ├── media/         #   Media library
│   │   │   ├── gallery/       #   Photo gallery
│   │   │   ├── navigation/    #   Menu editor
│   │   │   └── ...
│   │   └── login/             # Admin login
│   └── api/
│       ├── admin/ai/          # AI assistant endpoint
│       ├── payments/          # Stripe webhook + mock
│       └── cron/              # Scheduled tasks
├── components/
│   ├── sections/              # 9 homepage section components
│   ├── layout/                # Navbar, Footer, Cart, Search
│   ├── catalog/               # Filters, Gallery, Sort
│   ├── admin/                 # Edit-in-place toolbar
│   └── ui/                    # Shared UI components
├── lib/
│   ├── actions/               # 19 server action modules
│   ├── supabase/queries/      # 10 query modules
│   ├── ai/                    # AI types, prompts, executor
│   ├── theme/                 # Dynamic theme system
│   ├── payments/providers/    # Stripe + Mock providers
│   ├── email/providers/       # Email service integrations
│   └── validations/           # Zod schemas
├── stores/                    # Zustand stores (cart, filters, UI)
└── types/                     # TypeScript type definitions
```

---

## Architecture Highlights

### Server-First with React Server Components
Pages are rendered on the server for optimal SEO and performance. Client-side interactivity is layered on top via Zustand stores and client components only where needed.

### Database-Driven CMS
Homepage content is stored as JSONB in the `homepage_sections` table, allowing dynamic section management without code changes. Each section has `content`, `variant`, `is_published`, `is_visible`, and `sort_order` fields.

### Stock Reservation Pattern
During checkout, stock is **reserved** (decremented) when payment begins and **released** if payment fails or times out. A cron job cleans up stale reservations. This prevents overselling during concurrent checkouts.

### Pluggable Provider Architecture
Payment and email systems use a provider pattern — Stripe for production, mock provider for development. New providers can be added without modifying business logic.

### Type-Safe Database Layer
TypeScript types are generated from the Supabase schema. Zod validation is applied at all form inputs and API boundaries, ensuring end-to-end type safety.

### Full RTL Support
Complete right-to-left layout with Heebo Hebrew font, `dir="rtl"` at the root, and Hebrew UI throughout. All components are designed RTL-first.

---

## Getting Started

### Prerequisites

- Node.js 18+
- Supabase project (PostgreSQL)
- Stripe account (for payments)
- Anthropic API key (for AI assistant, optional)

### Setup

```bash
# Clone the repository
git clone https://github.com/Royvivante/top-cipuyim.git
cd top-cipuyim

# Install dependencies
npm install

# Configure environment variables
cp .env.local.example .env.local
# Edit .env.local with your Supabase, Stripe, and Anthropic keys

# Run development server
npm run dev
```

### Environment Variables

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-side) |
| `STRIPE_SECRET_KEY` | Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `ANTHROPIC_API_KEY` | Anthropic Claude API key (AI assistant) |

---

## Database Schema

The database includes 11 migrations covering:

- **Products & Categories** — Full product catalog with variants, pricing, stock
- **Orders & Reservations** — Order lifecycle with stock reservation system
- **Homepage Sections** — CMS content stored as JSONB with versioning
- **Customers** — Customer profiles with tagging and LTV tracking
- **Coupons** — Discount system with rules and usage limits
- **FAQs & Testimonials** — Content management for social proof
- **Gallery** — Photo gallery with categorization
- **Vehicles** — Make/Model/Year compatibility matrix
- **Navigation** — Dynamic menu management
- **Theme** — Site-wide design configuration
- **Activity Log** — Admin audit trail

All tables use **Row-Level Security (RLS)** policies for data protection.

---

## License

Private project — All rights reserved.
