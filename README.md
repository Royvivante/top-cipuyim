# Top Cipuyim

Production e-commerce platform for a vehicle protection business (PPF, ceramic coating, window tinting). Live at [top-tzipuim.vercel.app](https://top-tzipuim.vercel.app).

## Problem

Vehicle protection services are sold through phone calls and WhatsApp messages. The business has no catalog, no online ordering, no way to track customers, and no analytics. The owner updates pricing by editing a printed sheet. Customers cannot browse options, compare packages, or pay without calling. Every sale depends on the owner being available to answer.

## Solution

Top Cipuyim is a full-stack e-commerce system that handles the entire sales pipeline: product catalog with variant pricing, Stripe checkout with stock reservation, a drag-and-drop CMS for the homepage, customer CRM with lifecycle tracking, and an admin dashboard with revenue analytics. The owner manages everything through an admin panel -- no code changes needed for content, pricing, or inventory updates.

The system is Hebrew-first with full RTL layout, built for the Israeli market.

## Key Features

**Product Catalog and Checkout**
- Product management with categories, variants, pricing tiers, and image galleries
- Stripe checkout integration with real-time stock reservation to prevent overselling during concurrent purchases
- Pluggable payment provider pattern: Stripe for production, mock provider for development and testing
- Cart state management via Zustand with persistence across sessions
- Order lifecycle tracking from cart through payment to fulfillment

**Stock Reservation System**
- When a customer enters checkout, inventory is reserved with a TTL
- Concurrent purchases against the same stock trigger reservation conflicts rather than overselling
- Expired reservations are automatically released via a cron cleanup endpoint
- Reservation logic is isolated in `stock-reservation.ts`, decoupled from the payment provider

**CMS Homepage Builder**
- Drag-and-drop homepage editor using @dnd-kit with 9 section types: hero banner, featured products, testimonials, services grid, gallery, stats counter, CTA blocks, text content, and video embed
- Each section is independently configurable with live preview
- Non-technical users reorder and customize the homepage without developer involvement
- Section state persisted to Supabase with optimistic UI updates

**Admin Panel**
- Customer CRM with lifecycle stages, contact history, and notes
- Revenue analytics dashboard with date range filtering
- Order management with status transitions and fulfillment tracking
- Product inventory management with stock level alerts
- WhatsApp integration for direct customer communication

**AI Assistant**
- Integrated AI chat for customer support and product recommendations
- API route handler with streaming responses
- Context-aware responses based on product catalog data

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16, React 19, TypeScript (strict mode) |
| Database | Supabase (PostgreSQL + Row-Level Security) |
| Payments | Stripe (pluggable provider pattern with mock fallback) |
| State | Zustand (4 stores: cart, filters, UI, vehicle) |
| Styling | Tailwind CSS 4.2, CSS variables, RTL-first |
| Validation | Zod schemas across client and server |
| Animation | Framer Motion |
| Drag & Drop | @dnd-kit/core + @dnd-kit/sortable |
| Deployment | Vercel (CI/CD on push) |
| AI | Anthropic API (streaming chat) |

## Architecture

```
Browser (React 19 SPA via Next.js)
    |
    | Server Actions (23 modules) + API Routes
    |
    v
Next.js Server (Vercel Edge + Node.js)
    |
    +-- lib/actions/          23 server action modules
    |   +-- products.ts       Catalog CRUD, variant management
    |   +-- orders.ts         Order lifecycle, fulfillment
    |   +-- customers.ts      CRM operations, lifecycle tracking
    |   +-- homepage.ts       CMS section management
    |   +-- checkout.ts       Payment initiation, stock reservation
    |   +-- analytics.ts      Revenue queries, date aggregations
    |   +-- ...               18 more action modules
    |
    +-- lib/payments/         Pluggable payment providers
    |   +-- stripe.ts         Production Stripe integration
    |   +-- mock.ts           Development/testing provider
    |   +-- stock-reservation.ts  Inventory locking with TTL
    |
    +-- lib/queries/          15 data query modules
    |
    +-- lib/stores/           Zustand state (cart, filters, UI, vehicle)
    |
    +-- api/routes/
    |   +-- ai-assistant/     Streaming AI chat endpoint
    |   +-- stripe-webhook/   Payment confirmation handler
    |   +-- mock-payment/     Dev payment simulation
    |   +-- cron/cleanup/     Expired reservation cleanup
    |
    v
Supabase
    +-- PostgreSQL with Row-Level Security
    +-- 12 migrations (001_initial → 012_security_hardening)
    +-- Storage buckets (product images, CMS assets)
```

**Server Actions over API Routes.** Most data mutations use Next.js Server Actions rather than traditional API routes. This eliminates the need for a separate REST layer -- the server action is called directly from the component, validated with Zod on the server side, and returns typed results. API routes are reserved for external integrations (Stripe webhooks, AI streaming, cron jobs).

**Pluggable Payment Providers.** The payment layer is abstracted behind a provider interface. `stripe.ts` handles production payments; `mock.ts` simulates the full payment flow for development without touching Stripe's API. Switching providers is a single environment variable change. The stock reservation system operates independently of the provider, preventing inventory race conditions regardless of which payment backend is active.

**Row-Level Security.** Supabase RLS policies enforce data access at the database level. Admin operations require authenticated sessions with admin role claims. Customer data is scoped to the owning user. This means even if a server action has a bug that omits a filter, the database itself prevents cross-user data access.

**12 Database Migrations.** The schema evolved through 12 sequential migrations covering: initial product/order tables, customer CRM fields, homepage CMS storage, stock reservation mechanics, analytics views, and security hardening (RLS policies, index optimization, constraint tightening).

## Challenges and Solutions

**Stock reservation under concurrent load.** Two customers adding the last item to their carts simultaneously could both reach checkout and both pay, resulting in overselling. The system reserves stock at checkout entry using a database-level lock with a TTL. If the payment completes, the reservation converts to a sale. If the customer abandons checkout or the TTL expires, a cron endpoint releases the reservation back to available inventory. The reservation logic is decoupled from the payment provider so it works identically with Stripe and mock payments.

**CMS drag-and-drop with 9 section types.** Each homepage section has different configuration fields (a hero needs an image and CTA text; a stats counter needs numbers and labels; a gallery needs an image array). The CMS stores section config as typed JSON in Supabase, with Zod schemas validating each section type on save. The drag-and-drop reordering uses @dnd-kit with optimistic updates -- the UI reorders immediately while the database write happens in the background. If the write fails, the UI rolls back.

**Hebrew RTL as default, not afterthought.** The entire UI is built RTL-first. Tailwind's RTL utilities handle directional spacing. Layout components use CSS logical properties. The admin panel, checkout flow, and CMS editor all render correctly in RTL without any LTR-to-RTL conversion layer. This avoids the common problem of RTL support being a broken mirror image of an LTR design.

**194 TypeScript files in strict mode.** The entire codebase runs with TypeScript strict mode enabled. Zod schemas provide runtime validation that matches the TypeScript types -- a single schema definition generates both the runtime validator and the compile-time type. This eliminates the common drift between "what the code expects" and "what the database actually sends."

## Codebase Stats

| Metric | Count |
|--------|-------|
| TypeScript files | 194 |
| Server action modules | 23 |
| Database migrations | 12 |
| Query modules | 15 |
| Zustand stores | 4 |
| CMS section types | 9 |
| Homepage components | 9 |

## How to Run

### Prerequisites
- Node.js 18+
- Supabase project (or local Supabase CLI)
- Stripe account (test mode for development)

### Setup

```bash
git clone https://github.com/Royvivante/top-cipuyim.git
cd top-cipuyim
npm install
cp .env.local.example .env.local    # Fill in your keys
```

### Environment Variables

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
ANTHROPIC_API_KEY=your-key           # For AI assistant feature
PAYMENT_PROVIDER=stripe              # or "mock" for development
```

### Development

```bash
npm run dev          # Start development server at localhost:3000
```

### Database Migrations

```bash
supabase db push     # Apply all 12 migrations to your Supabase project
```

### Deployment

The project deploys automatically to Vercel on push to master. Environment variables are configured in the Vercel dashboard.

## Future Improvements

- Multi-language support (English alongside Hebrew)
- Email notifications on order status changes via Resend
- Inventory alerts when stock drops below configurable thresholds
- Customer review and rating system
- Integration with Israeli shipping providers for delivery tracking
- A/B testing framework for homepage CMS sections
