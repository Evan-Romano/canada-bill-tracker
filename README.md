# Canada Bill Tracker

AI-powered evaluation of Canadian parliamentary bills using Claude.

## Quick Start

```bash
# Install dependencies
pnpm install

# Set up environment
cp packages/backend/.env.example packages/backend/.env
# Add your ANTHROPIC_API_KEY to .env

# Initialize database and seed criteria
pnpm db:seed

# Start development servers
pnpm dev
```

Frontend: http://localhost:5173
Backend: http://localhost:3000

## Features

- **Bill Tracking**: Sync bills from LEGISinfo (Parliament of Canada)
- **AI Evaluation**: Claude-powered analysis against 7 constitutional criteria
- **Dashboard**: Overview of bill status and concern levels
- **Search & Filter**: Find bills by number, title, type, or concern level

## Evaluation Criteria

1. **Charter Compliance** - Impact on Charter of Rights and Freedoms
2. **Federalism & Jurisdiction** - Respects division of powers
3. **Indigenous Rights (s.35)** - Aboriginal and treaty rights
4. **Privacy Impact** - Data collection and surveillance
5. **Fiscal Responsibility** - Cost to taxpayers
6. **Democratic Accountability** - Transparency and oversight
7. **Environmental Impact** - Climate and sustainability

## Stack

- **Frontend**: React 19 + Vite 6 + TailwindCSS 4
- **Backend**: Express 5 + Drizzle ORM + SQLite
- **AI**: Claude (claude-sonnet-4-20250514)

## Project Structure

```
canada-bill-tracker/
├── packages/
│   ├── frontend/          # React SPA
│   │   ├── src/
│   │   │   ├── pages/     # Route components
│   │   │   ├── components/# UI components
│   │   │   └── api/       # API client
│   │   └── ...
│   └── backend/           # Express API
│       ├── src/
│       │   ├── routes/    # API routes
│       │   ├── services/  # Business logic
│       │   └── db/        # Database schema
│       └── data/          # SQLite database
└── ...
```

## API Endpoints

```
GET  /api/bills              # List bills
GET  /api/bills/:id          # Bill details
POST /api/bills/sync         # Sync from LEGISinfo
POST /api/bills/:id/evaluate # AI evaluation
GET  /api/criteria           # List criteria
GET  /api/stats              # Dashboard stats
```

## Data Sources

- [LEGISinfo](https://www.parl.ca/legisinfo/) - Official Parliament of Canada
- [OpenParliament.ca](https://openparliament.ca/) - Supplementary data

## License

MIT
