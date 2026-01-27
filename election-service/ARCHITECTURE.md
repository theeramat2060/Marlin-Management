# Election System Backend - Architecture Overview

## Quick Start

```bash
# Install dependencies
npm install

# Setup database
npx prisma migrate dev

# Seed sample data
npx prisma db seed

# Build
npm run build

# Start server
npm start
```

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client (Web/Mobile)                      │
└────────────────────────┬────────────────────────────────────────┘
                         │ HTTP Request
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Express Server                              │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                   Route Handlers                         │  │
│  │  (Routes → Controllers via asyncHandler)               │  │
│  └──────────────┬───────────────────────────────────────────┘  │
│                 │                                                │
│  ┌──────────────▼───────────────────────────────────────────┐  │
│  │                    Middleware Stack                      │  │
│  │  1. CORS & Body Parser                                 │  │
│  │  2. Auth Middleware (validate JWT)                    │  │
│  │  3. Error Handler (catch exceptions)                  │  │
│  └──────────────┬───────────────────────────────────────────┘  │
│                 │                                                │
│  ┌──────────────▼───────────────────────────────────────────┐  │
│  │          Controllers (HTTP Request/Response)            │  │
│  │  • authController                                      │  │
│  │  • adminController                                    │  │
│  │  • voteController                                     │  │
│  │  • publicController                                   │  │
│  └──────────────┬───────────────────────────────────────────┘  │
│                 │                                                │
│  ┌──────────────▼───────────────────────────────────────────┐  │
│  │          Services (Business Logic & Validation)         │  │
│  │  • AuthService (registration, login)                  │  │
│  │  • VoteService (casting, validation)                  │  │
│  │  • AdminService (user/constituency management)        │  │
│  │  • ECService (election commission operations)         │  │
│  │  • PublicService (public data access)                 │  │
│  └──────────────┬───────────────────────────────────────────┘  │
│                 │                                                │
│  ┌──────────────▼───────────────────────────────────────────┐  │
│  │       Repositories (Data Access & Queries)              │  │
│  │  • UserRepository                                      │  │
│  │  • AdminRepository                                     │  │
│  │  • VoteRepository                                      │  │
│  │  • CandidateRepository                                 │  │
│  │  • ConstituencyRepository                              │  │
│  │  • PartyRepository                                     │  │
│  └──────────────┬───────────────────────────────────────────┘  │
│                 │                                                │
│  ┌──────────────▼───────────────────────────────────────────┐  │
│  │              Configuration Layer                        │  │
│  │  • env.ts (validate and expose env vars)             │  │
│  │  • db.ts (Prisma client singleton)                   │  │
│  │  • supabase.ts (file storage client)                 │  │
│  └──────────────┬───────────────────────────────────────────┘  │
│                 │                                                │
└─────────────────┼────────────────────────────────────────────────┘
                  │
        ┌─────────┴─────────┐
        │                   │
        ▼                   ▼
    PostgreSQL         Supabase
     Database           Storage
```

## Request Flow Example: User Login

```
1. POST /auth/login
   {
     "nationalId": "1234567890123",
     "password": "password123"
   }

2. authRoutes.ts → calls authController.login()

3. authController.login()
   - validates input
   - calls authService.loginUser()
   - catches errors and sends via asyncHandler

4. authService.loginUser()
   - finds user via userRepository.findByNationalId()
   - validates password with bcrypt
   - generates JWT token via jwt.utils
   - returns token and user data

5. userRepository.findByNationalId()
   - executes prisma.user.findUnique() query
   - returns user with encrypted password

6. Response
   {
     "success": true,
     "data": {
       "token": "eyJhbGc...",
       "user": { ... }
     },
     "message": "Login successful"
   }

7. Error Handler catches any exceptions
   and returns standardized error response
