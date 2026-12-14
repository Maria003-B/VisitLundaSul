This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Homepage structure and form submissions

The homepage is composed from the section components under `components/sections`
and the typed content under `data/`. The interactive map uses Leaflet with
OpenStreetMap tiles.

The Hero uses the existing `/home/RIO.jpg` image and lightweight Canvas 2D
effects in `components/hero/`; no video or mask assets are currently present.
The water uses a configurable polygon and the vegetation uses a CSS mask
fallback. Optional replacements can be supplied as
`public/images/hero-cachoeira.jpg`,
`public/images/masks/agua-mask.png`,
`public/images/masks/vegetacao-mask.png`, and
`public/videos/hero-cachoeira.mp4` (plus `.webm` and a mobile encode).

The homepage contact form sends `POST /api/contacto`; the newsletter sends
`POST /api/submissions`. Both routes use the same institutional receiver. The
Invest Desk form stores requests in PostgreSQL through `POST /api/atendimento`
and supports reference lookup through `GET /api/atendimento?reference=...`.
Company registration requests from `/empresas` use the same submission,
reference-tracking and Backoffice review flow.
Configure these server-side variables in `.env.local` or the deployment
environment:

```text
VISITLUNDASUL_SUBMISSIONS_URL=https://your-institutional-receiver.example/submissions
VISITLUNDASUL_SUBMISSIONS_TOKEN=
DATABASE_URL=postgresql://user:password@host:5432/database
```

Run `npm run db:migrate` after setting `DATABASE_URL` to create the portal
tables. References are allocated transactionally per UTC year. The public
lookup returns only the reference, date, request nature and current status; it
does not expose contact details or the submitted description. Requests start
as `Recebido`; an authenticated administrator can update them in the Backoffice.

## Backoffice

The Backoffice is available at `/backoffice`. Google sign-in remains disabled
until all of these server-side variables are configured:

```text
ADMIN_EMAIL=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
NEXTAUTH_SECRET=
NEXTAUTH_URL=https://portal.example.org
```

`ADMIN_EMAIL` is the only account allowed to enter. `NEXTAUTH_SECRET` must be a
random secret of at least 32 characters. Register
`NEXTAUTH_URL/api/auth/callback/google` as the Google OAuth redirect URI. Use
`http://localhost:3000` for local development. Run `npm run db:migrate` before
using the editorial dashboard; status changes and content edits are recorded
in the database audit log.

The portal does not contain an official VisitLundaSul WhatsApp number yet. The
WhatsApp action stays unavailable until `NEXT_PUBLIC_WHATSAPP_NUMBER` is set
to the verified digits-only number, including Angola's `244` country code.
Do not use a placeholder phone number in production.

The URL must use HTTPS (HTTP is allowed only for a local development receiver).
The optional token is sent as a Bearer authorization header and must not be
exposed to browser code. The receiver must validate and persist or route each
request, then return JSON confirming the operation:

- Contact: `{ "ok": true, "received": true }`
- Newsletter: `{ "ok": true, "subscribed": true }`
- Existing newsletter address: `{ "ok": true, "alreadySubscribed": true }`

A successful HTTP status without the matching confirmation is treated as an
error. The site does not report a message as sent or an address as subscribed
when the receiver is unavailable, unconfigured, or has not confirmed the
operation. The newsletter receiver must perform durable duplicate detection.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
