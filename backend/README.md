# Expense Tracker API

## Setup
1. Install Node.js 20.19 or newer, and MongoDB (local or Atlas).
2. Set MONGODB_URI in .env
3. npm install
4. npm run dev   (production: npm start)

## Endpoints (all except register, login, health need: Authorization: Bearer <token>)
- GET /api/health
- POST /api/auth/register, /login, /logout ; GET /api/auth/me
- GET, PUT, DELETE /api/users/profile
- POST, GET /api/expenses ; GET, PUT, DELETE /api/expenses/:id
- POST, GET /api/incomes ; GET, PUT, DELETE /api/incomes/:id ; GET /api/incomes/summary?year=
- POST, GET /api/budgets ; GET, PUT, DELETE /api/budgets/:id
- GET /api/dashboard/summary
- GET /api/reports/monthly, yearly, categories, transactions

List query: page, limit, search, category, source, type, minAmount, maxAmount,
startDate, endDate, sort (newest|oldest|highest|lowest)

Report query: month, year, startDate, endDate

## Deployment (for example Render or Railway)
1. Push to GitHub (.env is ignored).
2. Build command: npm install   Start command: npm start
3. Set MONGODB_URI (Atlas), JWT_SECRET, JWT_EXPIRES_IN, CLIENT_URL, NODE_ENV=production
4. Behind a proxy, add app.set('trust proxy', 1) in src/app.js so rate limiting sees real IPs.

## Postman
Import docs/postman_collection.json. Run Register or Login first; the token is saved automatically.
