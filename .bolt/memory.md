# Project memory

## Product intent & audience

- Storefront for a tailoring/fashion business ("fripet")
- Public-facing: shop, blog, portfolio pages for customers to browse products, book appointments, and place orders
- Admin dashboard for managing designs, messages, SEO, and analytics
- Contact and order notifications sent via email

## Brand personality & voice

- Tailoring/fashion niche — implies craftsmanship, quality, and style
- Production-grade presentation expected (not generic or cookie-cutter)

## Visual design & UX direction

- Fully featured, production-worthy webpages; avoid cookie-cutter templates
- Tailwind CSS is the styling system (spacing, responsive layout, design)
- Custom `Animated` components provide Framer Motion-style animation patterns
- Lucide React used for all icons and logos
- Multi-page navigation via React Router (shop, blog, portfolio, checkout, admin)

## Decisions, constraints & rationale

- **Stack**: Vite + React + TypeScript
- **Styling**: Tailwind CSS only — no extra UI theme/icon packages unless explicitly requested
- **Icons**: lucide-react exclusively
- **Backend**: Supabase — database, authentication, and email-sending function
- **Data entities**: products, blog posts, appointments, orders, admin accounts
- **Payments**: Stripe-ready structure (cart context + checkout pages) but not confirmed active
- **Code quality**: ESLint configured
- **Animation**: Handled via custom `Animated` components rather than a third-party animation library

## Open questions & assumptions

- Stripe integration is structurally present but may not be fully wired or live
- Supabase email function assumed deployed; environment/config status unverified
- "fripet" assumed to be the brand name (exact spelling/casing to confirm)
- Admin dashboard scope (SEO, analytics specifics) inferred but not fully specified