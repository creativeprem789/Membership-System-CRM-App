# Membership Website with Client Portal & Invoice System

A self-directed practice build, aimed at building a fully-functional membership and invoicing platform.

## Goal & Scope
This project is a working version of a membership website that includes:
- User registration and login
- Client portal dashboard
- Membership / subscription system
- Invoicing module (issue, cancel, void invoices; view and pay online)

## Technology Stack
- **Framework:** Next.js (App Router) with TypeScript
- **Styling:** Tailwind CSS
- **ORM:** Prisma
- **Database:** PostgreSQL
- **Authentication:** NextAuth.js / Auth.js (to be added)
- **Payments:** Stripe (to be added)

## Local Setup Instructions

### 1. Database Setup
You need a PostgreSQL database to run this project. If you have Docker installed, you can spin one up locally:
```bash
docker-compose up -d
```
Alternatively, you can use a free hosted PostgreSQL database (like Supabase or Neon).

### 2. Environment Variables
Copy `.env.example` to `.env` (or simply update your `.env` file) and fill in your connection string:
```env
DATABASE_URL="postgresql://prisma:prismapassword@localhost:5432/crm_db?schema=public"
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Database Migrations
Apply the Prisma schema to your database:
```bash
npx prisma migrate dev --name init
```

### 5. Run the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.
