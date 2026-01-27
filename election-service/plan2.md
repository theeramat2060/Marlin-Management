# Election System Backend - Implementation Plan (Refactored)

## 1. Project Overview
A TypeScript-based backend for an online election system mimicking real-world constraints.
**Key Architecture:** Strict separation between System Admins (IT/System) and Election Staff/Voters.

### Tech Stack
- **Runtime:** Node.js
- **Language:** TypeScript
- **Framework:** Express.js
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Storage:** Supabase Storage (For Party logos & Candidate images)
- **Authentication:** JWT (JSON Web Tokens)

### Architecture Pattern
**Layered Architecture:**
```
Routes → Controllers → Services → Repositories → Database
                ↓
           Middlewares
```

---

## 2. Database Schema (Prisma)

This schema separates System Admins from General Users (Voters/EC) to ensure security and clean role management.

```prisma
// schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// --- ENUMS ---
enum UserRole {
  VOTER // Default role for citizens
  EC    // Election Commission (Promoted from Voter)
}

// --- MODELS ---

// 1. Admin (System Administrator)
model Admin {
  id        Int      @id @default(autoincrement())
  username  String   @unique
  password  String   // Hashed
  createdAt DateTime @default(now())
}

// 2. User (Voters & EC Staff)
model User {
  id             String    @id @default(uuid())
  nationalId     String    @unique // 13 Digits
  password       String    // Hashed
  title          String    // Mr, Mrs, Ms, etc.
  firstName      String
  lastName       String
  address        String
  
  role           UserRole  @default(VOTER)
  
  // Relations
  constituencyId Int
  constituency   Constituency @relation(fields: [constituencyId], references: [id])
  vote           Vote?
  
  createdAt      DateTime     @default(now())
}

// 3. Constituency (เขตเลือกตั้ง)
model Constituency {
  id             Int         @id @default(autoincrement())
  province       String
  districtNumber Int
  isClosed       Boolean     @default(false)
  
  candidates     Candidate[]
  users          User[]

  @@unique([province, districtNumber])
}

// 4. Party (พรรคการเมือง)
model Party {
  id         Int         @id @default(autoincrement())
  name       String      @unique
  logoUrl    String
  policy     String      @db.Text
  
  candidates Candidate[]
  createdAt  DateTime    @default(now())
}

// 5. Candidate (ผู้สมัคร)
model Candidate {
  id             Int          @id @default(autoincrement())
  title          String
  firstName      String
  lastName       String
  number         Int
  imageUrl       String
  
  partyId        Int
  party          Party        @relation(fields: [partyId], references: [id])
  constituencyId Int
  constituency   Constituency @relation(fields: [constituencyId], references: [id])
  votes          Vote[]
  
  createdAt      DateTime     @default(now())
  
  @@unique([constituencyId, number])
}

// 6. Vote (ผลคะแนน)
model Vote {
  id          String    @id @default(uuid())
  
  userId      String    @unique
  user        User      @relation(fields: [userId], references: [id])
  
  candidateId Int
  candidate   Candidate @relation(fields: [candidateId], references: [id])
  
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
}
```

---

## 3. Project Structure (Refactored)

