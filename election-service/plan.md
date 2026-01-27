# Election System Backend - Implementation Plan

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
// "God Mode". Managed manually via database seed or specific admin routes.
// NOT for normal election duties. Only for system setup (Constituencies, Promoting EC).
model Admin {
  id        Int      @id @default(autoincrement())
  username  String   @unique
  password  String   // Hashed
  createdAt DateTime @default(now())
}

// 2. User (Voters & EC Staff)
// The "Citizens". Everyone registers here with National ID.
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
  vote           Vote?        // One-to-One: A user has one active vote
  
  createdAt      DateTime     @default(now())
}

// 3. Constituency (เขตเลือกตั้ง)
model Constituency {
  id             Int         @id @default(autoincrement())
  province       String
  districtNumber Int
  isClosed       Boolean     @default(false) // True = Box Closed, Counting starts
  
  // Relations
  candidates     Candidate[]
  users          User[]

  @@unique([province, districtNumber])
}

// 4. Party (พรรคการเมือง)
model Party {
  id         Int         @id @default(autoincrement())
  name       String      @unique
  logoUrl    String      // Public URL from Supabase
  policy     String      @db.Text
  
  candidates Candidate[]
  
  createdAt  DateTime    @default(now())
}

// 5. Candidate (ผู้สมัคร)
// Note: Candidates inherit policy from their Party - no personal policy field
model Candidate {
  id             Int          @id @default(autoincrement())
  title          String       // Mr, Mrs, Ms, Dr, etc.
  firstName      String
  lastName       String
  number         Int          // Candidate Number (unique within constituency)
  imageUrl       String       // Public URL from Supabase
  
  // Relations
  partyId        Int
  party          Party        @relation(fields: [partyId], references: [id])
  constituencyId Int
  constituency   Constituency @relation(fields: [constituencyId], references: [id])
  votes          Vote[]
  
  createdAt      DateTime     @default(now())
  
  @@unique([constituencyId, number]) // Candidate number must be unique per constituency
}

