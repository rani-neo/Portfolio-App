# PortfolioApp

Build a professional portfolio with Next.js, Express and PostgreSQL. Use the dashboard to manage profile details, projects, skills, experience, clients, certifications and project KPIs. Publish at `/portfolio/<slug>`. Contact submissions appear in the Settings inbox.

## Local development

Use Node.js 20.19 or later and a running PostgreSQL instance. Create an empty development database for a fresh checkout.

In `portfolio-backend/.env`, set:

```dotenv
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/portfolio_app
JWT_SECRET=replace-with-a-random-secret
FRONTEND_URL=http://localhost:3000
PORT=4000
```

Run in `portfolio-backend`:

```sh
npm ci
npm run prisma:generate
npx prisma migrate deploy
npm run dev
```

In `portfolio-frontend/.env.local`, set:

```dotenv
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=replace-with-another-random-secret
API_URL=http://localhost:4000
```

Run in `portfolio-frontend`:

```sh
npm ci
npm run dev
```

Open http://localhost:3000 and create an account. Email and password work with the settings above. For Google sign-in, set the same `GOOGLE_CLIENT_ID` in both services, set `GOOGLE_CLIENT_SECRET` on the frontend, and register `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI.

Add at least one skill and project, choose a public link name in Publish, and open your published portfolio. Settings controls which sections visitors see. Private clients are hidden and clients marked **Hide client name** appear as **Anonymous client**.

If you entered records in the earlier browser-only prototype, its local data stays in that browser. Re-enter records you want to associate with your account.

## Portfolio records API

The authenticated collections are `/api/projects`, `/api/skills`, `/api/companies`, `/api/clients`, `/api/certifications`, `/api/kpis`, `/api/project-artifacts`, and `/api/social-links`. Express uses a bearer token. The dashboard uses the corresponding same-origin routes under `/api/bff/`.

| Method | Path | Behavior |
| --- | --- | --- |
| GET | Collection | List records for the signed-in account |
| POST | Collection | Create a record and return it (201) |
| GET | Collection + `/:id` | Fetch one record |
| PUT | Collection + `/:id` | Replace editable fields. Send the required fields. Omitted optional fields return to their defaults |
| PATCH | Collection + `/:id` | Update only the fields included in the JSON body |
| DELETE | Collection + `/:id` | Remove a record (204) |

Requests require authentication. Missing records and records belonging to another account return 404 on record lookup; invalid input returns 400.

### Account, settings, and inbox

| Table | Routes |
| --- | --- |
| User | `POST /api/auth/register` creates an account. `GET /api/profile` reads the signed-in profile. `PUT` and `PATCH /api/profile` save allowed profile fields. |
| PortfolioSettings | `GET`, `POST`, `PUT`, `PATCH`, and `DELETE /api/settings` operate on the signed-in user's settings. POST creates one settings record, PUT and PATCH save supplied fields, and DELETE restores the defaults. |
| ContactMessage | `POST /api/public/:slug/contact` submits a message to a published portfolio with contact enabled. The recipient can list messages with `GET /api/messages` and read, change read status, or delete with `GET`, `PUT`, `PATCH`, or `DELETE /api/messages/:id`. |

`ProjectArtifact` takes a project ID, type, HTTP(S) URL, and optional label. The project must belong to the signed-in account. `SocialLink` takes a platform, HTTP(S) URL, and optional handle.
