# FinBridge Customer Portal (frontend)

React customer portal for the FinBridge onboarding prototype. Customers create an account, fill in their details, upload Aadhaar and PAN images, and track their application until an employee decides.

All data is synthetic. FinBridge Financial Services is fictional.

## Run it

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open the URL Vite prints, usually `http://localhost:5173`.

## Environment

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Backend base URL, e.g. `http://localhost:5000/api` |
| `VITE_USE_MOCK` | `true` runs without a backend using in-browser sample data; `false` calls the real API |

Restart `npm run dev` after changing `.env`.

### Mock mode

With `VITE_USE_MOCK=true`, any email and password signs in.

| Sign in with | Result |
|---|---|
| Password `wrong` | Sign-in error |
| Email starting with `demo` | Sample applications, including one that asks for a new PAN image |
| Email starting with `employee` | Employee account, sent to `/employee` |
| Any other email | Empty customer account |

New applications move from Submitted to Checking documents to Under review automatically, so the tracking page can be demonstrated without the backend.

## What the customer can do

| Page | Route |
|---|---|
| Sign in, create account | `/login`, `/register` |
| Applications list with status summary | `/dashboard` |
| Three-step application: details, documents, review | `/applications/new` |
| Status tracker, history, documents, re-upload on request | `/applications/:id` |

Customer pages need a signed-in `CUSTOMER`. `/employee` needs an `EMPLOYEE` and is where the employee dashboard plugs in.

## Folder structure

```
src/
├── components/        Shared UI, layout, tracker, upload and dialog components
│   ├── application/   Steps of the new application form
│   └── ui/            Button, Field, Alert, Spinner, ConfirmDialog
├── constants/         Status labels, document labels, Indian states
├── context/           Signed-in user
├── hooks/             Page title
├── pages/             One file per route
├── services/          API client, auth and application calls, mock store
└── utils/             Validation and formatting
```

## API contract expected from the backend

All routes are under `VITE_API_URL`. Authenticated requests send `Authorization: Bearer <token>`. Errors return `{ "message": "..." }`, which the portal shows to the user. A `401` signs the user out.

| Method | Route | Body | Returns |
|---|---|---|---|
| POST | `/auth/register` | `{ fullName, email, phone, password }` | `{ message }` |
| POST | `/auth/login` | `{ email, password }` | `{ token, user: { id, name, email, role } }` |
| GET | `/applications/my` | | `[Application]` |
| POST | `/applications` | `{ fullName, dateOfBirth, occupation, addressLine, city, state, pincode }` | `Application` |
| POST | `/applications/:id/documents` | multipart, fields `aadhaar` and `pan` | `Application` |
| GET | `/applications/:id` | | `Application` |

`role` is `CUSTOMER` or `EMPLOYEE`. `id` or MongoDB `_id` are both accepted.

```json
{
  "id": "APP-2041",
  "status": "ACTION_REQUIRED",
  "createdAt": "2026-11-29T10:00:00Z",
  "updatedAt": "2026-11-30T08:30:00Z",
  "details": { "fullName": "...", "dateOfBirth": "1998-05-12", "occupation": "Salaried", "addressLine": "...", "city": "Pune", "state": "Maharashtra", "pincode": "411001" },
  "documents": [{ "type": "PAN", "fileName": "pan.jpg", "uploadedAt": "...", "status": "NEEDS_REUPLOAD" }],
  "statusHistory": [{ "status": "SUBMITTED", "at": "...", "note": "Application received." }],
  "correctionRequest": { "message": "Upload a clearer PAN image.", "documentTypes": ["PAN"], "requestedAt": "..." }
}
```

- `status` is one of `SUBMITTED`, `PROCESSING`, `UNDER_REVIEW`, `ACTION_REQUIRED`, `APPROVED`, `REJECTED`.
- Document `status` is one of `UPLOADED`, `CHECKED`, `NEEDS_REUPLOAD`.
- `statusHistory[].note` is shown to the customer, so it must contain customer-facing text only, never internal notes or AI output.
- When documents are uploaded for an `ACTION_REQUIRED` application, the backend should clear `correctionRequest` and move the status to `PROCESSING`.
- The backend must enable CORS for `http://localhost:5173`.

## Client-side checks

Client checks give quick feedback only. The backend must repeat every check.

- Registration: email format, 10-digit Indian mobile number, password of 8 or more characters.
- Details: age 18 or over, 6-digit PIN code, required fields.
- Documents: JPG, PNG or PDF, not empty, 5 MB or less.