// 6. Vote (ผลคะแนน)
model Vote {
  id          String    @id @default(uuid())
  
  userId      String    @unique
  user        User      @relation(fields: [userId], references: [id])
  
  candidateId Int
  candidate   Candidate @relation(fields: [candidateId], references: [id])
  
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt // Tracks when the vote was last changed
}
```

---

## 3. Implementation Roadmap

### Phase 0: Infrastructure & Config
- [ ] Initialize Node.js + TypeScript project
  ```bash
  npm init -y
  npm install typescript ts-node @types/node --save-dev
  npx tsc --init
  ```

- [ ] Install Core Dependencies:
  ```bash
  npm install express prisma @prisma/client @supabase/supabase-js dotenv cors
  npm install @types/express @types/cors --save-dev
  ```

- [ ] Install Auth/Utils Dependencies:
  ```bash
  npm install bcryptjs jsonwebtoken multer
  npm install @types/bcryptjs @types/jsonwebtoken @types/multer --save-dev
  ```

- [ ] Setup Supabase:
  - [ ] Create Project on Supabase
  - [ ] Create Storage Bucket: `election-assets`
  - [ ] Set Bucket Policy: Public Read, Authenticated Upload
  - [ ] Get API credentials and add to `.env`

- [ ] Setup Database:
  - [ ] Create `.env` file:
    ```env
    DATABASE_URL="postgresql://user:password@localhost:5432/election_db"
    SUPABASE_URL="your-supabase-url"
    SUPABASE_KEY="your-supabase-key"
    JWT_SECRET="your-secret-key"
    ```
  - [ ] Define `schema.prisma` (use schema above)
  - [ ] Run `npx prisma migrate dev --name init`
  - [ ] Run `npx prisma generate`

- [ ] Create Seed Script (`prisma/seed.ts`):
  ```typescript
  import { PrismaClient } from '@prisma/client';
  import bcrypt from 'bcryptjs';
  
  const prisma = new PrismaClient();
  
  async function main() {
    // Create default admin
    const hashedPassword = await bcrypt.hash('1234', 10);
    await prisma.admin.create({
      data: {
        username: 'admin',
        password: hashedPassword,
      },
    });
    
    console.log('Seed completed: Admin user created');
  }
  
  main()
    .catch((e) => console.error(e))
    .finally(() => prisma.$disconnect());
  ```
  - [ ] Add to `package.json`:
    ```json
    "prisma": {
      "seed": "ts-node prisma/seed.ts"
    }
    ```
  - [ ] Run `npx prisma db seed`

---

### Phase 1: System Admin Module
**Target:** The IT Admin who sets up the election infrastructure.

**Middleware Required:**
- [ ] Create `authAdminMiddleware.ts`: Verify JWT with admin credentials

**Routes:**

- [ ] **POST /auth/admin/login**
  - **Input:** `{ username, password }`
  - **Logic:** 
    - Check credentials against `Admin` table
    - Hash comparison with bcrypt
    - Generate JWT with payload: `{ adminId, role: 'ADMIN' }`
  - **Output:** `{ token, admin: { id, username } }`

- [ ] **POST /admin/constituencies**
  - **Auth:** Admin JWT required
  - **Input:** `{ province, districtNumber }`
  - **Logic:** Create new constituency
  - **Validation:** Unique constraint on [province, districtNumber]
  - **Output:** Created constituency object

- [ ] **GET /admin/constituencies**
  - **Auth:** Admin JWT required
  - **Logic:** List all constituencies
  - **Output:** Array of constituencies

- [ ] **GET /admin/users**
  - **Auth:** Admin JWT required
  - **Query Params:** `?nationalId=xxxxx` (optional search)
  - **Logic:** Search users by National ID or list all
  - **Output:** Array of users with their roles

- [ ] **PATCH /admin/users/:nationalId/promote**
  - **Auth:** Admin JWT required
  - **Logic:** 
    - Find user by nationalId
    - Update role from `VOTER` to `EC`
  - **Validation:** User must exist and currently be a VOTER
  - **Output:** Updated user object

---

### Phase 2: User Authentication (Voter/EC)
**Target:** The General Public - all citizens register here.

**Routes:**

- [ ] **POST /auth/register**
  - **Input:** 
    ```json
    {
      "nationalId": "1234567890123",
      "password": "securepass",
      "title": "Mr",
      "firstName": "John",
      "lastName": "Doe",
      "address": "123 Main St, Bangkok",
      "constituencyId": 1
    }
    ```
  - **Logic:**
    - Validate nationalId (13 digits, unique)
    - Hash password with bcrypt
    - Default role: `VOTER`
    - Create user in database
  - **Validation:**
    - National ID must be exactly 13 digits
    - Constituency must exist
    - National ID must be unique
  - **Output:** `{ message: "Registration successful", userId }`

- [ ] **POST /auth/login**
  - **Input:** `{ nationalId, password }`
  - **Logic:**
    - Find user in `User` table
    - Verify password with bcrypt
    - Generate JWT with payload: `{ userId, role, constituencyId }`
  - **Output:** 
    ```json
    {
      "token": "jwt-token",
      "user": {
        "id": "uuid",
        "nationalId": "1234567890123",
        "title": "Mr",
        "firstName": "John",
        "lastName": "Doe",
        "role": "VOTER",
        "constituencyId": 1
      }
    }
    ```

- [ ] **GET /auth/me**
  - **Auth:** User JWT required
  - **Logic:** Return current user info from JWT payload
  - **Output:** User object with constituency details

**Middleware Required:**
- [ ] Create `authUserMiddleware.ts`: Verify User JWT and attach `req.user`

---

### Phase 3: Election Commission (EC) Module
**Target:** Election staff managing parties and candidates.

**Middleware Required:**
- [ ] Create `authECMiddleware.ts`: Verify JWT and check `role === 'EC'`

**Helper Function:**
- [ ] Create `uploadToSupabase.ts`:
  ```typescript
  async function uploadToSupabase(file: Express.Multer.File, folder: string): Promise<string> {
    // Upload to Supabase Storage
    // Return public URL
  }
  ```

**Routes:**

- [ ] **POST /ec/parties**
  - **Auth:** EC role required
  - **Input:** 
    - Form-data with fields: `name`, `policy`
    - File upload: `logo` (image file)
  - **Logic:**
    1. Upload logo to Supabase `/parties` folder
    2. Get public URL
    3. Create Party in database with logoUrl
  - **Validation:**
    - Name must be unique
    - Logo file must be image type (jpg, png)
    - Policy is required
  - **Output:** Created party object

- [ ] **GET /ec/parties**
  - **Auth:** EC role required
  - **Logic:** List all parties
  - **Output:** Array of parties

- [ ] **POST /ec/candidates**
  - **Auth:** EC role required
  - **Input:**
    - Form-data with fields: `title`, `firstName`, `lastName`, `number`, `partyId`, `constituencyId`
    - File upload: `image` (candidate photo)
  - **Logic:**
    1. Validate that party exists
    2. Validate that constituency exists
    3. Upload image to Supabase `/candidates` folder
    4. Create Candidate in database
  - **Validation:**
    - Party must exist
    - Constituency must exist
    - Candidate number must be unique within constituency
    - Image file must be image type
  - **Output:** Created candidate object with nested party info

- [ ] **GET /ec/constituencies/:id/candidates**
  - **Auth:** EC role required
  - **Logic:** List all candidates in a specific constituency
  - **Output:** Array of candidates with party details

- [ ] **PATCH /ec/constituencies/:id/close**
  - **Auth:** EC role required
  - **Logic:**
    - Find constituency by ID
    - Set `isClosed = true`
  - **Effect:** 
    - Stops all voting in that constituency
    - Reveals vote counts for public viewing
  - **Output:** Updated constituency object

- [ ] **PATCH /ec/constituencies/:id/open**
  - **Auth:** EC role required
  - **Logic:**
    - Find constituency by ID
    - Set `isClosed = false`
  - **Effect:** 
    - Allows voting again (for testing/reopening)
    - Hides vote counts from public
  - **Output:** Updated constituency object

---

### Phase 4: Voting System (Voter)
**Target:** Citizens casting their votes.

**Middleware Required:**
- [ ] Use `authUserMiddleware.ts` (from Phase 2)
- [ ] Create `voterOnlyMiddleware.ts`: Check `role === 'VOTER'` (EC cannot vote)

**Routes:**

- [ ] **GET /election/candidates**
  - **Auth:** User JWT required
  - **Logic:**
    - Filter candidates by `req.user.constituencyId`
    - Include party details (name, logo, policy) via relation
    - Order by candidate number
  - **Output:**
    ```json
    [
      {
        "id": 1,
        "title": "Mr",
        "firstName": "John",
        "lastName": "Smith",
        "number": 1,
        "imageUrl": "https://...",
        "party": {
          "id": 1,
          "name": "Progressive Party",
          "logoUrl": "https://...",
          "policy": "Our vision for the future..."
        }
      }
    ]
    ```

- [ ] **GET /election/my-vote**
  - **Auth:** User JWT required
  - **Logic:**
    - Find vote by `userId`
    - Include candidate and party details
  - **Output:** Vote object with full candidate info, or `null` if not voted yet

- [ ] **POST /election/vote**
  - **Auth:** Voter role required
  - **Input:** `{ candidateId: number }`
  - **Logic:**
    1. Check if constituency is closed: 
       ```typescript
       const candidate = await prisma.candidate.findUnique({
         where: { id: candidateId },
         include: { constituency: true }
       });
       if (candidate.constituency.isClosed) {
         throw new Error("Voting is closed in this constituency");
       }
       ```
    2. Verify candidate belongs to user's constituency
    3. Use `prisma.vote.upsert()` to handle both new vote and vote change:
       ```typescript
       await prisma.vote.upsert({
         where: { userId: req.user.userId },
         create: {
           userId: req.user.userId,
           candidateId: candidateId,
         },
         update: {
           candidateId: candidateId,
         }
       });
       ```
  - **Validation:**
    - Candidate must exist
    - Candidate must be in user's constituency
    - Constituency must not be closed
  - **Output:** `{ message: "Vote recorded successfully", vote: {...} }`

- [ ] **DELETE /election/vote**
  - **Auth:** Voter role required
  - **Logic:**
    - Check constituency is not closed
    - Delete user's vote
  - **Output:** `{ message: "Vote removed successfully" }`

---

### Phase 5: Public Dashboard & Results
**Target:** Unauthenticated public and all users.

**Routes:**

- [ ] **GET /public/constituencies**
  - **Auth:** None required
  - **Logic:** List all constituencies with basic info
  - **Output:**
    ```json
    [
      {
        "id": 1,
        "province": "Bangkok",
        "districtNumber": 1,
        "isClosed": false
      }
    ]
    ```

- [ ] **GET /public/constituencies/:id**
  - **Auth:** None required
  - **Logic:** Get constituency details
  - **Output:** Constituency object

- [ ] **GET /public/constituencies/:id/candidates**
  - **Auth:** None required
  - **Logic:**
    - Find all candidates in constituency
    - Include party details
    - **If `isClosed === false`**: Return candidates WITHOUT vote count
    - **If `isClosed === true`**: Include `_count` of votes via aggregation
  - **Implementation:**
    ```typescript
    const constituency = await prisma.constituency.findUnique({
      where: { id: Number(constituencyId) }
    });
    
    const candidates = await prisma.candidate.findMany({
      where: { constituencyId: Number(constituencyId) },
      include: {
        party: true,
        ...(constituency.isClosed && {
          _count: {
            select: { votes: true }
          }
        })
      },
      orderBy: { number: 'asc' }
    });
    ```
  - **Output (when closed):**
    ```json
    [
      {
        "id": 1,
        "title": "Mr",
        "firstName": "John",
        "lastName": "Smith",
        "number": 1,
        "imageUrl": "https://...",
        "party": {...},
        "_count": {
          "votes": 1250
        }
      }
    ]
    ```
  - **Output (when open):** Same structure but without `_count` field

- [ ] **GET /public/parties**
  - **Auth:** None required
  - **Logic:** List all parties with basic info (no policy in list view)
  - **Output:**
    ```json
    [
      {
        "id": 1,
        "name": "Progressive Party",
        "logoUrl": "https://..."
      }
    ]
    ```

- [ ] **GET /public/parties/:id**
  - **Auth:** None required
  - **Logic:** 
    - Get party details including full policy
    - List all candidates from this party across all constituencies
  - **Output:**
    ```json
    {
      "id": 1,
      "name": "Progressive Party",
      "logoUrl": "https://...",
      "policy": "Our comprehensive vision includes...",
      "candidates": [
        {
          "id": 1,
          "title": "Mr",
          "firstName": "John",
          "lastName": "Smith",
          "number": 1,
          "constituency": {
            "province": "Bangkok",
            "districtNumber": 1
          }
        }
      ]
    }
    ```

- [ ] **GET /public/parties/overview**
  - **Auth:** None required
  - **Purpose:** Show party seat distribution (parliament overview)
  - **Logic:**
    1. Find all closed constituencies
    2. For each closed constituency, find the candidate with most votes (winner)
    3. Group winners by party
    4. Count seats per party
  - **Implementation:**
    ```typescript
    // Get all closed constituencies
    const closedConstituencies = await prisma.constituency.findMany({
      where: { isClosed: true },
      include: {
        candidates: {
          include: {
            party: true,
            _count: {
              select: { votes: true }
            }
          }
        }
      }
    });
    
    // Find winner in each constituency and count by party
    const partySeats = new Map<number, { party: Party, seats: number }>();
    
    closedConstituencies.forEach(constituency => {
      const winner = constituency.candidates.reduce((max, candidate) => 
        candidate._count.votes > max._count.votes ? candidate : max
      );
      
      if (!partySeats.has(winner.partyId)) {
        partySeats.set(winner.partyId, { party: winner.party, seats: 0 });
      }
      partySeats.get(winner.partyId).seats++;
    });
    ```
  - **Output:**
    ```json
    {
      "totalSeats": 15,
      "closedConstituencies": 15,
      "parties": [
        {
          "id": 1,
          "name": "Progressive Party",
          "logoUrl": "https://...",
          "seats": 8
        },
        {
          "id": 2,
          "name": "Conservative Party",
          "logoUrl": "https://...",
          "seats": 7
        }
      ]
    }
    ```

---

### Phase 6: Testing & Quality Assurance

#### Unit Tests
- [ ] **Vote Upsert Logic**
  - Test new vote creation
  - Test vote change (update existing vote)
  - Verify only one vote per user exists

- [ ] **Winner Calculation**
  - Test tie-breaking logic (if needed)
  - Test with various vote distributions

#### Security Tests
- [ ] **Closed Constituency Protection**
  - Try to vote in closed constituency (should fail with 403)
  - Try to change vote in closed constituency (should fail)
  - Verify error message: "Voting is closed"

- [ ] **Score Visibility**
  - Request `/public/constituencies/:id/candidates` for OPEN constituency
  - Verify `_count` field is absent or null
  - Request same endpoint for CLOSED constituency
  - Verify `_count` field contains vote numbers

- [ ] **Role-Based Access**
  - Try EC endpoints with Voter token (should fail with 403)
  - Try Admin endpoints with User token (should fail with 403)
  - Verify EC users cannot vote (should fail)

- [ ] **Cross-Constituency Voting**
  - Try to vote for candidate outside user's constituency (should fail)
  - Verify error message: "Candidate not in your constituency"

#### Integration Tests
- [ ] **Full Voting Flow**
  1. Register user
  2. Login
  3. View candidates
  4. Cast vote
  5. Change vote
  6. Verify final vote is correct

- [ ] **Election Management Flow**
  1. Admin creates constituency
  2. Admin promotes user to EC
  3. EC creates party
  4. EC creates candidates
  5. Voters cast votes
  6. EC closes constituency
  7. Public views results

#### Load Tests (Optional)
- [ ] Test concurrent voting (multiple users voting simultaneously)
- [ ] Test vote change race conditions

---

### Phase 7: Deployment Preparation

- [ ] **Environment Configuration**
  - [ ] Create `.env.production` template
  - [ ] Document required environment variables
  - [ ] Setup separate Supabase project for production

- [ ] **Database Migration**
  - [ ] Ensure all migrations are committed
  - [ ] Create production database seeding strategy
  - [ ] Document rollback procedures

- [ ] **API Documentation**
  - [ ] Create Postman/Thunder Client collection
  - [ ] Document all endpoints with examples
  - [ ] Include authentication flow diagrams

- [ ] **Error Handling**
  - [ ] Implement global error handler middleware
  - [ ] Standardize error response format:
    ```json
    {
      "error": "Error message",
      "code": "ERROR_CODE",
      "details": {}
    }
    ```

- [ ] **Logging**
  - [ ] Add request logging (method, path, status, duration)
  - [ ] Log authentication attempts
  - [ ] Log vote changes with timestamps

- [ ] **Security Hardening**
  - [ ] Implement rate limiting (express-rate-limit)
  - [ ] Add helmet.js for security headers
  - [ ] Sanitize user inputs
  - [ ] Add CORS configuration for production

- [ ] **Deployment Platforms** (Choose one)
  - [ ] **Option A: Railway**
    - Connect GitHub repository
    - Add environment variables
    - Deploy with auto-deploy on push
  - [ ] **Option B: Render**
    - Create web service
    - Configure build command: `npm run build`
    - Configure start command: `npm start`
  - [ ] **Option C: Vercel** (Serverless)
    - Add `vercel.json` configuration
    - Deploy with Vercel CLI

---

## 4. Project Structure

```
election-backend/
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts
│   └── migrations/
├── src/
│   ├── controllers/
│   │   ├── adminController.ts
│   │   ├── authController.ts
│   │   ├── ecController.ts
│   │   ├── voteController.ts
│   │   └── publicController.ts
│   ├── middlewares/
│   │   ├── authAdminMiddleware.ts
│   │   ├── authUserMiddleware.ts
│   │   ├── authECMiddleware.ts
│   │   ├── voterOnlyMiddleware.ts
│   │   └── errorHandler.ts
│   ├── routes/
│   │   ├── adminRoutes.ts
│   │   ├── authRoutes.ts
│   │   ├── ecRoutes.ts
│   │   ├── voteRoutes.ts
│   │   └── publicRoutes.ts
│   ├── utils/
│   │   ├── uploadToSupabase.ts
│   │   ├── jwt.ts
│   │   └── validation.ts
│   ├── types/
│   │   └── express.d.ts
│   └── index.ts
├── .env
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

