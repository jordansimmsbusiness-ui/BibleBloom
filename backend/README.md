# FaithPrintables Backend

AI-powered Bible worksheet generator API.

## Tech Stack
- Node.js (Express)
- OpenAI API (GPT-4o)
- PDFKit (PDF Generation)
- Better-SQLite3 (Database)
- Stripe (Payments)

## Setup
1. `npm install`
2. `cp .env.example .env` and fill in your keys
3. `npm start` or `npm run dev`

## API Endpoints
- `POST /api/generate` - Generate a worksheet
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/stripe/checkout` - Create Stripe checkout session
- `POST /api/stripe/webhook` - Stripe webhook handler