```

## File Organization

```
election-service/
├── src/
│   ├── config/                 # Configuration
│   │   ├── env.ts             # Environment variables
│   │   ├── db.ts              # Database client
│   │   └── supabase.ts         # Storage client
│   │
│   ├── repositories/           # Data Access Layer
│   │   ├── admin.repository.ts
│   │   ├── user.repository.ts
│   │   ├── vote.repository.ts
│   │   ├── candidate.repository.ts
│   │   ├── constituency.repository.ts
│   │   └── party.repository.ts
│   │
│   ├── services/               # Business Logic
│   │   ├── auth.service.ts
│   │   ├── vote.service.ts
│   │   ├── admin.service.ts
│   │   ├── ec.service.ts
│   │   └── public.service.ts
│   │
│   ├── controllers/            # HTTP Handlers
│   │   ├── auth.controller.ts
│   │   ├── vote.controller.ts
│   │   ├── admin.controller.ts
│   │   └── public.controller.ts
│   │
│   ├── routes/                 # Route Definitions
│   │   ├── authRoutes.ts
│   │   ├── voteRoutes.ts
│   │   ├── adminRoutes.ts
│   │   ├── publicRoutes.ts
│   │   └── ecRoutes.ts
│   │
│   ├── middlewares/            # Middleware Stack
│   │   ├── authUserMiddleware.ts
│   │   ├── authAdminMiddleware.ts
│   │   ├── authECMiddleware.ts
│   │   ├── voterOnlyMiddleware.ts
│   │   └── errorHandler.ts
│   │
│   ├── utils/                  # Utility Functions
│   │   ├── appError.ts
│   │   ├── asyncHandler.ts
│   │   ├── responseHandler.ts
│   │   ├── jwt.ts
│   │   ├── prisma.ts
│   │   └── uploadToSupabase.ts
│   │
│   ├── types/                  # TypeScript Types
│   │   └── express.ts          # Express augmentation
│   │
│   ├── app.ts                  # Express app factory
│   └── index.ts                # Server entry point
│
├── prisma/
│   ├── schema.prisma           # Database schema
│   └── seed.ts                 # Seed script
│
├── dist/                       # Compiled JavaScript
│
├── package.json
├── tsconfig.json
└── .env                        # Environment variables
```

## Key Design Principles

### 1. Single Responsibility
- Each class/function has one reason to change
- Repositories handle DB, Services handle logic, Controllers handle HTTP

### 2. Dependency Inversion
- High-level modules don't depend on low-level modules
- Both depend on abstractions (repository interfaces)

### 3. Don't Repeat Yourself (DRY)
- Common logic centralized in services
- Repository methods reused across services

### 4. Fail Fast
- Validation at service layer
- Early error throwing prevents cascading failures

### 5. Consistent Error Handling
- AppError class for operational errors
- Global middleware handles all errors
- Standardized response format

## API Endpoints

### Authentication
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `POST /auth/admin/login` - Admin login

### Voting
- `GET /election/candidates` - Get candidates in user's constituency
- `GET /election/my-vote` - Get current user's vote
- `POST /election/vote` - Cast a vote
- `DELETE /election/vote` - Remove a vote

### Admin
- `GET /admin/users` - List all users
- `GET /admin/constituencies` - List constituencies
- `PATCH /admin/constituencies/:id/close` - Close voting
- `PATCH /admin/constituencies/:id/open` - Open voting
- `GET /admin/constituencies/:id/results` - Get results

### Public
- `GET /public/constituencies` - Public constituency list
- `GET /public/constituencies/:id/candidates` - Candidates
- `GET /public/results` - Public results

## Testing

Run a test to verify the system:

```bash
# Start server
npm start

# In another terminal, test the health endpoint
curl http://localhost:3000/health

# Test authentication
curl -X POST http://localhost:3000/auth/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"1234"}'

# Use returned token for authenticated requests
TOKEN="your_token_here"
curl http://localhost:3000/admin/users \
  -H "Authorization: Bearer $TOKEN"
```

## Environment Variables

```env
DIRECT_URL=postgresql://user:password@host:port/database
JWT_SECRET=your-secret-key-here
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-supabase-api-key
PORT=3000
NODE_ENV=development
```

## Troubleshooting

### Build Errors
```bash
npm run build  # Full rebuild
npx prisma generate  # Regenerate Prisma client
```

### Server Won't Start
- Check environment variables are set
- Verify database connection string
- Check database is running

### Authentication Fails
- Ensure JWT_SECRET is set
- Check database has seed data
- Verify token is in Authorization header

## Next Steps

1. Add input validation middleware
2. Implement rate limiting
3. Add structured logging
4. Create unit tests for services
5. Add API documentation with Swagger
6. Implement caching layer