```
election-backend/
├── prisma/
│   ├── schema.prisma           # Database Definition
│   ├── seed.ts                 # Initial Data (Admin user)
│   └── migrations/             # Auto-generated migration files
│
├── src/
│   ├── config/                 # Configuration Files
│   │   ├── db.ts              # Prisma Client Instance (Singleton)
│   │   ├── supabase.ts        # Supabase Client Instance
│   │   └── env.ts             # Environment Variables Validation
│   │
│   ├── models/                 # Domain Entities (Optional - for complex business logic)
│   │   ├── admin.model.ts     # Admin domain logic (if needed)
│   │   ├── user.model.ts      # User domain logic
│   │   ├── constituency.model.ts
│   │   ├── party.model.ts
│   │   ├── candidate.model.ts
│   │   └── vote.model.ts
│   │
│   ├── repositories/           # Database Access Layer (Prisma Queries)
│   │   ├── admin.repository.ts
│   │   ├── user.repository.ts
│   │   ├── constituency.repository.ts
│   │   ├── party.repository.ts
│   │   ├── candidate.repository.ts
│   │   └── vote.repository.ts
│   │
│   ├── services/               # Business Logic Layer
│   │   ├── auth.service.ts    # Authentication logic (login, register)
│   │   ├── admin.service.ts   # Admin operations
│   │   ├── user.service.ts    # User management
│   │   ├── ec.service.ts      # EC operations (party, candidate management)
│   │   ├── vote.service.ts    # Voting logic
│   │   └── public.service.ts  # Public data retrieval
│   │
│   ├── controllers/            # Request/Response Handlers
│   │   ├── auth.controller.ts
│   │   ├── admin.controller.ts
│   │   ├── ec.controller.ts
│   │   ├── vote.controller.ts
│   │   └── public.controller.ts
│   │
│   ├── middlewares/            # Express Middlewares
│   │   ├── auth.middleware.ts         # JWT verification & role checking
│   │   ├── upload.middleware.ts       # Multer file upload configuration
│   │   ├── errorHandler.middleware.ts # Global error handler
│   │   └── validators/                # Request validation
│   │       ├── auth.validator.ts
│   │       ├── admin.validator.ts
│   │       └── vote.validator.ts
│   │
│   ├── routes/                 # API Route Definitions
│   │   ├── index.ts           # Main router (aggregates all routes)
│   │   ├── auth.routes.ts
│   │   ├── admin.routes.ts
│   │   ├── ec.routes.ts
│   │   ├── vote.routes.ts
│   │   └── public.routes.ts
│   │
│   ├── utils/                  # Utility Functions
│   │   ├── appError.ts        # Custom Error Class
│   │   ├── asyncHandler.ts    # Async error wrapper
│   │   ├── jwt.ts       # JWT sign/verify functions
│   │   ├── upload.utils.ts    # Supabase upload helper
│   │   └── responseHandler.ts  # Standardized API responses
│   │
│   ├── types/                  # TypeScript Type Definitions
│   │   ├── express.d.ts       # Express Request augmentation
│   │   ├── auth.types.ts
│   │   └── api.types.ts
│   │
│   ├── app.ts                  # Express app configuration
│   └── server.ts               # Server entry point
│
├── .env                        # Environment variables (gitignored)
├── .env.example                # Environment variables template
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

---

## 4. Layer Responsibilities

### 4.1 Config Layer (`src/config/`)

**Purpose:** Centralize configuration and external service connections.

**Files:**

**`db.ts` - Prisma Client Singleton**
```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  log: ['query', 'error', 'warn'],
});

export default prisma;
```

**`supabase.ts` - Supabase Client**
```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_KEY!;

export const supabase = createClient(supabaseUrl, supabaseKey);
```

**`env.ts` - Environment Validation**
```typescript
import dotenv from 'dotenv';
dotenv.config();

const requiredEnvVars = [
  'DATABASE_URL',
  'JWT_SECRET',
  'SUPABASE_URL',
  'SUPABASE_KEY',
];

requiredEnvVars.forEach((varName) => {
  if (!process.env[varName]) {
    throw new Error(`Missing required environment variable: ${varName}`);
  }
});

export const config = {
  database: {
    url: process.env.DATABASE_URL!,
  },
  jwt: {
    secret: process.env.JWT_SECRET!,
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  supabase: {
    url: process.env.SUPABASE_URL!,
    key: process.env.SUPABASE_KEY!,
  },
  port: process.env.PORT || 3000,
};
```

---

### 4.2 Repository Layer (`src/repositories/`)

**Purpose:** Handle all database operations using Prisma. No business logic here.

**Example: `user.repository.ts`**
```typescript
import prisma from '../config/db';
import { Prisma } from '@prisma/client';

export class UserRepository {
  async findByNationalId(nationalId: string) {
    return prisma.user.findUnique({
      where: { nationalId },
      include: { constituency: true },
    });
  }

  async findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      include: { constituency: true },
    });
  }

  async create(data: Prisma.UserCreateInput) {
    return prisma.user.create({
      data,
      include: { constituency: true },
    });
  }

  async updateRole(nationalId: string, role: 'VOTER' | 'EC') {
    return prisma.user.update({
      where: { nationalId },
      data: { role },
    });
  }

  async searchByNationalId(searchTerm: string) {
    return prisma.user.findMany({
      where: {
        nationalId: {
          contains: searchTerm,
        },
      },
      include: { constituency: true },
    });
  }

  async list() {
    return prisma.user.findMany({
      include: { constituency: true },
      orderBy: { createdAt: 'desc' },
    });
  }
}
```

**Example: `vote.repository.ts`**
```typescript
import prisma from '../config/db';

