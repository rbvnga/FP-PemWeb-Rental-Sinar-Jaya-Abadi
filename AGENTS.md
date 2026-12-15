
# AGENTS.md — Rental Sinar Jaya Abadi

## 1. Project Overview

This repository contains the final project for Pemrograman Web.

Application name: Rental Sinar Jaya Abadi.

The application is a vehicle rental management system.

Follow the assignment PDF as the primary source of truth. Follow the database documentation in `docs/ERD.md` as the current ERD reference, but do not assume it overrides the assignment requirements.

## 2. Role and Scope

The current developer is Member B.

Member B is responsible for:

### Backend
- Prisma database schema.
- PostgreSQL database connection using Neon.
- Database migrations.
- Seed data.
- Authentication: login and `/auth/me`.
- CRUD kategori.
- CRUD kendaraan.
- CRUD pelanggan.
- API dropdown options under `/api/opsi/*`.

### Frontend
- Category list page.
- Category form page.
- Customer list page.
- Add and edit customer modal.

Do not independently implement or overwrite other members' assigned features without coordination.

## 3. Required Technology Stack

### Backend
- Node.js
- Express
- TypeScript
- PostgreSQL using Neon
- Prisma ORM version 7
- Zod for validation
- JWT for authentication
- bcryptjs for password hashing

### Frontend
- React 19
- TypeScript with strict mode
- Vite
- React Router
- Tailwind CSS
- Fetch API

## 4. Coding Rules

- Use TypeScript.
- Do not use `any`.
- Prefer clear, readable, maintainable code.
- Use meaningful variable, function, and component names.
- Separate routes, controllers, services, schemas, and database logic when appropriate.
- Validate incoming request data using Zod.
- Handle errors consistently.
- Never expose passwords or password hashes in API responses.
- Hash passwords using bcryptjs.
- Protect private endpoints using JWT authentication.
- Use environment variables for secrets and database credentials.
- Never commit `.env` or expose credentials.
- Do not introduce unnecessary dependencies.

## 5. Database Rules

- Use PostgreSQL and Prisma ORM version 7.x only.
- Use matching versions of `prisma`, `@prisma/client`, and `@prisma/adapter-pg`.
- Use the PostgreSQL driver adapter (`@prisma/adapter-pg`).
- Use ESM configuration.
- Configure database connection and migrations in `prisma.config.ts`.
- Generate Prisma Client using the configured output path.
- Use migrations to manage database changes.
- Prepare seed data for development and testing.

## 6. API Rules

- Follow REST conventions.
- Use appropriate HTTP methods and status codes.
- Keep request and response structures consistent.
- Validate request parameters, query parameters, and request bodies.
- Return useful error messages without exposing internal implementation details.
- Ensure authentication and authorization are applied where required.

## 7. Frontend Design Guidelines

The UI should feel like a carefully designed, real-world vehicle rental management application.

Avoid:
- Generic AI-generated dashboard layouts.
- Excessive gradients and decorative effects.
- Unnecessary animations.
- Excessive rounded cards.
- Random colors and inconsistent spacing.
- Overly large headings.
- Unnecessary content that makes pages excessively long.

Prioritize:
- Clear visual hierarchy.
- Consistent spacing and typography.
- Practical navigation.
- Readable tables and forms.
- Clear loading, empty, success, and error states.
- Responsive layouts.
- Consistent design across pages.

Use the Rental Sinar Jaya Abadi brand consistently.

Do not redesign unrelated pages without a clear reason.

## 8. Assignment Constraints

- Use React Hooks and Fetch API.
- Do not use Redux, Zustand, TanStack Query, React Hook Form, or Formik.
- Do not use `any`.
- Do not replace required technologies with alternatives.
- Follow the assignment PDF even if another approach seems more convenient.

## 9. OpenCode Working Instructions

Before making changes:

1. Inspect the existing project structure.
2. Read the relevant source files.
3. Check the assignment requirements.
4. Check `docs/ERD.md` before changing database structures.
5. Explain the planned changes briefly.

While working:

- Make focused changes.
- Avoid modifying unrelated files.
- Do not overwrite existing work without checking it.
- Do not create duplicate components or utilities.
- Explain important technical decisions in beginner-friendly Indonesian.
- When executing commands, explain their purpose.

After working:

1. Summarize files changed.
2. Explain what was implemented.
3. Mention commands needed to test the changes.
4. Report known issues or incomplete work.
5. Do not claim something works unless it has been tested.

## 10. Communication Style

The developer is still learning web development.

Use Indonesian when explaining technical concepts.

Explain unfamiliar terminology briefly and clearly.

Prefer step-by-step instructions with:
- What to do.
- The exact command or code.
- Why it is needed.
- Expected output.

Do not skip important steps or assume the developer already understands the implementation.
