DwellGB

A full-stack marketplace for long-term rentals in Gilgit-Baltistan, Pakistan. Owners list houses, portions, flats and rooms on a monthly basis, and tenants search on an interactive map, message owners in real time, send rental requests, and leave reviews.

DwellGB is limited to long-term stays (minimum one month). Hotels, hostels and nightly listings are not supported.

Final Year Project, BS Computer Science, Karakoram International University, Gilgit.

Screenshot: search and map view
Features

For tenants

Search by district (all 14 Gilgit-Baltistan districts), area, rent range, bedrooms, furnishing, heating type, water supply, tenant preference (families, bachelors, students) and 16 amenities
Map search with price markers, search-as-you-move, and a Map/Satellite toggle
Save favourite listings
Send rental requests with move-in date, number of occupants and a message
Real-time chat with owners, including typing indicators, read receipts and online status
Owner phone number and exact address are revealed only after the owner accepts a request
Rate owners after an accepted booking

For owners

Four-step listing wizard with drag-and-drop photo upload, reordering and cover photo selection
Location picker: search a place, click the map, drag the pin, or use GPS
Dashboard with views, saves, pending requests and rating
Accept or decline requests with a note; accepting one request automatically declines the others and marks the listing as rented
Public profile with rating breakdown

Identity verification
Owners submit their CNIC number and three photos: CNIC front, CNIC back, and a selfie holding the CNIC. Photos are captured with the device camera (with on-screen guidance) or uploaded as files. They are stored privately, are never publicly served, and are visible only to administrators. Owner listings stay hidden until an admin approves the documents. Rejected submissions include a reason and can be resubmitted.

Administration
The admin panel provides a dashboard with 30-day sign-up and listing charts and a district breakdown; user search by name, phone, email or CNIC; identity review; account suspension (effective immediately); listing removal and restoration with a reason sent to the owner; a report queue for listings and users; and broadcast announcements to all users, owners or tenants.

General
Live notifications, English and Urdu interfaces with full right-to-left layout, Google sign-in, phone-or-email login, and a responsive, mobile-first UI.

Tech stack
Layer	Technologies
Frontend	React 19, Vite, React Router 7, Tailwind CSS v4, shadcn/ui (Radix UI), Framer Motion, Mapbox GL JS v3, Socket.IO client, Sonner
Backend	Node.js 20+, Express 4, MongoDB with Mongoose 8, Socket.IO 4, express-validator, Sharp, google-auth-library
Security	Helmet, CORS allow-list, rate limiting, NoSQL-injection sanitisation, bcrypt (12 rounds), JWT in an httpOnly cookie
Testing	node:test, Supertest, mongodb-memory-server
Project structure
dwellgb/
├── backend/
│   ├── server.js        # HTTP and Socket.IO bootstrap
│   ├── app.js           # Express app: security middleware and routes
│   ├── config/          # Environment validation, Gilgit-Baltistan constants
│   ├── models/          # User, Listing, Booking, Review, Conversation, Message, Notification, Report
│   ├── controllers/     # Business logic
│   ├── routes/          # URL, express-validator rules, controller
│   ├── middleware/      # Auth, validation, uploads, rate limits, error handling
│   ├── services/        # Realtime, notifications, image storage, serializers
│   ├── scripts/         # Seeding, admin creation, image optimisation
│   └── tests/
├── frontend/
│   └── src/
│       ├── api/         # Axios client (sends the login cookie)
│       ├── context/     # Auth, language (EN/UR), realtime
│       ├── components/  # UI kit, map components, layout, uploader
│       ├── pages/       # Home, listings, listing detail, dashboards, messages
│       └── i18n/        # English and Urdu strings
└── mobile/              # Expo app (in progress, see Mobile app)
Getting started
Prerequisites
Node.js 20 or later
MongoDB Community Server running locally at mongodb://127.0.0.1:27017. The dwellgb database is created automatically.
A Mapbox public access token (pk.…)
Optional: a Google OAuth Client ID for Google sign-in. The button is hidden if no ID is set.
Backend
bash
cd backend
npm install
cp .env.example .env

Set the following in backend/.env:

MONGODB_URI: the default mongodb://127.0.0.1:27017/dwellgb works for local development
JWT_SECRET: a long random string, generated with node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
GOOGLE_CLIENT_ID: optional
bash
npm run seed          # Optional: demo users, sample listings, a conversation and a review
npm run seed:reset    # Clears the database and reseeds (development only)
npm run dev           # Runs on http://localhost:5000
Frontend
bash
cd frontend
npm install
cp .env.example .env