export class VoteRepository {
  async findByUserId(userId: string) {
    return prisma.vote.findUnique({
      where: { userId },
      include: {
        candidate: {
          include: { party: true },
        },
      },
    });
  }

  async upsert(userId: string, candidateId: number) {
    return prisma.vote.upsert({
      where: { userId },
      create: {
        userId,
        candidateId,
      },
      update: {
        candidateId,
      },
    });
  }

  async delete(userId: string) {
    return prisma.vote.delete({
      where: { userId },
    });
  }

  async countByCandidate(candidateId: number) {
    return prisma.vote.count({
      where: { candidateId },
    });
  }
}
```

**Example: `constituency.repository.ts`**
```typescript
import prisma from '../config/db';

export class ConstituencyRepository {
  async findById(id: number) {
    return prisma.constituency.findUnique({
      where: { id },
    });
  }

  async create(province: string, districtNumber: number) {
    return prisma.constituency.create({
      data: { province, districtNumber },
    });
  }

  async list() {
    return prisma.constituency.findMany({
      orderBy: [{ province: 'asc' }, { districtNumber: 'asc' }],
    });
  }

  async updateClosedStatus(id: number, isClosed: boolean) {
    return prisma.constituency.update({
      where: { id },
      data: { isClosed },
    });
  }

  async getCandidatesWithVotes(constituencyId: number, includeCounts: boolean) {
    return prisma.candidate.findMany({
      where: { constituencyId },
      include: {
        party: true,
        ...(includeCounts && {
          _count: {
            select: { votes: true },
          },
        }),
      },
      orderBy: { number: 'asc' },
    });
  }

  async getClosedConstituencies() {
    return prisma.constituency.findMany({
      where: { isClosed: true },
      include: {
        candidates: {
          include: {
            party: true,
            _count: {
              select: { votes: true },
            },
          },
        },
      },
    });
  }
}
```

---

### 4.3 Service Layer (`src/services/`)

**Purpose:** Business logic, validation, orchestration between repositories.

**Example: `auth.service.ts`**
```typescript
import bcrypt from 'bcryptjs';
import { UserRepository } from '../repositories/user.repository';
import { AdminRepository } from '../repositories/admin.repository';
import { AppError } from '../utils/appError';
import { generateToken } from '../utils/jwt.utils';

const userRepo = new UserRepository();
const adminRepo = new AdminRepository();