---

## 5. Git Workflow Strategy

### Branch Strategy
```
main (production)
└── develop (staging)
    ├── feature/admin-module
    ├── feature/ec-module
    ├── feature/voting-system
    └── feature/public-api
```

### Commit Convention
Use conventional commits:
```
feat: Add candidate creation endpoint
fix: Fix vote counting in closed constituencies
docs: Update API documentation
test: Add unit tests for vote upsert
refactor: Improve authentication middleware
```

### Workflow Steps
1. Create feature branch from `develop`
2. Make commits with meaningful messages
3. Push feature branch to remote
4. Create Pull Request to `develop`
5. After testing, merge `develop` → `main`

---

## 6. Success Criteria

### Functionality (60%)
- ✅ All three user types can authenticate
- ✅ Admin can manage constituencies and promote EC
- ✅ EC can create parties and candidates
- ✅ Voters can view candidates and cast/change votes
- ✅ Constituency closing prevents further voting
- ✅ Public can view results with proper visibility rules
- ✅ Party overview correctly calculates seats

### Deployment (10%)
- ✅ Application deployed and accessible via public URL
- ✅ Database properly configured in production
- ✅ Environment variables secured
- ✅ File uploads work in production (Supabase)

### Design (20%)
- *Note: This is frontend responsibility*
- Backend should provide clean, well-structured API responses
- Proper error messages for frontend to display
- RESTful API design principles

### Git Usage (10%)
- ✅ Meaningful commit messages
- ✅ Feature branch workflow
- ✅ Regular commits (not just one final push)
- ✅ Clean commit history

---

## 7. Optional Enhancements

- [ ] **Pagination** for candidate and user lists
- [ ] **Search/Filter** for parties and candidates
- [ ] **Admin Dashboard Stats** (total users, total votes, turnout %)
- [ ] **Vote Verification** endpoint (voter can verify their vote was counted)
- [ ] **Audit Logs** for sensitive operations (role promotion, constituency closing)
- [ ] **Email Notifications** (Supabase Auth integration)
- [ ] **API Rate Limiting** per user/IP
- [ ] **Real-time Updates** (WebSocket for live vote counts)

---

## Notes

- **No Candidate Personal Policy**: Candidates inherit policy from their party. Only parties have policy statements.
- **Winner-Takes-All System**: Each constituency has one winner (most votes), giving their party one seat.
- **Vote Privacy**: Individual votes are anonymous - only aggregated counts are visible.
- **EC Cannot Vote**: Users with EC role cannot cast votes (role separation).
- **Upsert Pattern**: Using Prisma's upsert ensures atomic vote changes without race conditions.