Set the following in frontend/.env:

VITE_MAPBOX_TOKEN: your Mapbox public token
VITE_GOOGLE_CLIENT_ID: same value as the backend's GOOGLE_CLIENT_ID, if used
bash
npm run dev           # Runs on http://localhost:5173
Demo accounts

After running npm run seed, all demo accounts use the password Demo1234.

Role	Login
Admin	admin@demo.pk (open /admin)
Owner	0355 1234567
Owner (Skardu)	0346 7654321
Tenant	ayesha@demo.pk
Tenant	0312 5550000
Creating an admin

Admin accounts cannot be created through the website. Use the backend script:

bash
npm run create-admin -- --email you@example.com --password "A-strong-Pass1" --name "Your Name"
# Or promote an existing account:
npm run create-admin -- --promote 0355 1234567
Google sign-in setup
In the Google Cloud Console, create a project and configure the OAuth consent screen (External, with your email added as a test user).
Create an OAuth client ID of type Web application.
Add http://localhost:5173 under Authorized JavaScript origins. A redirect URI is not required.
Place the client ID in both backend/.env and frontend/.env.

New Google users choose whether they are an owner or a tenant. Existing accounts with the same verified email are linked automatically.

Mapbox setup
In your Mapbox account, create a public access token.
Restrict the token to http://localhost:5173 and your production domain.
Add it to frontend/.env as VITE_MAPBOX_TOKEN.
Authentication
Register, login or Google sign-in  →  server issues a JWT (7 days) in an httpOnly cookie
Each request                       →  browser sends the cookie; server loads the user from the database
Logout                             →  server clears the cookie
The cookie is httpOnly, so client-side scripts cannot read it.
The cookie uses SameSite=lax, which blocks cross-site form submissions.
The user is loaded from the database on every request, so a suspended account loses access immediately.
Socket.IO connections use the same cookie.
API overview

All routes are prefixed with /api.

Area	Endpoints
Auth	POST /auth/register, POST /auth/login, POST /auth/google, POST /auth/logout, GET/PUT /auth/me, PUT /auth/me/password, POST /auth/me/verification
Listings	GET /listings (filters include q, district, area, minRent, maxRent, bedrooms, amenities, bbox, sort, page), GET /listings/:id, GET /listings/mine, POST /listings, PUT /listings/:id, PATCH /listings/:id/status, DELETE /listings/:id
Bookings	POST /bookings, GET /bookings/mine, GET /bookings/received, PATCH /bookings/:id/status, PATCH /bookings/:id/cancel
Reviews	GET /reviews/owner/:id, POST /reviews, POST /reviews/:id/reply
Messaging	GET /conversations, POST /conversations, GET/POST /conversations/:id/messages, POST /conversations/:id/read
Notifications	GET /notifications, PATCH /notifications/read-all
Saved listings	GET /users/me/saved, POST/DELETE /users/me/saved/:id
Reports	POST /reports
Admin	GET /admin/stats, GET /admin/users, PATCH /admin/users/:id, GET /admin/verifications, PATCH /admin/users/:id/verification, GET /admin/listings, PATCH /admin/listings/:id, GET /admin/reports, POST /admin/broadcast

Real-time events (server to client): notification:new, notification:count, message:new, conversation:read, typing, presence.

Testing
bash
cd backend
npm test

The test suite covers registration and duplicate detection, authentication, role-based access, the monthly-rental rules, the booking lifecycle (request, accept, review), messaging permissions, privacy of contact details and locations, identity review, moderation, image validation, and protection against NoSQL-injection attempts. The first run downloads a MongoDB binary for mongodb-memory-server.

Deployment

The application currently runs locally. For production, serve the frontend and API under the same domain (or as dwellgb.pk and api.dwellgb.pk) so the authentication cookie works. Set NODE_ENV=production, use a hosted MongoDB instance, add the production URL to CLIENT_URLS, and update the Google and Mapbox settings accordingly.

Mobile app

The Expo application in mobile/ is under active development. It is being updated to match the web application's API and features, and covers both tenant and owner flows. Administration remains web-only.

Limitations
CNIC verification is manual. CNIC numbers and images are stored and reviewed by administrators. Automated verification through NADRA requires institutional access, which this project does not have. CNIC data is never shown to other users.
No in-app payments. Tenants are advised never to pay before visiting the property in person.
Author

Syed Muharram Ali
GitHub: @syedmuharramali