export class AuthService {
  async registerUser(data: {
    nationalId: string;
    password: string;
    title: string;
    firstName: string;
    lastName: string;
    address: string;
    constituencyId: number;
  }) {
    // Check if user already exists
    const existingUser = await userRepo.findByNationalId(data.nationalId);
    if (existingUser) {
      throw new AppError('National ID already registered', 400);
    }

    // Validate National ID (13 digits)
    if (!/^\d{13}$/.test(data.nationalId)) {
      throw new AppError('National ID must be exactly 13 digits', 400);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // Create user
    const user = await userRepo.create({
      ...data,
      password: hashedPassword,
      constituency: {
        connect: { id: data.constituencyId },
      },
    });

    // Remove password from response
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async loginUser(nationalId: string, password: string) {
    const user = await userRepo.findByNationalId(nationalId);
    
    if (!user) {
      throw new AppError('Invalid credentials', 401);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new AppError('Invalid credentials', 401);
    }

    const token = generateToken({
      userId: user.id,
      role: user.role,
      constituencyId: user.constituencyId,
    });

    const { password: _, ...userWithoutPassword } = user;
    return { token, user: userWithoutPassword };
  }

  async loginAdmin(username: string, password: string) {
    const admin = await adminRepo.findByUsername(username);
    
    if (!admin) {
      throw new AppError('Invalid credentials', 401);
    }

    const isPasswordValid = await bcrypt.compare(password, admin.password);
    if (!isPasswordValid) {
      throw new AppError('Invalid credentials', 401);
    }

    const token = generateToken({
      adminId: admin.id,
      role: 'ADMIN',
    });

    const { password: _, ...adminWithoutPassword } = admin;
    return { token, admin: adminWithoutPassword };
  }
}
```

**Example: `vote.service.ts`**
```typescript
import { VoteRepository } from '../repositories/vote.repository';
import { CandidateRepository } from '../repositories/candidate.repository';
import { AppError } from '../utils/appError';

const voteRepo = new VoteRepository();
const candidateRepo = new CandidateRepository();

export class VoteService {
  async castVote(userId: string, candidateId: number, userConstituencyId: number) {
    // Get candidate with constituency info
    const candidate = await candidateRepo.findByIdWithConstituency(candidateId);
    
    if (!candidate) {
      throw new AppError('Candidate not found', 404);
    }

    // Check if candidate is in user's constituency
    if (candidate.constituencyId !== userConstituencyId) {
      throw new AppError('You can only vote for candidates in your constituency', 403);
    }

    // Check if constituency is closed
    if (candidate.constituency.isClosed) {
      throw new AppError('Voting is closed in this constituency', 403);
    }

    // Cast or update vote
    const vote = await voteRepo.upsert(userId, candidateId);
    
    return vote;
  }

  async getUserVote(userId: string) {
    return voteRepo.findByUserId(userId);
  }

  async removeVote(userId: string, userConstituencyId: number) {
    // Get user's current vote
    const vote = await voteRepo.findByUserId(userId);
    
    if (!vote) {
      throw new AppError('No vote to remove', 404);
    }

    // Check if constituency is closed
    const candidate = await candidateRepo.findByIdWithConstituency(vote.candidateId);
    if (candidate?.constituency.isClosed) {
      throw new AppError('Cannot remove vote after constituency is closed', 403);
    }

    await voteRepo.delete(userId);
    return { message: 'Vote removed successfully' };
  }
}
```

**Example: `ec.service.ts`**
```typescript
import { PartyRepository } from '../repositories/party.repository';
import { CandidateRepository } from '../repositories/candidate.repository';
import { uploadToSupabase } from '../utils/upload.utils';
import { AppError } from '../utils/appError';

const partyRepo = new PartyRepository();
const candidateRepo = new CandidateRepository();

export class ECService {
  async createParty(data: {
    name: string;
    policy: string;
    logoFile: Express.Multer.File;
  }) {
    // Check if party name already exists
    const existing = await partyRepo.findByName(data.name);
    if (existing) {
      throw new AppError('Party name already exists', 400);
    }

    // Upload logo to Supabase
    const logoUrl = await uploadToSupabase(data.logoFile, 'parties');

    // Create party
    const party = await partyRepo.create({
      name: data.name,
      policy: data.policy,
      logoUrl,
    });

    return party;
  }

  async createCandidate(data: {
    title: string;
    firstName: string;
    lastName: string;
    number: number;
    partyId: number;
    constituencyId: number;
    imageFile: Express.Multer.File;
  }) {
    // Validate party exists
    const party = await partyRepo.findById(data.partyId);
    if (!party) {
      throw new AppError('Party not found', 404);
    }

    // Check if candidate number already exists in constituency
    const existing = await candidateRepo.findByNumberInConstituency(
      data.constituencyId,
      data.number
    );
    if (existing) {
      throw new AppError('Candidate number already exists in this constituency', 400);
    }

    // Upload image to Supabase
    const imageUrl = await uploadToSupabase(data.imageFile, 'candidates');

    // Create candidate
    const candidate = await candidateRepo.create({
      ...data,
      imageUrl,
    });

    return candidate;
  }

  async listParties() {
    return partyRepo.list();
  }

  async getConstituencyCandidates(constituencyId: number) {
    return candidateRepo.findByConstituency(constituencyId);
  }

  async closeConstituency(constituencyId: number) {
    return await this.updateConstituencyStatus(constituencyId, true);
  }

  async openConstituency(constituencyId: number) {
    return await this.updateConstituencyStatus(constituencyId, false);
  }

  private async updateConstituencyStatus(constituencyId: number, isClosed: boolean) {
    const constituencyRepo = new (await import('../repositories/constituency.repository')).ConstituencyRepository();
    
    const constituency = await constituencyRepo.findById(constituencyId);
    if (!constituency) {
      throw new AppError('Constituency not found', 404);
    }

    return constituencyRepo.updateClosedStatus(constituencyId, isClosed);
  }
}
```

**Example: `public.service.ts`**
```typescript
import { ConstituencyRepository } from '../repositories/constituency.repository';
import { PartyRepository } from '../repositories/party.repository';
import { AppError } from '../utils/appError';

const constituencyRepo = new ConstituencyRepository();
const partyRepo = new PartyRepository();

export class PublicService {
  async listConstituencies() {
    return constituencyRepo.list();
  }

  async getConstituencyResults(constituencyId: number) {
    const constituency = await constituencyRepo.findById(constituencyId);
    
    if (!constituency) {
      throw new AppError('Constituency not found', 404);
    }

    // Get candidates with or without vote counts based on isClosed
    const candidates = await constituencyRepo.getCandidatesWithVotes(
      constituencyId,
      constituency.isClosed
    );

    return {
      constituency,
      candidates,
    };
  }

  async listParties() {
    return partyRepo.listBasic(); // Without policy
  }

  async getPartyDetails(partyId: number) {
    const party = await partyRepo.findByIdWithCandidates(partyId);
    
    if (!party) {
      throw new AppError('Party not found', 404);
    }

    return party;
  }

  async getPartyOverview() {
    const closedConstituencies = await constituencyRepo.getClosedConstituencies();

    // Calculate seats per party
    const partySeats = new Map<number, { party: any; seats: number }>();

    closedConstituencies.forEach((constituency) => {
      // Find winner (candidate with most votes)
      const winner = constituency.candidates.reduce((max, candidate) => {
        const maxVotes = max._count?.votes || 0;
        const candidateVotes = candidate._count?.votes || 0;
        return candidateVotes > maxVotes ? candidate : max;
      });

      if (winner && winner._count.votes > 0) {
        if (!partySeats.has(winner.partyId)) {
          partySeats.set(winner.partyId, {
            party: winner.party,
            seats: 0,
          });
        }
        partySeats.get(winner.partyId)!.seats++;
      }
    });

    const parties = Array.from(partySeats.values()).map(({ party, seats }) => ({
      id: party.id,
      name: party.name,
      logoUrl: party.logoUrl,
      seats,
    }));

    return {
      totalSeats: parties.reduce((sum, p) => sum + p.seats, 0),
      closedConstituencies: closedConstituencies.length,
      parties: parties.sort((a, b) => b.seats - a.seats),
    };
  }
}
```

---

### 4.4 Controller Layer (`src/controllers/`)

**Purpose:** Handle HTTP requests, call services, return responses.

**Example: `auth.controller.ts`**
```typescript
import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { asyncHandler } from '../utils/asyncHandler';

const authService = new AuthService();

export class AuthController {
  register = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const user = await authService.registerUser(req.body);

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: { user },
    });
  });

  loginUser = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { nationalId, password } = req.body;
    const result = await authService.loginUser(nationalId, password);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: result,
    });
  });

  loginAdmin = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { username, password } = req.body;
    const result = await authService.loginAdmin(username, password);

    res.status(200).json({
      success: true,
      message: 'Admin login successful',
      data: result,
    });
  });

  getMe = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    res.status(200).json({
      success: true,
      data: { user: req.user },
    });
  });
}
```

**Example: `vote.controller.ts`**
```typescript
import { Request, Response, NextFunction } from 'express';
import { VoteService } from '../services/vote.service';
import { asyncHandler } from '../utils/asyncHandler';

