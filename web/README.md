# RentIt web

The public website and the web portal for RentIt, a peer-to-peer rental
marketplace. It talks to the NestJS API in `../api`, the same backend as the
mobile app.

- **Public site** (`/`): hero, the app, the idea, the mission, categories, the
  Rent Check (rent or buy?), how it works, an earnings calculator with live
  listings, FAQ, and a sign-up form over a dotted map of Rwanda. English and
  Kinyarwanda, along with sign-in; the portal is English only.
- **Sign in** (`/sign-in`): phone number → 6-digit SMS code → name for new
  accounts. Password sign-in and password reset are also supported.
- **Portal** (`/app`), role-aware:
  - **Renters**: Explore (anyone can browse without an account), listing
    detail with date picker and price breakdown, bookings with a live timeline,
    MoMo/Airtel payment, extensions, reviews and disputes. Also Messages,
    Saved, Nearby map, Inbox, Payments, Help and Settings.
  - **Owners**: overview with earnings chart and withdrawals, listings
    (photos, blocked dates, pause, boost, delete), and incoming requests.
  - **Admins**: console, users, listing moderation, money, trust & safety,
    reviews.

## Run it

Start the API first (see `../starter-cmds.md`), then:

```bash
cd web
cp .env.example .env.local   # point NEXT_PUBLIC_API_URL at your API
npm install
npm run dev                  # http://localhost:3100
```

`npm run build && npm start` serves a production build on the same port.

| Variable | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:3000/api/v1` | API base URL, including `/api/v1` |
| `NEXT_PUBLIC_SANDBOX` | `true` | Shows the "payments are simulated" strip in the portal |

### Demo accounts (from `npm run prisma:seed`)

All use the password `Password123!` ("Use a password instead" on the sign-in page):

| Phone | Role |
| --- | --- |
| 078 000 0001 | Admin (also owner and renter) |
| 078 000 0002 | Owner |
| 078 000 0003 | Renter |

In development the API returns the SMS code in its response, and the sign-in
screen shows it with a "Use it" shortcut.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 ·
TanStack Query · Motion · Leaflet · Satoshi (self-hosted, `src/fonts`).

Design tokens live in `src/app/globals.css`. The palette is 60% / 30% / 10%:
black and white swap between light and dark themes, and red `#F4442E` is the
only accent. `.panel` is the rounded tile the public site is laid out on,
`.flip` paints a panel in the opposite scheme, and `.glow-frame` is the glowing
red frame around the web preview. Satoshi is the only typeface; large text
uses Light (300) with tight negative tracking (`.display`).

Public wording lives in `src/lib/copy` (`en.ts`, and `rw.ts` with the same
shape); read it with `useCopy()`. Item drawings are in
`src/components/item-art.tsx`.

```
src/
  app/                 routes: / (site), /sign-in, /app/** (portal)
  components/
    marketing/         public site sections, hero illustration, Rwanda map
    auth/              sign-in illustrations
    app/               portal shell, cards, calendar, charts, booking UI, map
    ui/                buttons, inputs, modals, badges, layout primitives
  lib/                 API client (token refresh), auth, queries, types, formatting
public/                icon.svg and apple-icon.png (the app icon)
```

## Notes

- Payments use the API's mock MoMo/Airtel flow: "Simulate approval" confirms
  the payment. Swap in real provider callbacks before going live.
- Tokens are kept in `localStorage` and refreshed automatically on a 401.
- Map tiles come from the public OpenStreetMap server, which is fine for
  development only.
