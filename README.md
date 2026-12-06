# Sealdoc — Secure Document Vault

Sealdoc is a React-based document vault interface designed to help users organize and manage important files. The project currently contains a responsive frontend prototype with a public landing page, authentication screens, subscription-plan selection, and a dashboard for document and account-security management.

> **Project status:** Frontend prototype. The ZIP does not contain a backend implementation, database, file-storage service, encryption implementation, or payment-gateway integration. Security and encryption statements in the interface should be treated as product design goals until they are implemented and independently tested.

## Features

### Public website
- Landing page introducing the Sealdoc document-vault concept.
- Feature overview and a four-step “how it works” section.
- Security explanation section.
- FAQ accordion.
- Subscription-plan presentation with monthly/yearly billing selection.

### Authentication UI
- Login form with client-side validation and password visibility toggle.
- Registration form with name, email, password, confirmation, and terms acceptance.
- Password-strength indicator.
- Plan selection passed from the pricing section through URL query parameters.

The forms are prepared to call these backend endpoints:
- `POST /api/auth/login`
- `POST /api/auth/register`

These endpoints are not implemented in this repository.

### Dashboard UI
- Overview dashboard with file, storage, weekly-upload, and security summary cards.
- All Documents page with document-type/category/folder filters and grid/table presentation controls.
- Folder organization interface with folder creation and renaming UI.
- Favourites page.
- Recent activity page.
- Trash page with restore and permanent-delete confirmation UI.
- Security Centre with checklist, active-session interface, and recent security events.

The current dashboard screens use frontend-side sample/state data. Persistent document operations, real session management, and server-side authorization still need backend integration.

## Technology Stack

- **React 19** — UI library
- **Vite 8** — development server and build tool
- **React Router 7** — client-side routing
- **Tailwind CSS 4** — utility-first styling
- **DaisyUI 5** — UI component styling
- **Framer Motion 15** — animations
- **ESLint 10** — code linting

## Project Structure

```text
Vault-Secure/
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── assets/
│   │   ├── Components/
│   │   │   ├── Backend/
│   │   │   ├── Footer.jsx
│   │   │   └── Navbar.jsx
│   │   ├── Home Page/
│   │   │   ├── FAQ.jsx
│   │   │   ├── Feathers.jsx
│   │   │   ├── Hero.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── HowItWorks.jsx
│   │   │   └── Security.jsx
│   │   └── Pages/
│   │       ├── Authentication/
│   │       │   ├── Login.jsx
│   │       │   └── Registration.jsx
│   │       └── Backend-Page/
│   │           ├── AllDocuments.jsx
│   │           ├── Dashboard.jsx
│   │           ├── Favourites.jsx
│   │           ├── Folders.jsx
│   │           ├── Recent.jsx
│   │           ├── SecurityCenter.jsx
│   │           └── Trash.jsx
│   ├── Route/
│   │   ├── DashRoot.jsx
│   │   ├── Root.jsx
│   │   └── router.jsx
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── eslint.config.js
├── index.html
├── package.json
└── vite.config.js
```

## Getting Started

### Prerequisites

- Node.js (use a current LTS release)
- npm

### Installation

1. Clone the repository or download the project.
2. Open a terminal in the project directory.
3. Install dependencies:

```bash
npm install
```

### Run the development server

```bash
npm run dev
```

Vite will print the local development URL in the terminal (usually `http://localhost:5173`).

### Create a production build

```bash
npm run build
```

### Preview the production build

```bash
npm run preview
```

### Run ESLint

```bash
npm run lint
```

## Application Routes

| Route | Page |
|---|---|
| `/` | Public home page |
| `/login` | Login |
| `/register` | Registration |
| `/dashboard` | Dashboard overview |
| `/dashboard/alldocuments` | All documents |
| `/dashboard/folders` | Folders |
| `/dashboard/favourites` | Favourites |
| `/dashboard/recent` | Recent activity |
| `/dashboard/trash` | Trash |
| `/dashboard/security` | Security centre |

## Subscription Plans Shown in the UI

The registration and pricing interfaces currently define three plans:

| Plan | Displayed storage | Displayed price |
|---|---:|---:|
| Normal | 5 GB | Free |
| Silver | 100 GB | $4/month or $40/year |
| Premium | 1 TB | $9/month or $90/year |

The yearly figures are calculated using ten monthly payments. These are frontend display values only; no billing provider or subscription enforcement is included in the project.

## Backend Integration

The frontend expects the authentication API to be available at the same origin under `/api`. Before connecting a backend, define and document the API contract, response format, error handling, and authentication/session strategy.

At minimum, the backend will need to implement and secure:
- Account registration and login.
- Session or token lifecycle, logout, and authorization checks.
- Document upload, download, listing, and deletion.
- Folder and favourite management.
- Trash restore and permanent deletion.
- Recent activity records.
- Active-session listing and revocation.
- Subscription status and payment-provider webhooks.

For a real secure vault, do not rely on frontend checks or UI copy as security controls. Implement encryption, key handling, access control, upload validation, rate limiting, backups, and recovery procedures on the appropriate trusted components. Do not claim end-to-end encryption until the complete key-management and encryption flow has been implemented and reviewed.

## Development Notes

- The router is configured in `src/Route/router.jsx`.
- Public-page components are in `src/assets/Home Page/`.
- Authentication screens are in `src/assets/Pages/Authentication/`.
- Dashboard screens are in `src/assets/Pages/Backend-Page/`.
- The current `src/App.jsx` still contains the default Vite starter component; the configured application routes are mounted from `src/main.jsx`.

## License

No license file was present in the supplied project archive. Add a `LICENSE` file before distributing or reusing the project publicly.