const voteService = new VoteService();

export class VoteController {
  castVote = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { candidateId } = req.body;
    const userId = req.user!.userId;
    const constituencyId = req.user!.constituencyId;

    const vote = await voteService.castVote(userId, candidateId, constituencyId);

    res.status(200).json({
      success: true,
      message: 'Vote recorded successfully',
      data: { vote },
    });
  });

  getMyVote = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user!.userId;
    const vote = await voteService.getUserVote(userId);

    res.status(200).json({
      success: true,
      data: { vote },
    });
  });

  removeVote = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user!.userId;
    const constituencyId = req.user!.constituencyId;

    const result = await voteService.removeVote(userId, constituencyId);

    res.status(200).json({
      success: true,
      message: result.message,
    });
  });
}
```

---

### 4.5 Middleware Layer (`src/middlewares/`)

**Purpose:** Request validation, authentication, error handling.

**`auth.middleware.ts`**
```typescript
import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt.utils';
import { AppError } from '../utils/appError';

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('No token provided', 401));
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    return next(new AppError('Invalid or expired token', 401));
  }
};

export const requireRole = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError('Unauthorized', 401));
    }

    if (!roles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action', 403));
    }

    next();
  };
};

export const requireAdmin = requireRole('ADMIN');
export const requireEC = requireRole('EC');
export const requireVoter = requireRole('VOTER');
```

**`upload.middleware.ts`**
```typescript
import multer from 'multer';
import { AppError } from '../utils/appError';

