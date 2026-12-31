# Blood Donation Platform (LifeDrop)

**Every drop counts. Every donor matters.**

A full-stack blood donation platform that connects blood donors with people who need blood, makes donation requests easy to create and discover, and gives donors, volunteers, and administrators role-based tools to manage requests and contributions.

![Next.js](https://img.shields.io/badge/Next.js-16.5.3-black?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19.3.1-149ECA?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3.3-06B6D4?logo=tailwindcss)
![Express](https://img.shields.io/badge/Express-5.3.0-000000?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9.13.7-47A248?logo=mongodb)
![Better Auth](https://img.shields.io/badge/Auth-Better_Auth-111827)
![Stripe](https://img.shields.io/badge/Payments-Stripe-635BFF?logo=stripe)
![Gemini](https://img.shields.io/badge/AI-Google_Gemini-4285F4?logo=googlegemini)

## Quick Access

| Resource | Link |
| --- | --- |
| Live Website | [blood-donation-zeta-ten.vercel.app](https://blood-donation-zeta-ten.vercel.app) |
| Live Backend API | [blood-donation-server-lake-alpha.vercel.app](https://blood-donation-server-lake-alpha.vercel.app) |
| API Health Check | [blood-donation-server-lake-alpha.vercel.app/](https://blood-donation-server-lake-alpha.vercel.app/) |
| Client GitHub Repository | [SobojCoder/blood_donation](https://github.com/SobojCoder/blood_donation) |
| Server GitHub Repository | [SobojCoder/blood_donation_server](https://github.com/SobojCoder/blood_donation_server) |

## Table of Contents

- [Quick Access](#quick-access)
- [Project Overview](#project-overview)
- [Main Features](#main-features)
- [User Roles](#user-roles)
- [Technologies Used](#technologies-used)
- [Project Structure](#project-structure)
- [Installation and Setup](#installation-and-setup)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [Authentication and Authorization](#authentication-and-authorization)
- [Screenshots](#screenshots)
- [Live Demo and Repository](#live-demo-and-repository)
- [Future Improvements](#future-improvements)
- [Author](#author)

## Project Overview

LifeDrop is a blood donation coordination and request-management platform. Users can register, maintain a donor profile with their blood group and location, create blood donation requests for recipients, browse pending requests, and agree to donate. Each request moves through a controlled lifecycle: `pending`, `inprogress`, `done`, or `canceled`.

The project is split into two applications:

- **Frontend:** a Next.js App Router application in this repository (`blood_donation`) with public pages, authentication screens, dashboards for each role, funding pages, an AI chatbot, and a same-origin API proxy.
- **Backend:** a separate Express and MongoDB API (`blood_donation_server`) that stores users, donation requests, contact messages, and funding records, verifies Better Auth sessions, enforces role and ownership rules, and processes Stripe payments and webhooks.

The platform also supports optional funding contributions through Stripe Checkout, a contact form that persists messages to MongoDB, ImgBB-hosted avatars, and a Google Gemini-powered website assistant.

## Main Features

### Authentication and Profile

- **User registration and login**
  - Email and password registration with full name, password confirmation, blood group, district, and upazila.
  - Optional profile avatar upload during registration.
  - Email/password sign-in and sign-out using Better Auth.
  - Better Auth is also configured with a GitHub OAuth provider; the current sign-in and registration UI exposes email/password forms.
- **Profile management**
  - Role-themed profile page at `/dashboard/<role>/profile`.
  - Read-only view by default; **Edit profile** enables editing.
  - Editable fields: full name, avatar, blood group, district, and upazila using fixed option lists.
  - Email address is always read-only.
  - Avatar images are uploaded through the Next.js image route to ImgBB. The browser attempts to resize avatars to a maximum dimension of 512px and convert them to JPEG before upload (accepted source types: JPG, PNG, WEBP, GIF; max 5 MB).

### Blood Donation Requests

- **Create donation requests**
  - Available from `/create-donation-request`, which redirects signed-in users to their role dashboard form, or from the dashboard navigation.
  - Fields: recipient name, recipient district, recipient upazila, hospital name, hospital address, blood group, donation date, donation time, and an optional message.
  - Requester name, requester email, initial status (`pending`), and responder fields are controlled by the server, not accepted from the request body.
  - Only authenticated, active (non-blocked) users can create requests.

- **Browse and respond to pending requests**
  - Public `/donation-requests` page displays pending requests as cards with a refresh button.
  - Request details open in a modal.
  - Signed-in users can respond to a pending request to agree to donate, subject to server-side transition and ownership rules.
  - Requests created by the current user are marked **Your Request** instead of showing the response action.
  - The public page has no search or filter controls.

- **Search and filter requests**
  - Admin and volunteer **All Requests** tables include:
    - Search by requester name, requester email, recipient name, or hospital name.
    - Blood group filter.
    - Status filter.
    - Pagination and reset filters.
  - Donor **My Donations** page includes:
    - Two tabs: **My Created Requests** and **Requests I Will Donate**.
    - Status filter buttons: All, Pending, In Progress, Done, Canceled.
    - Pagination (5 requests per page).
  - The Express API also supports query filters for `district`, `upazila`, `searchTerm`, `bloodGroup`, `status`, `requesterEmail`, and `responderEmail`. District and upazila query filters are currently API capabilities; they are not exposed as UI filter controls.
  - Request cards and tables display the recipient's district and upazila, hospital, blood group, date, and time.

- **Manage personal donation requests**
  - Donor **Requests** page lists requests created by the signed-in user.
  - View request details at `/dashboard/donor/requests/[id]`.
  - Edit a request at `/dashboard/donor/requests/[id]/edit`; only the original requester can edit.
  - Permanently delete a request; only the requester or an admin can delete one.
  - Donor **My Donations** tab **My Created Requests** shows create-request actions, view/edit/delete icons, and permitted status controls.
  - **Requests I Will Donate** lists requests the user has agreed to donate to and provides permitted status actions for the accepted donor.

- **Donation request status management**
  - Status values: `pending`, `inprogress`, `done`, `canceled`.
  - Status transitions are validated on the server and guarded by atomic database updates so two donors cannot accept the same pending request at once.
  - See [Donation Request Status Rules](#donation-request-status-rules) for the full transition matrix.

### Dashboards and Administration

- **Role-based dashboards**
  - `/dashboard` renders the overview for the signed-in user's role.
  - Role-specific areas exist at `/dashboard/donor`, `/dashboard/volunteer`, and `/dashboard/admin`.
  - Dashboards have responsive sidebars with a mobile drawer, role navigation, user summary, sign-out action, and profile/funding history links.
  - Unauthenticated dashboard visits redirect to sign-in; a signed-in user visiting another role's dashboard path is redirected to `/forbidden`.
  - Donor overview shows the donor's recent requests and quick actions. Admin and volunteer overviews show platform statistics: total users, total donors, total donation requests, total funding, and recent users.

- **Admin user management**
  - Admin page at `/dashboard/admin/users`.
  - Search users by name or email, filter by role and status, reset filters, and paginate the user table.
  - Admins can change another user's role (`donor`, `volunteer`, `admin`).
  - Admins can block or unblock another user (`active`, `blocked`).
  - Admins cannot change their own role or own account status; this is enforced by both the UI and the backend service.

- **Volunteer dashboard and permissions**
  - Volunteer navigation includes Overview, Create Donation Request, All Requests, My Funding History, and Profile.
  - Volunteers can view all donation requests and use the shared search, blood group, and status filters.
  - Volunteers can perform status changes only when their role/ownership satisfies the normal transition rules; they do not get the admin's arbitrary-status override.
  - The volunteer All Requests table has no delete action.
  - Volunteers can create donation requests, update their own profile, and view their funding history.

- **Admin request management**
  - Admin page at `/dashboard/admin/all-requests` uses the shared request table with delete enabled.
  - Admins can view all requests, search/filter them, delete any request, and update any request to any valid status.
  - Editing request details remains owner-only: even admins cannot edit someone else's request through the edit endpoint.

### Funding and Payments

- **Stripe Checkout funding**
  - Public Funding page at `/funding` lists successful (paid) contributions and provides a **Give Fund** modal.
  - Starting a contribution requires authentication.
  - Contributions use Stripe Checkout in **USD**.
  - Amount must be a whole number from **1 to 1,000,000 USD**.
  - Preset amount buttons are `10`, `25`, `50`, and `100`; a custom amount can also be entered.
  - A pending funding record is created before redirecting to Stripe Checkout.
  - Success page `/funding/success` reads the Stripe Checkout session ID, verifies the payment for the signed-in user, and polls the verification endpoint while the payment is pending.
  - Cancel page `/funding/cancel` explains that checkout was canceled and no payment was marked as paid.
  - Public funding history shows donor name, amount, currency, and paid date; it does not expose donor email.
  - Signed-in users can view their own paid funding records at `/funding/history` and in their dashboard **My Funding History** page.
  - Stripe webhook endpoint verifies the raw request body signature and handles paid, failed, and expired checkout sessions idempotently.

### Other Implemented Features

- **Contact form**
  - Contact form on the home page and `/contact` page collects name, email, optional phone, subject, and message.
  - Subject options: `Blood Donation`, `Blood Request`, `Become a Donor`, `Partnership`, `Other`.
  - Messages are persisted in MongoDB through `POST /api/v1/contact-messages`.
  - Validation includes email format, optional phone format, message length (5–2000 characters), and subject validation.
  - There is currently no admin UI for reading or managing contact messages.

- **AI chatbot**
  - Floating chatbot widget rendered globally in the root layout.
  - Sends chat history (last 12 messages, each up to 2000 characters) to `POST /api/chat`.
  - Uses the official `@google/genai` SDK with the Gemini Interactions API and a system instruction built from `src/lib/ai/website-context.ts`.
  - The system prompt supports replies in English, Bangla, or Banglish based on the visitor's language and instructs the assistant to answer only from the website context.
  - Optional auth gate: set `CHATBOT_REQUIRE_AUTH=true` to require a Better Auth session for chat requests.

- **Responsive UI and supporting pages**
  - Tailwind CSS responsive layouts with mobile navigation and dashboard drawer.
  - Public pages include Home, About, Contact, FAQ, Privacy Policy, Terms, Donation Requests, Funding, Sign In, Registration, and Funding History.
  - Status pages exist for `/forbidden`, `/unauthorized`, and `/maintenance`.
  - Loading, error, empty, and skeleton states are implemented across public and dashboard views.
  - Toasts via `react-hot-toast`; icons via `lucide-react` and `react-icons`.

## User Roles

New registrations receive the `donor` role and `active` status by default. The `role` and `status` fields cannot be set by the client during sign-up; an admin manages them afterward.

| Capability | Donor | Volunteer | Admin |
| --- | --- | --- | --- |
| Register/sign in and manage own profile | Yes | Yes | Yes |
| Browse pending requests and respond to another user's pending request | Yes | Yes | Admin can set any valid status; normal donor acceptance records responder details |
| Create a donation request | Yes (active account) | Yes (active account) | Yes (active account) |
| View own requests and edit own request details | Yes | Own requests only | Own requests only (edit is owner-only even for admins) |
| Delete own request | Yes | Backend permits owner; no delete action in volunteer All Requests table | Yes |
| Delete any request | No | No | Yes (via API and admin table) |
| View all requests with search/filter | No (own requests only) | Yes | Yes |
| Update request status under normal transition rules | Owner/accepted-donor rules | Owner/accepted-donor rules | Admin can set any valid status |
| Manage users (roles, block/unblock) | No | No | Yes, except own role/status |
| View admin/volunteer platform statistics | No | Yes | Yes |
| Give funding and view personal funding history | Yes | Yes | Yes |

### Donor

A donor can register with their blood group, district, and upazila, browse pending requests, respond to someone else's pending request, create requests for recipients, and track both requests they created and requests they agreed to donate to. Donors can cancel their own pending or in-progress requests, and the accepted donor can cancel their commitment or mark an in-progress request as done.

### Volunteer

A volunteer has the donor capabilities plus access to the volunteer dashboard and the **All Requests** table. Volunteers can inspect all requests, search/filter them, and update statuses where the normal transition and ownership rules allow it. The volunteer dashboard shows platform statistics. Volunteers do not have the admin user-management features and do not have a delete action in the All Requests table.

### Admin

An admin has the admin dashboard, platform statistics, full request visibility, and permission to delete any request and set any valid request status. The admin area also includes user management: list/search/filter users, change roles, and block or unblock accounts. Self-protection rules prevent an admin from changing their own role or account status.

Blocked accounts remain visible in user management, but `requireActiveUser` rejects them from creating, editing, updating status of, or deleting donation requests.

## Technologies Used

### Frontend

- **Framework:** Next.js 16.5.3 (App Router, Turbopack)
- **React:** 19.3.1 (`react`, `react-dom`)
- **Language:** TypeScript 5
- **Styling:** Tailwind CSS 4.3.3 with the `@tailwindcss/turbopack` loader, `tw-animate-css`, and custom CSS tokens/keyframes in `src/app/globals.css`
- **UI primitives and components:** shadcn (`base-nova` style), `@base-ui/react` (not Radix), `class-variance-authority`, `cn`
- **Icons and notifications:** `lucide-react`, `react-icons`, `react-hot-toast`
- **Authentication:** Better Auth 1.7.31 with `@better-auth/mongo-adapter` and the `mongodb` driver
- **AI assistant:** `@google/genai` 3.12.0 using the Gemini Interactions API
- **Next.js configuration:** `cacheComponents`, `partialPrefetching`, `reactCompiler`, remote image support for `i.ibb.co`, and a `/api/backend/:path*` rewrite to the Express API
- **Linting:** ESLint 10 with `eslint-config-next`

### Backend

- **Runtime:** Node.js (ES modules, `"type": "module"`)
- **Framework:** Express 5.3.0
- **Database:** MongoDB with Mongoose 9.13.7
- **Authentication verification:** Better Auth session cookie validation through `${BETTER_AUTH_URL}/api/auth/get-session`
- **Payments:** Stripe 23.4.0 (Checkout Sessions and signed webhooks)
- **Middleware and configuration:** `cors`, `dotenv`; `nodemon` is installed as a dev dependency but the project scripts use Node's built-in `--watch`

### External Services

- **MongoDB:** shared database (`Blood_Donation`) for Better Auth and Express data
- **Stripe:** Checkout Sessions, payment verification, and webhooks
- **ImgBB:** avatar/image hosting through the server-side Next.js upload route
- **Google Gemini:** chatbot responses through the Interactions API

## Project Structure

The frontend and backend are maintained as separate applications/repositories in sibling directories:

```text
parent-folder/
├── blood_donation/            # Next.js frontend (this repository)
└── blood_donation_server/     # Express + MongoDB backend
```

### Frontend Structure

```text
blood_donation/
├── public/                          # Static assets
├── src/
│   ├── app/                         # Next.js App Router
│   │   ├── api/
│   │   │   ├── auth/[...all]/route.ts    # Better Auth Next.js handler
│   │   │   ├── chat/route.ts             # Gemini chatbot API route
│   │   │   └── upload/image/route.ts     # ImgBB upload route
│   │   ├── dashboard/
│   │   │   ├── layout.tsx                # Dashboard shell wrapper
│   │   │   ├── page.tsx                  # Role-based overview redirect/render
│   │   │   ├── admin/                    # Admin overview, users, all requests,
│   │   │   │                             # create request, funding history, profile
│   │   │   ├── donor/                    # Donor overview, donations, requests,
│   │   │   │                             # request details/edit, create request,
│   │   │   │                             # funding history, profile
│   │   │   ├── volunteer/                # Volunteer overview, all requests,
│   │   │   │                             # create request, funding history, profile
│   │   │   └── [role]/[section]/page.tsx # Placeholder for unbuilt dashboard sections
│   │   ├── donation-requests/page.tsx    # Public pending-request listing
│   │   ├── create-donation-request/      # Redirects to role create-request form
│   │   ├── funding/                      # Funding page, success, cancel, history
│   │   ├── sign-in/page.tsx              # Sign-in form
│   │   ├── registration/page.tsx         # Registration form
│   │   ├── about/page.tsx
│   │   ├── contact/page.tsx
│   │   ├── faq/page.tsx
│   │   ├── privacy-policy/page.tsx
│   │   ├── terms/page.tsx
│   │   ├── forbidden/page.tsx
│   │   ├── unauthorized/page.tsx
│   │   ├── maintenance/page.tsx
│   │   ├── layout.tsx                    # Root layout, fonts, toaster, chatbot
│   │   ├── page.tsx                      # Home page
│   │   └── globals.css                   # Tailwind theme tokens and animations
│   ├── components/
│   │   ├── dashboard/
│   │   │   ├── dashboard-shell.tsx       # Sidebar/topbar, role guard, navigation
│   │   │   ├── donor-overview.tsx        # Donor dashboard overview
│   │   │   ├── stats-overview.tsx        # Admin/volunteer statistics overview
│   │   │   ├── admin-users-table.tsx     # User management table
│   │   │   ├── admin-donation-requests-table.tsx  # Shared admin/volunteer request table
│   │   │   ├── donation-requests-table.tsx        # Donor "My Donations" table
│   │   │   ├── my-donation-requests.tsx           # Donor personal requests page
│   │   │   ├── donor-donation-request-details.tsx
│   │   │   ├── donor-edit-donation-request.tsx
│   │   │   ├── create-donation-request-form.tsx
│   │   │   ├── funding-history.tsx       # Dashboard funding history
│   │   │   └── overview-welcome.tsx
│   │   ├── funding/
│   │   │   ├── give-fund-modal.tsx       # Stripe funding amount modal
│   │   │   └── funding-history-table.tsx # Shared funding history table
│   │   ├── homePage/
│   │   │   ├── bannar.tsx                # Hero section
│   │   │   ├── feature.tsx               # Features section
│   │   │   └── contactUs.tsx             # Contact form and contact info
│   │   ├── profile/
│   │   │   └── profile-form.tsx          # Profile editing form
│   │   ├── ui/                           # Reusable buttons, dialogs, states, skeletons
│   │   ├── chatbot.tsx                   # Floating Gemini chatbot widget
│   │   ├── conditionalLayout.tsx         # Navbar/footer visibility wrapper
│   │   ├── donation-request-modal.tsx    # Public request details/respond modal
│   │   ├── footer.tsx
│   │   ├── navbar.tsx
│   │   └── user-avatar.tsx
│   └── lib/
│       ├── ai/website-context.ts         # Chatbot website context
│       ├── api/                          # Frontend API clients and types
│       │   ├── client.ts                 # Fetch wrapper, errors, base URL
│       │   ├── contact.ts
│       │   ├── dashboard-stats.ts
│       │   ├── donation-requests.ts
│       │   └── users.ts
│       ├── action/                       # Mutation helpers
│       │   ├── donation-requests.ts
│       │   └── users.ts
│       ├── auth/
│       │   ├── auth.ts                   # Better Auth server config
│       │   └── auth-client.ts            # Better Auth React client
│       ├── funding/funding.ts            # Funding API helpers and formatters
│       ├── dashboard.ts                  # Role metadata and profile themes
│       ├── donation-request-permissions.ts # UI mirror of status permissions
│       ├── image.ts                      # Image validation, preview, resize, ImgBB upload
│       └── utils.ts                      # `cn` helper
├── next.config.ts                        # Rewrite, images, PPR/cache config, Tailwind loader
├── package.json                          # Frontend scripts and dependencies
├── package-lock.json
└── README.md
```

### Backend Structure

```text
blood_donation_server/
├── src/
│   ├── server.js                     # Entry point: loads dotenv, connects DB, starts server
│   ├── app.js                        # Express app, CORS, raw Stripe webhook, JSON, routes
│   └── app/
│       ├── config/
│       │   ├── db.js                 # Cached Mongoose connection (Blood_Donation default)
│       │   └── stripe.js             # Stripe client initialization
│       ├── middlewares/
│       │   ├── auth.middleware.js    # Validates Better Auth session cookie
│       │   ├── role.middleware.js    # requireAdmin guard
│       │   ├── role.middlewares.js   # verifyRole helper
│       │   ├── userStatus.middleware.js # Blocks mutation for blocked users
│       │   └── globalErrorHander.js  # Central error response handler
│       ├── routes/
│       │   └── index.js              # Mounts contact, donation request, user, stats routes
│       └── modules/
│           ├── contact/              # Contact message model, route, controller, service
│           ├── donationRequest/      # Request model, route, controller, service
│           ├── funding/              # Funding model, route, controller, service, webhook
│           ├── stats/                # Dashboard statistics route, controller, service
│           └── user/                 # User model, route, controller, service
├── package.json                      # Backend scripts and dependencies
└── package-lock.json
```

### Important Files

| File | Purpose |
| --- | --- |
| `src/lib/auth/auth.ts` | Better Auth configuration: MongoDB adapter, email/password provider, optional GitHub provider, custom user fields (`role`, `status`, `bloodGroup`, `district`, `upazila`), trusted origins, and cookie settings. |
| `src/lib/auth/auth-client.ts` | Better Auth React client with additional-field type inference. |
| `src/lib/api/client.ts` | Shared fetch wrapper. In the browser, requests go to same-origin `/api/backend`; on the server, `NEXT_PUBLIC_API_URL` (or the local default) is used. |
| `next.config.ts` | Proxies `/api/backend/:path*` to the Express API, allows remote images from `i.ibb.co`, enables `cacheComponents`, `partialPrefetching`, and `reactCompiler`, and configures the Tailwind Turbopack loader. |
| `src/components/dashboard/dashboard-shell.tsx` | Role-aware dashboard layout, navigation items, sign-out, sign-in redirect, and role-mismatch redirect to `/forbidden`. |
| `src/lib/donation-request-permissions.ts` | Frontend helper that mirrors the backend transition rules so the UI only offers permitted status actions. |
| `src/lib/image.ts` | Shared file validation, browser resize/preview helpers, and the client-side helper that calls `/api/upload/image`. |
| `src/app/api/chat/route.ts` | Server route for the Gemini chatbot; handles optional auth, message history validation, model fallback, and friendly errors. |
| `src/app/api/upload/image/route.ts` | Server-side ImgBB upload route; keeps `IMGBB_API_KEY` off the client. |
| `blood_donation_server/src/app.js` | Express middleware order and route mounts. The Stripe webhook is registered before `express.json()` so signature verification receives the raw body. |
| `blood_donation_server/src/app/modules/donationRequest/donationRequest.service.js` | Query filters, ownership checks, atomic status transitions, edit allow-list, and owner/admin delete rules. |
| `blood_donation_server/src/app/modules/funding/funding.service.js` | Validates USD amounts, creates Stripe Checkout Sessions, lists paid funding, verifies sessions for their owner, and confirms payments idempotently. |
| `blood_donation_server/src/app/modules/user/user.service.js` | Admin user listing/search/filtering, role updates, status updates, self-change protection, and blocked-user checks. |

## Installation and Setup

### Prerequisites

- **Node.js 22 or newer** and **npm** (the frontend `cn` dependency declares Node `>= 22`).
- A **MongoDB** database (local MongoDB or a hosted cluster).
- A **Stripe** account with test keys for funding development.
- An **ImgBB** API key for avatar uploads.
- A **Google Gemini API key** for the chatbot.
- Optional: GitHub OAuth credentials if you want to configure GitHub authentication.

Both applications have their own `package.json` and must be installed and run separately.

### 1. Clone the Repositories

```bash
# Frontend
git clone https://github.com/SobojCoder/blood_donation.git
cd blood_donation

# Backend, in a separate folder/repository
git clone https://github.com/SobojCoder/blood_donation_server.git
cd blood_donation_server
```

If the projects already exist locally, skip the clone step and open the two project directories as siblings if possible.

### 2. Install Dependencies

In the frontend project:

```bash
cd blood_donation
npm install
```

In the backend project:

```bash
cd blood_donation_server
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the **frontend** root and a `.env` file in the **backend** root. Use the variable lists in [Environment Variables](#environment-variables) and replace every placeholder with your own local or deployment values.

Important database note:

- The Better Auth frontend configuration hardcodes the MongoDB database name `Blood_Donation` (`src/lib/auth/auth.ts`).
- The Express backend defaults to the same database name (`blood_donation_server/src/app/config/db.js`) and allows overriding it with `MONGODB_DB_NAME`.
- For local development, point `BETTER_AUTH_DB_URL` and `DATABASE_URL` at the **same MongoDB database** so Express can read the `user` records created by Better Auth. Keep the database name as `Blood_Donation` unless you intentionally change both sides.

Never commit `.env` files or real secrets. `.env` is gitignored in both projects.

### 4. Start the Backend

```bash
cd blood_donation_server
npm run dev
# or, without watch mode:
npm start
```

Expected behavior:

- The server connects to MongoDB and logs `MongoDB Connected Successfully`.
- The API listens on `http://localhost:5000` by default (`PORT` can change it).
- Health check: `GET http://localhost:5000/` returns `{ "success": true, "message": "Blood Donation Server is Running" }`.

### 5. Start the Frontend

In a new terminal:

```bash
cd blood_donation
npm run dev
```

Open `http://localhost:3000`.

The browser sends API requests to same-origin `/api/backend`, which Next.js rewrites to the Express API base URL configured through `API_BACKEND_URL` or `NEXT_PUBLIC_API_URL` (default `http://localhost:5000/api/v1`). This keeps Better Auth cookies scoped to the frontend origin.

### 6. Optional: Test Stripe Webhooks Locally

Funding creation works with `STRIPE_SECRET_KEY`, while webhook confirmation uses `STRIPE_WEBHOOK_SECRET`. For local webhook testing with the Stripe CLI:

```bash
stripe listen --forward-to localhost:5000/api/v1/funding/webhook
```

Use the webhook signing secret printed by the Stripe CLI as `STRIPE_WEBHOOK_SECRET` in the backend `.env`. Forward at least these events:

- `checkout.session.completed`
- `checkout.session.async_payment_succeeded`
- `checkout.session.async_payment_failed`
- `checkout.session.expired`

The success page can also reconcile a pending payment by calling the session verification endpoint, so a delayed webhook does not leave the user stuck on a pending screen.

### Available Scripts

**Frontend**

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server (Turbopack) on port 3000. |
| `npm run build` | Create a production build. |
| `npm start` | Serve the production build. |
| `npm run lint` | Run ESLint. |

Type checking can be run with:

```bash
npx next typegen
npx tsc --noEmit
```

**Backend**

| Command | Description |
| --- | --- |
| `npm run dev` | Start the server with Node watch mode (`node --watch src/server.js`). |
| `npm start` | Start the server with `node src/server.js`. |

There is currently no automated test script in either `package.json`.

## Environment Variables

The project does not include committed `.env` files or a committed `.env.example`. Create your own local `.env` files using the placeholders below. **Never commit real secret values.**

### Frontend Environment Variables

Create `blood_donation/.env` (or `.env.local` for Next.js).

| Variable | Required | Description | Placeholder / local example |
| --- | --- | --- | --- |
| `BETTER_AUTH_SECRET` | Yes | Secret used by Better Auth to sign and protect authentication data. Use a long random value. | `<replace-with-a-long-random-secret>` |
| `BETTER_AUTH_URL` | Yes for deployment; defaults locally | Public base URL of the Next.js frontend. Used by Better Auth as `baseURL`, for trusted origins, and to decide secure cookie settings. | `http://localhost:3000` |
| `BETTER_AUTH_DB_URL` | Yes | MongoDB connection string used by Better Auth's Mongo adapter. Note: the database name is hardcoded as `Blood_Donation` in `src/lib/auth/auth.ts`. | `mongodb+srv://<username>:<password>@<cluster>/...` |
| `NEXT_PUBLIC_API_URL` | Recommended / deployment | Express API base URL. Used for server-side API calls and as a fallback for the `/api/backend` rewrite target. Local default in code: `http://localhost:5000/api/v1`. | `http://localhost:5000/api/v1` |
| `API_BACKEND_URL` | Optional | Server-side-only override for the `/api/backend` rewrite target. Takes precedence over `NEXT_PUBLIC_API_URL` when set. | `http://localhost:5000/api/v1` |
| `IMGBB_API_KEY` | Yes for avatar/image uploads | Server-side ImgBB API key used by `POST /api/upload/image`. Without it, uploads return a configuration error. | `<your-imgbb-api-key>` |
| `GEMINI_API_KEY` | Yes for chatbot | Google Gemini API key used by `POST /api/chat`. Without it, chat requests return a configuration error. | `<your-gemini-api-key>` |
| `GEMINI_MODEL` | Optional | Primary Gemini model for the chatbot. If unset, the route uses `gemini-3.5-flash-lite`. | `<gemini-model-name>` |
| `GEMINI_FALLBACK_MODEL` | Optional | Fallback model used when the primary model fails with a retryable upstream error. A default is built into `src/app/api/chat/route.ts`. | `<gemini-fallback-model-name>` |
| `CHATBOT_REQUIRE_AUTH` | Optional | Set to the exact string `true` to require a signed-in Better Auth session for `/api/chat`. Any other value leaves chat public. | `false` |
| `GITHUB_CLIENT_ID` | Optional | GitHub OAuth client ID. Only needed if GitHub sign-in is configured; the current UI exposes email/password forms. | `<github-oauth-client-id>` |
| `GITHUB_CLIENT_SECRET` | Optional | GitHub OAuth client secret for the configured GitHub provider. | `<github-oauth-client-secret>` |
| `BETTER_AUTH_TRUSTED_ORIGINS` | Optional | Comma-separated list of extra trusted origins for Better Auth (for example preview or custom domains). | `https://<your-frontend-origin>` |
| `VERCEL_URL`, `VERCEL_BRANCH_URL`, `VERCEL_PROJECT_PRODUCTION_URL` | Optional | Deployment-platform variables. If present, Better Auth converts them to trusted HTTPS origins automatically; not needed for local development. | `<provided-by-platform>` |

### Backend Environment Variables

Create `blood_donation_server/.env`. The backend entry point loads it with `dotenv/config`.

| Variable | Required | Description | Placeholder / local example |
| --- | --- | --- | --- |
| `PORT` | Optional | HTTP port for the Express server. Defaults to `5000`. | `5000` |
| `DATABASE_URL` | Yes | MongoDB connection string used by Mongoose. Should point to the same MongoDB database as the frontend's `BETTER_AUTH_DB_URL`. | `mongodb+srv://<username>:<password>@<cluster>/...` |
| `MONGODB_DB_NAME` | Optional | Database name passed to Mongoose. Defaults to `Blood_Donation`. Keep it aligned with Better Auth's database. | `Blood_Donation` |
| `CLIENT_URL` | Yes for deployment; defaults locally | Allowed CORS origin and base URL used for Stripe success/cancel redirects. Defaults to `http://localhost:3000`; trailing slash is stripped. | `http://localhost:3000` |
| `BETTER_AUTH_URL` | Yes for deployment; defaults locally | Base URL of the frontend Better Auth server. Express uses it to call `${BETTER_AUTH_URL}/api/auth/get-session` when validating session cookies. Defaults to `http://localhost:3000`. | `http://localhost:3000` |
| `STRIPE_SECRET_KEY` | Yes | Stripe secret API key used to create Checkout Sessions and verify payments. The Stripe config throws if this is missing. Use test keys locally. | `sk_test_<replace-me>` |
| `STRIPE_WEBHOOK_SECRET` | Yes for webhooks | Signing secret used to verify Stripe webhook requests. The webhook returns a configuration error if missing. | `whsec_<replace-me>` |

> **Optional/reserved:** `STRIPE_PUBLISHABLE_KEY` is not referenced by the current backend source. Funding uses a server-created Stripe Checkout redirect URL, so no publishable key is required by the implemented flow.

Keep both servers' URLs consistent:

- `BETTER_AUTH_URL` on the frontend = public URL of the Next.js app.
- `BETTER_AUTH_URL` on the backend = the same frontend URL.
- `CLIENT_URL` on the backend = the frontend origin allowed to call the API.
- In production, use HTTPS URLs and set `STRIPE_WEBHOOK_SECRET` from the Stripe Dashboard webhook endpoint configuration.

## API Documentation

### Base URLs

| Environment | URL |
| --- | --- |
| Live website | `https://blood-donation-zeta-ten.vercel.app` |
| Live Express API | `https://blood-donation-server-lake-alpha.vercel.app/api/v1` |
| Live Express health check | `https://blood-donation-server-lake-alpha.vercel.app/` |
| Express API (local) | `http://localhost:5000/api/v1` |
| Express health check (local) | `http://localhost:5000/` |
| Frontend (local) | `http://localhost:3000` |
| Browser API proxy | `/api/backend` (rewritten by Next.js to the Express API base) |

Standard JSON success responses generally follow this shape:

```json
{
  "success": true,
  "message": "Optional message",
  "data": {}
}
```

Funding checkout creation returns `{ "success": true, "url": "<Stripe Checkout URL>" }`. Errors generally return `{ "success": false, "message": "..." }` with an appropriate HTTP status code such as `400`, `401`, `403`, `404`, `409`, or `500`.

### Authentication Header / Cookie

Protected Express routes do **not** use a bearer token. They read the Better Auth session cookie from the request, call `${BETTER_AUTH_URL}/api/auth/get-session` with that cookie, and attach `req.user = { email, name, role }`. Frontend API calls use `credentials: "include"` and go through the same-origin `/api/backend` rewrite so cookies are sent correctly.

### Express API Endpoints

#### Health

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/` (server root, not under `/api/v1`) | Public | Health check returning `Blood Donation Server is Running`. |

#### Contact Messages

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/v1/contact-messages` | Public | Validate and save a contact message in MongoDB. Body: `name`, `email`, optional `phone`, `subject`, `message`. Subject must be one of `Blood Donation`, `Blood Request`, `Become a Donor`, `Partnership`, `Other`; message must be 5–2000 characters. Returns `201` with the saved message. |

#### Donation Requests

Base path: `/api/v1/donation-requests`

| Method | Endpoint | Auth | Role / Ownership | Purpose |
| --- | --- | --- | --- | --- |
| `GET` | `/` | Public | None | List donation requests, newest first. Supports query parameters described below. |
| `GET` | `/:id` | Public | None | Fetch one donation request by MongoDB ID. |
| `POST` | `/` | Required + active account | Any authenticated active role | Create a donation request. The server derives requester identity from the session and sets initial status to `pending`; client-supplied requester/responder/status fields are ignored. |
| `PATCH` | `/:id/status` | Required + active account | Admin can set any valid status; otherwise transition and ownership rules apply | Change a request's status; see [Donation Request Status Rules](#donation-request-status-rules). |
| `PATCH` | `/:id` | Required + active account | Original requester only | Edit request details. Allowed fields: `recipientName`, `recipientDistrict`, `recipientUpazila`, `hospitalName`, `hospitalAddress`, `bloodGroup`, `donationDate`, `donationTime`, `requestMessage`. |
| `DELETE` | `/:id` | Required + active account | Requester or admin | Permanently delete a donation request. |

**`GET /api/v1/donation-requests` query parameters**

| Parameter | Behavior |
| --- | --- |
| `searchTerm` | Case-insensitive regex search across `requester`, `recipientName`, `hospitalName`, `hospitalAddress`, `recipientDistrict`, and `recipientUpazila`. |
| `bloodGroup` | Exact blood group match (`A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, `O-`). |
| `status` | Exact status match (`pending`, `inprogress`, `done`, `canceled`). |
| `requesterEmail` | Exact normalized (lowercase) requester email match. |
| `responderEmail` | Exact normalized (lowercase) accepted-donor email match. |
| `district` | Exact `recipientDistrict` match. |
| `upazila` | Exact `recipientUpazila` match. |

**Create donation request body example**

```json
{
  "recipientName": "Example Recipient",
  "recipientDistrict": "Dhaka",
  "recipientUpazila": "Dhanmondi",
  "hospitalName": "Example Hospital",
  "hospitalAddress": "123 Example Road",
  "bloodGroup": "O+",
  "donationDate": "2026-01-15",
  "donationTime": "10:30 AM",
  "requestMessage": "Please contact the requester for coordination."
}
```

#### Users (Admin Only)

Base path: `/api/v1/users`

| Method | Endpoint | Auth | Role | Purpose |
| --- | --- | --- | --- | --- |
| `GET` | `/` | Required | Admin | List all users. Query parameters: `searchTerm` (name or email), `role` (`donor`, `volunteer`, `admin`), and `status` (`active`, `blocked`). |
| `PATCH` | `/:id/role` | Required | Admin | Change a user's role. Body: `{ "role": "donor" | "volunteer" | "admin" }`. Admins cannot change their own role. |
| `PATCH` | `/:id/status` | Required | Admin | Block or unblock a user. Body: `{ "status": "active" | "blocked" }`. Admins cannot change their own status. |

#### Statistics

| Method | Endpoint | Auth | Role | Purpose |
| --- | --- | --- | --- | --- |
| `GET` | `/api/v1/stats` | Required | Admin or volunteer | Return dashboard statistics: `totalUsers`, `totalDonors`, `recentUsers`, `totalFunding`, `fundingCurrency`, and `totalDonationRequests`. The controller rejects other roles with `403`. |

#### Funding

Base path: `/api/v1/funding`

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/` | Public | List successful (`paid`) funding records. Public fields: `donorName`, `amount`, `currency`, `paidAt`, `createdAt`. |
| `POST` | `/create-checkout-session` | Required | Start a Stripe Checkout Session. Body: `{ "amount": 25 }` where `amount` is a whole number in USD from `1` to `1,000,000`. Returns `{ "success": true, "url": "<Stripe Checkout URL>" }`. Creates a pending record first. |
| `GET` | `/my-fundings` | Required | Return the signed-in user's own paid funding records, including payment status, transaction ID, Stripe session ID, paid date, and creation date. |
| `GET` | `/session/:sessionId` | Required + owner | Verify/reconcile the signed-in user's own checkout session. If the record is pending, the server checks Stripe status (reconciling delayed webhooks) and returns `status`, `donorName`, `amount`, `currency`, and `paidAt`. |
| `POST` | `/webhook` | Stripe signature | Raw-body Stripe webhook endpoint. Handles `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, and `checkout.session.expired`. Requires `STRIPE_WEBHOOK_SECRET` and a valid `stripe-signature` header. The route is registered before `express.json()` so signature verification receives the raw body. |

**Checkout request example**

```json
{
  "amount": 25
}
```

**Funding integration notes**

- Stripe Checkout is created in `payment` mode with USD currency and quantity `1`; the server stores a `pending` funding record and updates its Stripe session ID after Stripe creates the session.
- Payment confirmation only occurs when Stripe reports the session as paid, and the update is idempotent (`paymentStatus` is only moved to `paid` once).
- The public funding list does not expose donor email addresses.
- Success page polling verifies the session for the signed-in user; it does not trust a client-side redirect alone.

### Donation Request Status Rules

Valid statuses: `pending`, `inprogress`, `done`, `canceled`.

| Current status | Next status | Who can perform it | Effect |
| --- | --- | --- | --- |
| `pending` | `inprogress` | Any authenticated active user except the requester (non-admin rules) | Sets `responderEmail` and `responderName` atomically; only one donor can accept a pending request. If it was already taken, the API returns `409`. |
| `pending` | `canceled` | Original requester | Permanently cancels the request. |
| `inprogress` | `done` | Requester or accepted donor | Marks the request as completed. |
| `inprogress` | `pending` | Accepted donor only | Cancels the donor's commitment and clears `responderEmail` and `responderName`. |
| `inprogress` | `canceled` | Original requester only | Cancels the request while in progress. |
| `done` | Any other status | No one under normal rules | Terminal state; normal transitions allow none. |
| `canceled` | Any other status | No one under normal rules | Terminal state; normal transitions allow none. |

**Admin override:** the status service returns early for an admin actor, allowing an admin to set any valid status directly. The frontend permission helper exposes the same admin override in the UI. Editing details and deleting requests still follow their own owner/admin rules.

### Next.js Route Handlers (Frontend Server)

These are implemented as Next.js App Router route handlers, not Express routes.

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `GET`, `POST` | `/api/auth/[...all]` | Better Auth managed | Better Auth endpoint handler mounted by Next.js (`toNextJsHandler`). Handles sign-up, sign-in, session, sign-out, and related auth routes. |
| `POST` | `/api/upload/image` | No explicit auth check in route | Accepts `multipart/form-data` with an `image` field, validates JPG/PNG/WEBP/GIF and max 5 MB, then uploads the file server-side to ImgBB using `IMGBB_API_KEY`. Returns `{ success, message, data: { url, displayUrl } }`. |
| `POST` | `/api/chat` | Optional: required only when `CHATBOT_REQUIRE_AUTH=true` | Accepts `{ "messages": [{ "role": "user" | "assistant", "content": "..." }] }`; returns `{ "reply": "..." }` or `{ "error": "..." }`. Sends the last 12 messages to Gemini using the Interactions API and the website context. |
| Any proxied method | `/api/backend/:path*` | Rewrite to Express API | Next.js rewrite proxy that forwards browser API requests to the Express backend base URL. Not a separate route file; configured in `next.config.ts`. |

### Error Handling and Validation Notes

- Express uses a global error handler that returns validation errors with field details and other errors with their HTTP status code and message.
- Donation request creation ignores client-supplied ownership/responder/status fields and derives them on the server.
- Donation request status updates use conditional atomic updates to prevent race conditions when two donors try to accept the same pending request.
- Donation request deletion and detail editing are protected by service-level ownership checks; route-level middleware also requires an authenticated, active account.
- Funding amounts must be safe whole numbers between `1` and `1,000,000` USD; invalid amounts return `400`.
- Contact messages are validated on both the client form and backend service before persistence.
- The image upload route validates file type and size but does not itself verify a Better Auth session; treat `POST /api/upload/image` as a public upload endpoint until additional protection is added.

## Authentication and Authorization

### Authentication System

- **Better Auth + MongoDB adapter** handles user accounts and sessions.
  - Server config: `src/lib/auth/auth.ts`
  - Client helper: `src/lib/auth/auth-client.ts`
  - Endpoint mount: `src/app/api/auth/[...all]/route.ts`
- Supported providers in config:
  - Email and password (`emailAndPassword.enabled = true`), used by the current registration and sign-in pages.
  - GitHub OAuth provider (`socialProviders.github`), configured via `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`; no GitHub button is currently rendered in the UI.
- Custom user fields stored through Better Auth:
  - `role`: defaults to `donor`; not client-writable (`input: false`).
  - `status`: defaults to `active`; not client-writable (`input: false`).
  - `bloodGroup`, `district`, `upazila`: optional profile fields editable by the signed-in user.
- Sessions use HTTP-only cookies. When `BETTER_AUTH_URL` starts with `https://`, cookies use `secure: true` and `sameSite: "none"`; local HTTP uses `sameSite: "lax"`.
- Browser API requests use `credentials: "include"` and the same-origin `/api/backend` rewrite. Server-side frontend API calls use the direct API URL (`NEXT_PUBLIC_API_URL` or local default).

### Express Authorization

- `requireAuth` (`auth.middleware.js`) reads the request `cookie` header and calls `${BETTER_AUTH_URL}/api/auth/get-session`. If the session is valid and contains a user email, it sets:
  - `req.user.email` (trimmed and lowercased)
  - `req.user.name`
  - `req.user.role`
- `requireAdmin` (`role.middleware.js`) allows only `req.user.role === "admin"`, otherwise returns `403`.
- `requireActiveUser` (`userStatus.middleware.js`) checks the MongoDB `user` collection by email and rejects users whose `status` is `blocked` with `403`. It is applied to donation-request create, edit, status-update, and delete routes.
- Route-level auth is combined with service-level authorization:
  - Stats endpoint: authenticated, then controller checks role is `admin` or `volunteer`.
  - Donation requests: service enforces status transitions, requester-only editing, and requester-or-admin deletion.
  - Funding session verification: scoped to the signed-in donor's email and session ID.
  - User management: admin-only routes; service also blocks self role/status changes.

### Dashboard Authorization in the Frontend

- `dashboard-shell.tsx` uses `authClient.useSession()` to:
  - Redirect signed-out users to `/sign-in?callbackUrl=...`.
  - Redirect a signed-in user visiting another role's dashboard path to `/forbidden`.
  - Render role-specific navigation and overview content.
- Role-aware dashboard routes are URL segments (`/dashboard/donor/...`, `/dashboard/volunteer/...`, `/dashboard/admin/...`). The frontend hides and disables controls based on role/ownership, while the Express API remains the authoritative enforcement layer.
- `/dashboard` renders the overview for the signed-in user's role; `/create-donation-request` redirects signed-in users to their role's request creation form and signed-out users to sign-in.

### Authorization Rules Summary

| Area | Rule |
| --- | --- |
| Profile | Signed-in users can update their own name, avatar, blood group, district, and upazila. Email is read-only. Role and status are not client-writable. |
| Dashboard | Client-side session check and role-segment redirect. |
| Donation request list/detail | Public reads are allowed. |
| Donation request create/edit/status/delete | Requires auth + active account; additional ownership/role rules apply in the service. |
| User management | Admin only. Admin cannot change own role or own status. |
| Statistics | Authenticated admin or volunteer only. |
| Funding creation/history/verification | Authenticated user; history and verification scoped to the signed-in user. Public funding list exposes paid records without email. |
| Stripe webhook | Verified with Stripe signature and `STRIPE_WEBHOOK_SECRET`; not a cookie-authenticated route. |
| Chatbot | Public by default; requires a Better Auth session only when `CHATBOT_REQUIRE_AUTH=true`. |
| Contact form | Public submission; persisted to MongoDB. |

## Screenshots

Screenshots are not included in the repository yet. Add them under a documentation assets folder (for example, `docs/screenshots/`) and replace the placeholders below with actual image files.

| Screen | Suggested file | Placeholder |
| --- | --- | --- |
| Home page / hero | `docs/screenshots/home.png` | `![Home page](docs/screenshots/home.png)` |
| Pending donation requests and details modal | `docs/screenshots/donation-requests.png` | `![Donation requests](docs/screenshots/donation-requests.png)` |
| Sign-in / registration | `docs/screenshots/auth.png` | `![Authentication](docs/screenshots/auth.png)` |
| Donor dashboard / My Donations | `docs/screenshots/donor-dashboard.png` | `![Donor dashboard](docs/screenshots/donor-dashboard.png)` |
| Donor profile editing | `docs/screenshots/profile.png` | `![Profile](docs/screenshots/profile.png)` |
| Volunteer All Requests table | `docs/screenshots/volunteer-requests.png` | `![Volunteer requests](docs/screenshots/volunteer-requests.png)` |
| Admin user management | `docs/screenshots/admin-users.png` | `![Admin user management](docs/screenshots/admin-users.png)` |
| Funding page / Stripe checkout | `docs/screenshots/funding.png` | `![Funding](docs/screenshots/funding.png)` |

## Live Demo and Repository

| Resource | Link |
| --- | --- |
| Live website | [blood-donation-zeta-ten.vercel.app](https://blood-donation-zeta-ten.vercel.app) |
| Live backend API | [blood-donation-server-lake-alpha.vercel.app](https://blood-donation-server-lake-alpha.vercel.app) |
| Backend API base URL | `https://blood-donation-server-lake-alpha.vercel.app/api/v1` |
| Frontend repository (GitHub) | [SobojCoder/blood_donation](https://github.com/SobojCoder/blood_donation) |
| Backend repository (GitHub) | [SobojCoder/blood_donation_server](https://github.com/SobojCoder/blood_donation_server) |
| Frontend README | [blood_donation/README.md](https://github.com/SobojCoder/blood_donation/blob/main/README.md) |
| Backend README | [blood_donation_server/README.md](https://github.com/SobojCoder/blood_donation_server/blob/main/README.md) |

## Future Improvements

The following items are reasonable next steps and are **not** currently implemented:

- Expose district and upazila filter controls in the admin/volunteer request tables (the API already accepts `district` and `upazila` query parameters).
- Add search and filter controls to the public `/donation-requests` page and the donor personal request list; those pages currently do not have search/filter UI.
- Add an admin inbox or management screen for contact messages; messages are currently persisted only.
- Add password reset, email verification, and forgotten-password pages.
- Add sign-in/registration buttons for GitHub OAuth once GitHub credentials and production callback URLs are configured.
- Add automated unit/integration tests and CI; neither project currently includes a test runner or CI pipeline.
- Add rate limiting, abuse protection, and authentication checks for public/upload endpoints, including `POST /api/upload/image`.
- Add server-side pagination and richer validated query handling for donation request and user lists if data volumes grow.
- Improve notification flows, such as notifying requesters when a donor responds or when an accepted donor cancels a commitment.
- Harden search-query handling and add additional monitoring/audit logs for production deployments.

## Author

**Author:** Soboj Paul

- GitHub: [SobojCoder](https://github.com/SobojCoder)
- Email: [sobojpaul.me@gmail.com](mailto:sobojpaul.me@gmail.com)
