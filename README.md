# LifeDrop: Blood Donation Platform

**Every drop counts. Every donor matters.**

A full-stack platform that connects blood donors with people who need blood. Users can create and respond to donation requests, while volunteers and admins manage them through role-based dashboards.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-149ECA?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?logo=mongodb)
![Stripe](https://img.shields.io/badge/Payments-Stripe-635BFF?logo=stripe)

## Links

- **Live site:** https://blood-donation-zeta-ten.vercel.app
- **Live API:** https://blood-donation-server-lake-alpha.vercel.app
- **Frontend repo:** https://github.com/SobojCoder/blood_donation
- **Backend repo:** https://github.com/SobojCoder/blood_donation_server

## Quick access

- Admin Email: admin@gmail.com
- Admin Pass: ZAQ!xsw2

## Features

- Email/password authentication and editable donor profiles (blood group, district, upazila, avatar)
- Create, edit, delete and respond to blood donation requests
- Request lifecycle (`pending`, `inprogress`, `done`, `canceled`) with server-side checks, so two donors cannot accept the same request
- Role-based dashboards for donors, volunteers and admins
- Search, filters and pagination for request and user management
- Stripe Checkout funding in USD, with webhook verification
- Contact form and a Gemini-powered chatbot (English, Bangla, Banglish)

## User Roles

New users are registered as active donors. Only an admin can change roles or block accounts.

| Role | Permissions |
| --- | --- |
| Donor | Manage own profile and requests, respond to others’ requests, give funding |
| Volunteer | Donor permissions, plus view all requests and platform statistics |
| Admin | Volunteer permissions, plus manage users, delete any request and set any status |

Blocked users cannot create, edit, update or delete requests. Only the original requester can edit a request’s details.

## Tech Stack

- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS, shadcn, Better Auth
- **Backend:** Node.js, Express, MongoDB, Mongoose
- **Services:** Stripe, ImgBB, Google Gemini

## Getting Started

### Prerequisites

- Node.js 22 or newer
- MongoDB (local or hosted)
- Stripe test keys, an ImgBB API key and a Google Gemini API key

### Installation

```bash
git clone https://github.com/SobojCoder/blood_donation.git
git clone https://github.com/SobojCoder/blood_donation_server.git

cd blood_donation && npm install
cd ../blood_donation_server && npm install
```

### Environment Variables

Never commit `.env` files.

**Frontend (`blood_donation/.env`)**

```env
BETTER_AUTH_SECRET=<long-random-secret>
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_DB_URL=<mongodb-connection-string>
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
IMGBB_API_KEY=<imgbb-key>
GEMINI_API_KEY=<gemini-key>

# Optional
API_BACKEND_URL=
GEMINI_MODEL=
GEMINI_FALLBACK_MODEL=
CHATBOT_REQUIRE_AUTH=false
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
BETTER_AUTH_TRUSTED_ORIGINS=
```

**Backend (`blood_donation_server/.env`)**

```env
PORT=5000
DATABASE_URL=<mongodb-connection-string>
MONGODB_DB_NAME=Blood_Donation
CLIENT_URL=http://localhost:3000
BETTER_AUTH_URL=http://localhost:3000
STRIPE_SECRET_KEY=<sk_test_...>
STRIPE_WEBHOOK_SECRET=<whsec_...>
```

`BETTER_AUTH_DB_URL` and `DATABASE_URL` must point to the same database. The frontend uses the database name `Blood_Donation`.

### Run Locally

```bash
# Terminal 1: backend (http://localhost:5000)
cd blood_donation_server && npm run dev

# Terminal 2: frontend (http://localhost:3000)
cd blood_donation && npm run dev
```

To test Stripe webhooks locally:

```bash
stripe listen --forward-to localhost:5000/api/v1/funding/webhook
```

## API Overview

Base URL: `/api/v1`. Protected routes use the Better Auth session cookie.

| Method | Endpoint | Access |
| --- | --- | --- |
| `POST` | `/contact-messages` | Public |
| `GET` | `/donation-requests`, `/donation-requests/:id` | Public |
| `POST` | `/donation-requests` | Active user |
| `PATCH` | `/donation-requests/:id` | Requester |
| `PATCH` | `/donation-requests/:id/status` | Based on status rules |
| `DELETE` | `/donation-requests/:id` | Requester or admin |
| `GET` | `/users` | Admin |
| `PATCH` | `/users/:id/role`, `/users/:id/status` | Admin |
| `GET` | `/stats` | Admin or volunteer |
| `GET` | `/funding` | Public |
| `POST` | `/funding/create-checkout-session` | Signed-in user |
| `GET` | `/funding/my-fundings`, `/funding/session/:sessionId` | Signed-in user (own records) |
| `POST` | `/funding/webhook` | Stripe signature |

### Status Rules

| From | To | Allowed for |
| --- | --- | --- |
| `pending` | `inprogress` | Any active user except the requester |
| `pending` | `canceled` | Requester |
| `inprogress` | `done` | Requester or accepted donor |
| `inprogress` | `pending` | Accepted donor |
| `inprogress` | `canceled` | Requester |

`done` and `canceled` are final. Admins can override these rules.

## Known Limitations

- The image upload route (`/api/upload/image`) has no authentication check
- No password reset or email verification
- No admin screen for contact messages
- No automated tests or CI
- No search or filters on the public requests page

## Author

**Soboj Paul** · [GitHub](https://github.com/SobojCoder) · [sobojpaul.me@gmail.com](mailto:sobojpaul.me@gmail.com)