const storage = multer.memoryStorage();

const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new AppError('Only image files are allowed', 400));
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});
```

**`errorHandler.middleware.ts`**
```typescript
import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/appError';

export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: err.message,
      ...(err.details && { details: err.details }),
    });
  }

  // Prisma errors
  if (err.name === 'PrismaClientKnownRequestError') {
    return res.status(400).json({
      success: false,
      error: 'Database operation failed',
      details: err.message,
    });
  }

  // Default error
  console.error('Unhandled Error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
  });
};
```

**`validators/auth.validator.ts`**
```typescript
import { body, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/appError';

export const validateRegistration = [
  body('nationalId')
    .isLength({ min: 13, max: 13 })
    .withMessage('National ID must be exactly 13 digits')
    .isNumeric()
    .withMessage('National ID must contain only numbers'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('firstName').notEmpty().withMessage('First name is required'),
  body('lastName').notEmpty().withMessage('Last name is required'),
  body('constituencyId').isInt().withMessage('Valid constituency ID is required'),
  
  (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError('Validation failed', 400, errors.array());
    }
    next();
  },
];
```

---

### 4.6 Routes Layer (`src/routes/`)

**Purpose:** Define API endpoints and connect to controllers.

**`auth.routes.ts`**
```typescript
import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { validateRegistration } from '../middlewares/validators/auth.validator';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();
const authController = new AuthController();

router.post('/register', validateRegistration, authController.register);
router.post('/login', authController.loginUser);
router.post('/admin/login', authController.loginAdmin);
router.get('/me', authenticate, authController.getMe);

export default router;
```

**`vote.routes.ts`**
```typescript
import { Router } from 'express';
import { VoteController } from '../controllers/vote.controller';
import { authenticate, requireVoter } from '../middlewares/auth.middleware';

const router = Router();
const voteController = new VoteController();

router.use(authenticate); // All routes require authentication

router.get('/candidates', voteController.getCandidates);
router.get('/my-vote', voteController.getMyVote);
router.post('/vote', requireVoter, voteController.castVote);
router.delete('/vote', requireVoter, voteController.removeVote);

export default router;
```

**`ec.routes.ts`**
```typescript
import { Router } from 'express';
import { ECController } from '../controllers/ec.controller';
import { authenticate, requireEC } from '../middlewares/auth.middleware';
import { upload } from '../middlewares/upload.middleware';

const router = Router();
const ecController = new ECController();

router.use(authenticate, requireEC); // All routes require EC role

router.post('/parties', upload.single('logo'), ecController.createParty);
router.get('/parties', ecController.listParties);

router.post('/candidates', upload.single('image'), ecController.createCandidate);
router.get('/constituencies/:id/candidates', ecController.getConstituencyCandidates);

router.patch('/constituencies/:id/close', ecController.closeConstituency);
router.patch('/constituencies/:id/open', ecController.openConstituency);

export default router;
```

**`public.routes.ts`**
```typescript
import { Router } from 'express';
import { PublicController } from '../controllers/public.controller';

const router = Router();
const publicController = new PublicController();

router.get('/constituencies', publicController.listConstituencies);
router.get('/constituencies/:id/results', publicController.getConstituencyResults);
router.get('/parties', publicController.listParties);
router.get('/parties/:id', publicController.getPartyDetails);
router.get('/parties/overview', publicController.getPartyOverview);

export default router;
```

**`admin.routes.ts`**
```typescript
import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller';
import { authenticate, requireAdmin } from '../middlewares/auth.middleware';

const router = Router();
const adminController = new AdminController();

router.use(authenticate, requireAdmin); // All routes require admin

router.post('/constituencies', adminController.createConstituency);
router.get('/constituencies', adminController.listConstituencies);
router.get('/users', adminController.searchUsers);
router.patch('/users/:nationalId/promote', adminController.promoteToEC);

export default router;
```

**`index.ts` - Main Router**
```typescript
import { Router } from 'express';
import authRoutes from './auth.routes';
import adminRoutes from './admin.routes';
import ecRoutes from './ec.routes';
import voteRoutes from './vote.routes';
import publicRoutes from './public.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/ec', ecRoutes);
router.use('/election', voteRoutes);
router.use('/public', publicRoutes);

