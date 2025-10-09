# NoteJoe

[![CI](https://github.com/oliverstaub/notejoe/actions/workflows/ci.yml/badge.svg)](https://github.com/oliverstaub/notejoe/actions/workflows/ci.yml)
[![Security Review](https://github.com/oliverstaub/notejoe/actions/workflows/security.yml/badge.svg)](https://github.com/oliverstaub/notejoe/actions/workflows/security.yml)
[![Deploy Production](https://github.com/oliverstaub/notejoe/actions/workflows/deploy-production.yml/badge.svg)](https://github.com/oliverstaub/notejoe/actions/workflows/deploy-production.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-15.5-black.svg)](https://nextjs.org/)

A digital bullet journal built with Next.js and Supabase.

> 📖 **New to the project?** Start with the [Quick Reference](./QUICK_REFERENCE.md) for common commands and FAQs.

## Features

- 📝 Task management with drag & drop ordering
- 📁 Collections for organizing tasks
- ✅ Success tracking
- 🎯 Activity planning
- 📱 Mobile-first responsive design
- 🔐 Authentication & Row Level Security

## Tech Stack

- **Frontend**: Next.js 15.5 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS v4, shadcn/ui components
- **Backend**: Supabase (PostgreSQL) with RLS
- **Testing**: Vitest, Playwright
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js 18+
- Docker (for local Supabase)
- Supabase CLI

### Local Development

1. **Clone the repository**
```bash
git clone https://github.com/oliverstaub/notejoe.git
cd notejoe
```

2. **Install dependencies**
```bash
npm install
```

3. **Start local Supabase**
```bash
npx supabase start
```

4. **Set up environment variables**

Create `.env.local`:
```bash
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_from_supabase_status
```

5. **Run the development server**
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Available Scripts

### Development
```bash
npm run dev          # Start dev server with Turbopack
npm run build        # Build for production
npm run start        # Start production server
```

### Testing
```bash
npm run test              # Run unit tests with Vitest
npm run test:ui           # Run tests with UI
npm run test:e2e          # Run Playwright E2E tests
npm run test:e2e:fresh    # Run E2E tests with fresh database
npm run test:e2e:ui       # Run Playwright with UI
npm run test:all          # Run all tests (unit + E2E)
npm run test:full         # Full test suite: build + unit tests + db reset + E2E
```

📖 See [Testing Guide](./docs/TESTING.md) for detailed testing instructions

### Code Quality
```bash
npm run type-check   # TypeScript type checking
npm run lint         # ESLint check
npm run lint:fix     # Auto-fix ESLint errors
npm run check-all    # Run type-check + lint
```

### Database
```bash
npx supabase start               # Start local Supabase
npx supabase db reset            # Reset local database
npx supabase gen types typescript --local > src/types/supabase.ts  # Generate types
```

## Documentation

- [CLAUDE.md](./CLAUDE.md) - Project overview and guidelines
- [Database Workflow](./docs/DATABASE_WORKFLOW.md) - **How migrations, seeds, and testing work**
- [Seed Data Summary](./docs/SEED_DATA_SUMMARY.md) - **Complete list of test data with edge cases**
- [Testing Guide](./docs/TESTING.md) - Complete testing guide with database seeding
- [GitHub Actions Setup](./docs/GITHUB_ACTIONS_SETUP.md) - CI/CD configuration
- [SUPABASE_CHEATSHEET.md](./SUPABASE_CHEATSHEET.md) - Supabase CLI commands
- [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) - Setup guide
- [SECURITY.md](./SECURITY.md) - Security features and RLS policies

## Project Structure

```
notejoe/
├── src/
│   ├── app/                    # Next.js app router pages
│   ├── components/             # React components
│   │   ├── ui/                # shadcn/ui components
│   │   └── ...                # Feature components
│   ├── lib/
│   │   ├── repositories/      # Data access layer
│   │   ├── services/          # Business logic layer
│   │   └── validation/        # Zod schemas
│   ├── contexts/              # React contexts
│   └── types/                 # TypeScript types
├── supabase/
│   └── migrations/            # Database migrations
├── e2e/                       # Playwright E2E tests
└── __tests__/                 # Vitest unit tests
```

## Architecture

The project follows a 3-layer architecture:

```
UI/Hooks → Services (business logic) → Repositories (database access)
```

- **Presentation Layer**: React components + custom hooks
- **Business Logic Layer**: Services with validation and ordering logic
- **Data Access Layer**: Repository pattern with Supabase client

## Contributing

1. Create a feature branch from `develop`
2. Make your changes
3. Run `npm run check-all` and `npm run build` to verify
4. Create a pull request

## CI/CD

- **CI**: Runs on all PRs and pushes to `main`/`develop` branches
- **Security Review**: Automated security scanning with Claude Code (requires CLAUDE_API_KEY)
- **Production Deploy**: Automatic Supabase migrations on merge to `main` (requires setup)

📖 See [GitHub Actions Setup Guide](./docs/GITHUB_ACTIONS_SETUP.md) for configuration details

## License

Private project - All rights reserved

## Contact

Oliver Staub - [@oliverstaub](https://github.com/oliverstaub)
