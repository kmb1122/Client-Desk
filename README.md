<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/darklogo.png">
  <img src="public/lightlogo.png" alt="ClientDesk" width="360">
</picture>

**Every client request, from first ask to finished work.**

ClientDesk gives freelance developers and their clients one shared place to request work,<br>
agree on a price and date, and follow it through to completion.

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-0F172A?style=flat-square&logo=tailwindcss&logoColor=38BDF8)
![Firebase](https://img.shields.io/badge/Firebase-DD2C00?style=flat-square&logo=firebase&logoColor=white)

### [View Live Demo →](https://client-desk-eight.vercel.app/)

No account needed: choose **Sign In**, then **Guest Developer** or **Guest Client**.

</div>

## Screenshots

| Desktop | Mobile |
| :---: | :---: |
| <img src="docs/screenshots/landing-desktop.png" alt="ClientDesk landing page on desktop, with an example request in progress" width="620"> | <img src="docs/screenshots/landing-mobile.png" alt="ClientDesk landing page on a phone" width="190"> |

**Developer dashboard:** current and past requests, each with a status filter

<img src="docs/screenshots/developer-dashboard.png" alt="Developer dashboard listing two open requests and an empty past requests section" width="820">

**Request details:** progress, description, next step, and comments on one page

<img src="docs/screenshots/request-details.png" alt="Request page with a progress tracker and buttons to send a proposal or decline" width="620">

## How It Works

```mermaid
flowchart LR
    A[Open] -->|Developer sends proposal| B[Awaiting Approval]
    A -->|Developer declines| F[Declined]
    B -->|Client approves| C[Approved]
    B -->|Client asks for changes| G[Change Requested]
    G -->|Developer revises proposal| B
    G -->|Developer declines| F
    C -->|Developer starts work| D[In Progress]
    D -->|Developer finishes| E[Completed]
```

## Key Features

- **Separate developer and client accounts**, each with its own dashboard and permissions
- **Guest sign-in** for trying either side of the app without an account
- **Client invitations** using single-use registration links that expire after 7 days
- **Proposals** with a scope, price, and completion date that the client can approve or send back with changes
- **Progress tracking** from request to completion, visible to both sides
- **Comments with image attachments** on every request
- **Card payments** through Stripe Checkout once work is completed (sandbox only, so no real money moves)
- **Light and dark themes** that follow the system setting

## Tech Stack

| Area | Tools |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| Authentication | Firebase Authentication |
| Database | Cloud Firestore |
| Images | Cloudinary |
| Payments | Stripe Checkout (sandbox) |
| Validation | Zod |
| Hosting | Vercel |

## What We Built

ClientDesk was a team project. Together, we built:

- The sign-in, registration, and password reset flows, using server-verified session cookies
- The client invitation flow, including resending an invitation
- The full request workflow, from submission through proposal, approval, and completion
- Comments with validated image uploads
- A set of reusable components (buttons, fields, cards, badges) that every page is built from
- Responsive layouts, including a collapsible mobile menu
- Loading, empty, and error states

### My Contributions

- **Client account creation:** the full feature, including the invitation form, single-use registration links, password setup, and resending invitations
- **Client data:** the `Client` type and the functions that load a developer's clients, including a check that a client belongs to the developer asking
- **Client requests for developers:** the functions that load the dashboard's requests, a single client's requests, and the details of one request
- **Request comments:** the functions that save and load comments, plus image uploads to Cloudinary with file checks and cleanup if saving fails
- **Status filter:** filtering current and past requests by status on the developer dashboard

**Built with help from Claude (AI):**

- The request status workflow: proposals, approvals, change requests, declines, and completion
- A refined UI across the app
- A Lighthouse Performance score raised from 77 to 100 on the developer dashboard (desktop), with automatic link prefetching turned off

## Technical Decisions

**Invitation links are treated like passwords.** Each link contains a random token, but the database stores only a hash of it, so a leaked database record can't be turned back into a working link. Links expire after 7 days, and resending an invitation replaces the old one. When a client registers, a Firestore transaction checks the token and removes it in one step, so a link can't be used twice, even if two people submit it at the same moment. The code is in [`create-client-invitations.ts`](src/lib/actions/create-client-invitations.ts).

**The browser never talks to the database.** Pages load data in server components, and changes go through server actions that check the user's session and access. Firebase in the browser is used only for authentication.

## Accessibility

- Semantic HTML, with labels on form fields
- Visible focus outlines on keyboard-focusable controls
- A mobile menu that closes with <kbd>Esc</kbd> and returns focus to its button
- Errors and confirmations announced to screen readers
- The current page and progress step marked with `aria-current`
- Reduced-motion preferences respected in animations

## Getting Started

You'll need Node.js 22, a [Firebase](https://console.firebase.google.com/) project, and a [Cloudinary](https://cloudinary.com/) account for comment images.

**1. Clone and install**

```bash
git clone https://github.com/kmb1122/Client-Desk.git
cd Client-Desk
npm install
```

**2. Set up Firebase**

In the Firebase console, turn on **Email/Password** sign-in and create a **Cloud Firestore** database. Then register a web app and generate a service account key.

**3. Add your environment variables**

Create a `.env` file in the project root. It's ignored by Git, so keep it that way.

```bash
# Firebase web app config
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Firebase service account (server only)
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=

# Cloudinary (keep the API secret private)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Stripe sandbox (server only)
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
```

**4. Set up Stripe payments (optional)**

Copy the secret key from a [Stripe](https://dashboard.stripe.com/) sandbox into `STRIPE_SECRET_KEY`. Live keys are refused.

Payments are confirmed when the client returns from Stripe. To also confirm them if the client closes the page early, add a webhook for `checkout.session.completed` that points to `/api/stripe/webhook` on your deployed site, and copy its signing secret into `STRIPE_WEBHOOK_SECRET`.

Pay with the test card `4242 4242 4242 4242`, any future date, and any security code.

**5. Create the guest accounts (optional)**

This adds the guest developer, the guest client, and some sample requests to your Firebase project. Run it again at any time to reset the sample requests.

```bash
npm run seed:guests
```

**6. Start the app**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and register as a developer. To try the client side, create a client account and open its registration link in a private window.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm run build` | Creates a production build |
| `npm run lint` | Runs ESLint |
| `npm run typecheck` | Checks types |
| `npm run seed:guests` | Creates the guest accounts and sample requests |

## Known Limitations

- Invitations aren't emailed automatically. The developer copies the message into their own email.
- New comments and status changes from the other person appear after a page refresh.
- Comments can't be edited or deleted.
- Guests share the same two accounts, so they see each other's changes. Guests can't add pictures to comments, and guest developers can't invite clients.
- Prices are in US dollars only.
- Payments run in the Stripe sandbox and all go to one Stripe account. Refunds aren't handled in the app.
- There are no automated tests yet.

## Future Improvements

- Send invitations by email from the app
- Live comments and notifications
- Automated tests using the Firebase Emulator
- Payments to each developer's own account with Stripe Connect