export default router;
```

---

### 4.7 Utils Layer (`src/utils/`)

**Purpose:** Reusable helper functions.

**`appError.ts`**
```typescript
export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number = 500,
    public details?: any
  ) {
    super(message);
    this.name = 'AppError';
    Error.captureStackTrace(this, this.constructor);
  }
}
```

**`asyncHandler.ts`**
```typescript
import { Request, Response, NextFunction } from 'express';

export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
```

**`jwt.ts`**
```typescript
import jwt from 'jsonwebtoken';
import { config } from '../config/env';

interface TokenPayload {
  userId?: string;
  adminId?: number;
  role: string;
  constituencyId?: number;
}

export const generateToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
};

export const verifyToken = (token: string): TokenPayload => {
  return jwt.verify(token, config.jwt.secret) as TokenPayload;
};
```

**`upload.utils.ts`**
```typescript
import { supabase } from '../config/supabase';
import { AppError } from './appError';

export const uploadToSupabase = async (
  file: Express.Multer.File,
  folder: 'parties' | 'candidates'
): Promise<string> => {
  const fileName = `${folder}/${Date.now()}-${file.originalname}`;

  const { data, error } = await supabase.storage
    .from('election-assets')
    .upload(fileName, file.buffer, {
      contentType: file.mimetype,
      cacheControl: '3600',
    });

  if (error) {
    throw new AppError('File upload failed', 500, error);
  }

  const { data: publicData } = supabase.storage
    .from('election-assets')
    .getPublicUrl(fileName);

  return publicData.publicUrl;
};
```

**`responseHandler.ts`**
```typescript
export const successResponse = (data: any, message?: string) => ({
  success: true,
  ...(message && { message }),
  data,
});

export const errorResponse = (message: string, details?: any) => ({
  success: false,
  error: message,
  ...(details && { details }),
});
```

---

### 4.8 Types Layer (`src/types/`)

**`express.d.ts`**
```typescript
import { UserRole } from '@prisma/client';

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId?: string;
        adminId?: number;
        role: string;
        constituencyId?: number;
      };
    }
  }
}
```

**`auth.types.ts`**
```typescript
export interface RegisterDTO {
  nationalId: string;
  password: string;
  title: string;
  firstName: string;
  lastName: string;
  address: string;
  constituencyId: number;
}

export interface LoginDTO {
  nationalId: string;
  password: string;
}

export interface AdminLoginDTO {
  username: string;
  password: string;
}
```

---

### 4.9 App Configuration (`src/app.ts`)

```typescript
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import routes from './routes';
import { errorHandler } from './middlewares/errorHandler.middleware';
import { AppError } from './utils/appError';

const app = express();

// Middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api', routes);

// 404 Handler
app.all('*', (req, res, next) => {
  next(new AppError(`Route ${req.originalUrl} not found`, 404));
});

// Global Error Handler
app.use(errorHandler);

export default app;
```

---

### 4.10 Server Entry Point (`src/server.ts`)

```typescript
import './config/env'; // Load and validate environment variables
import app from './app';
import prisma from './config/db';

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
});
```

---

## 5. Implementation Roadmap

### Phase 0: Project Setup ✅
```bash
# Initialize project
npm init -y
npm install typescript ts-node @types/node nodemon --save-dev
npx tsc --init

# Install dependencies
npm install express prisma @prisma/client @supabase/supabase-js
npm install bcryptjs jsonwebtoken multer dotenv cors helmet express-validator
npm install @types/express @types/bcryptjs @types/jsonwebtoken @types/multer @types/cors --save-dev

# Setup Prisma
npx prisma init
# Edit schema.prisma
npx prisma migrate dev --name init
npx prisma generate

# Create seed script
npx prisma db seed
```

### Phase 1: Core Infrastructure ✅
- [x] Setup folder structure
- [x] Create config files (db.ts, supabase.ts, env.ts)
- [x] Create utility classes (AppError, asyncHandler, jwt.utils)
- [x] Create base middlewares (auth, errorHandler)
- [x] Setup types (express.d.ts)

### Phase 2: Authentication Module 🔄
- [ ] Create repositories: UserRepository, AdminRepository
- [ ] Create AuthService
- [ ] Create AuthController
- [ ] Create auth routes
- [ ] Create validation middleware
- [ ] Test registration and login flows

### Phase 3: Admin Module 🔄
- [ ] Create AdminService
- [ ] Create AdminController
- [ ] Create admin routes
- [ ] Implement constituency creation
- [ ] Implement user role promotion
- [ ] Test admin operations

### Phase 4: EC Module 🔄
- [ ] Create PartyRepository, CandidateRepository
- [ ] Create ECService
- [ ] Create ECController
- [ ] Implement party creation with file upload
- [ ] Implement candidate creation
- [ ] Implement constituency status management
- [ ] Test EC workflows

### Phase 5: Voting Module 🔄
- [ ] Create VoteRepository
- [ ] Create VoteService
- [ ] Create VoteController
- [ ] Implement vote casting with upsert
- [ ] Implement vote retrieval
- [ ] Test voting constraints

### Phase 6: Public API Module 🔄
- [ ] Create PublicService
- [ ] Create PublicController
- [ ] Implement constituency listing
- [ ] Implement results viewing (with conditional counts)
- [ ] Implement party overview with seat calculation
- [ ] Test visibility rules

### Phase 7: Testing & Deployment 🔄
- [ ] Unit tests for services
- [ ] Integration tests for API endpoints
- [ ] Security testing
- [ ] Performance testing
- [ ] Deploy to production
- [ ] Monitor and fix bugs

---

## 6. Advantages of This Structure

### 1. **Separation of Concerns**
- Each layer has a single responsibility
- Easy to modify one layer without affecting others

### 2. **Testability**
- Services can be unit tested independently
- Repositories can be mocked for testing
- Controllers can be integration tested

### 3. **Maintainability**
- Clear structure makes onboarding easier
- Bug fixes are localized to specific layers
- Refactoring is safer with defined boundaries

### 4. **Scalability**
- Easy to add new features by following existing patterns
- Can scale layers independently if needed
- Clear dependencies between layers

### 5. **Code Reusability**
- Services can be reused across controllers
- Repositories encapsulate database logic
- Utils provide shared functionality

---

## 7. Development Workflow

### Starting Development
```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your credentials

# Run migrations
npx prisma migrate dev

# Seed database
npx prisma db seed

# Start development server
npm run dev
```

### Scripts in package.json
```json
{
  "scripts": {
    "dev": "nodemon src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "prisma:migrate": "prisma migrate dev",
    "prisma:seed": "prisma db seed",
    "prisma:studio": "prisma studio"
  },
  "prisma": {
    "seed": "ts-node prisma/seed.ts"
  }
}
```

---

## 8. Testing Strategy

### Unit Tests (Jest)
```typescript
// Example: vote.service.spec.ts
import { VoteService } from '../services/vote.service';
import { VoteRepository } from '../repositories/vote.repository';

jest.mock('../repositories/vote.repository');

describe('VoteService', () => {
  let voteService: VoteService;
  let mockVoteRepo: jest.Mocked<VoteRepository>;

  beforeEach(() => {
    mockVoteRepo = new VoteRepository() as jest.Mocked<VoteRepository>;
    voteService = new VoteService();
  });

  it('should prevent voting in closed constituency', async () => {
    // Test implementation
  });
});
```

---

## 9. Deployment Checklist

- [ ] Environment variables configured
- [ ] Database migrations run
- [ ] Seed data populated
- [ ] File upload tested (Supabase)
- [ ] CORS configured for frontend domain
- [ ] Error logging setup
- [ ] Rate limiting enabled
- [ ] SSL/HTTPS enabled
- [ ] Health check endpoint added
- [ ] Documentation updated

---

## 10. API Documentation Example

```markdown
### POST /api/auth/register
Register a new user

**Request:**
```json
{
  "nationalId": "1234567890123",
  "password": "securepass",
  "title": "Mr",
  "firstName": "John",
  "lastName": "Doe",
  "address": "123 Main St",
  "constituencyId": 1
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": {
      "id": "uuid",
      "nationalId": "1234567890123",
      "firstName": "John",
      "lastName": "Doe",
      "role": "VOTER"
    }
  }
}
```
```

This refactored structure provides a clean, maintainable, and scalable foundation for your election system backend! 🎯