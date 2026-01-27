# API Testing Guide

## Quick Start

### 1. Start the Server
```bash
npm run dev
```
Server will run on `http://localhost:3000`

### 2. Test Health Check
```bash
curl http://localhost:3000/health
```

---

## Testing Workflow

### Step 1: Admin Login
Get admin token for creating constituencies and promoting users.

```bash
curl -X POST http://localhost:3000/auth/admin/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "1234"
  }'
```

Save the returned `token` as `$ADMIN_TOKEN`

### Step 2: Create More Constituencies (Optional)
```bash
curl -X POST http://localhost:3000/admin/constituencies \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "province": "Bangkok",
    "districtNumber": 4
  }'
```

### Step 3: Register as Voter
Create a test voter account.

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nationalId": "1234567890123",
    "password": "voterpass123",
    "title": "Mr",
    "firstName": "John",
    "lastName": "Voter",
    "address": "123 Voter St",
    "constituencyId": 1
  }'
```

### Step 4: Login as Voter
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "nationalId": "1234567890123",
    "password": "voterpass123"
  }'
```

Save the returned `token` as `$VOTER_TOKEN`

### Step 5: Promote Voter to EC
```bash
curl -X PATCH http://localhost:3000/admin/users/1234567890123/promote \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

### Step 6: Register and Login as EC User
Register another account with different national ID and promote to EC.

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nationalId": "9876543210987",
    "password": "ecpass123",
    "title": "Mrs",
    "firstName": "Jane",
    "lastName": "Election",
    "address": "456 EC Avenue",
    "constituencyId": 1
  }'
```

Then promote and login:
```bash
curl -X PATCH http://localhost:3000/admin/users/9876543210987/promote \
  -H "Authorization: Bearer $ADMIN_TOKEN"

curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "nationalId": "9876543210987",
    "password": "ecpass123"
  }'
```

Save the returned `token` as `$EC_TOKEN`

### Step 7: Create Party (as EC)
```bash
curl -X POST http://localhost:3000/ec/parties \
  -H "Authorization: Bearer $EC_TOKEN" \
  -F "name=Progressive Party" \
  -F "policy=A vision for sustainable development" \
  -F "logo=@/path/to/logo.png"
```

Note: For testing without actual images, you can mock this step or use a simple placeholder image.

Save the returned `partyId` (e.g., `1`)

### Step 8: Create Candidates (as EC)
```bash
curl -X POST http://localhost:3000/ec/candidates \
  -H "Authorization: Bearer $EC_TOKEN" \
  -F "title=Mr" \
  -F "firstName=John" \
  -F "lastName=Smith" \
  -F "number=1" \
  -F "partyId=1" \
  -F "constituencyId=1" \
  -F "image=@/path/to/photo.png"
```

Create more candidates:
```bash
curl -X POST http://localhost:3000/ec/candidates \
  -H "Authorization: Bearer $EC_TOKEN" \
  -F "title=Ms" \
  -F "firstName=Sarah" \
  -F "lastName=Johnson" \
  -F "number=2" \
  -F "partyId=1" \
  -F "constituencyId=1" \
  -F "image=@/path/to/photo2.png"
```

### Step 9: View Candidates (as Voter)
```bash
curl http://localhost:3000/election/candidates \
  -H "Authorization: Bearer $VOTER_TOKEN"
```

### Step 10: Cast Vote (as Voter)
```bash
curl -X POST http://localhost:3000/election/vote \
  -H "Authorization: Bearer $VOTER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "candidateId": 1
  }'
```

### Step 11: Check Current Vote
```bash
curl http://localhost:3000/election/my-vote \
  -H "Authorization: Bearer $VOTER_TOKEN"
```

### Step 12: Change Vote
```bash
curl -X POST http://localhost:3000/election/vote \
  -H "Authorization: Bearer $VOTER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "candidateId": 2
  }'
```

### Step 13: Close Constituency (as EC)
```bash
curl -X PATCH http://localhost:3000/ec/constituencies/1/close \
  -H "Authorization: Bearer $EC_TOKEN"
```

### Step 14: View Vote Counts (Public)
Now that the constituency is closed, vote counts are visible:

```bash
curl http://localhost:3000/public/constituencies/1/candidates
```

You'll see `_count` field with vote counts.

### Step 15: Try to Vote (Should Fail)
After closing, voting should be blocked:

```bash
curl -X POST http://localhost:3000/election/vote \
  -H "Authorization: Bearer $VOTER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "candidateId": 1
  }'
```

Expected response: `403 Voting is closed in this constituency`

### Step 16: Get Party Overview
```bash
curl http://localhost:3000/public/parties/overview
```

This shows parliament overview with seat distribution.

---

## Using Postman Collection

1. **Import**: Open Postman → File → Import → Select `postman_collection.json`
2. **Set Variables**:
   - Click the environment settings (eye icon)
   - Edit `baseUrl` if not using localhost:3000
   - After each login/auth step, copy the token and paste it into the corresponding variable (`adminToken`, `userToken`, `ecToken`)
3. **Run Requests**: Click each request and hit Send

---

## Error Testing

### Test Missing Fields
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nationalId": "1234567890123"
  }'
```
Expected: `400 All fields are required`

### Test Invalid National ID
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nationalId": "123456789",
    "password": "pass",
    "title": "Mr",
    "firstName": "John",
    "lastName": "Doe",
    "address": "St",
    "constituencyId": 1
  }'
```
Expected: `400 National ID must be exactly 13 digits`

### Test Unauthorized Access
```bash
curl http://localhost:3000/admin/constituencies
```
Expected: `401 Access denied. No token provided`

### Test Invalid Token
```bash
curl http://localhost:3000/admin/constituencies \
  -H "Authorization: Bearer invalid_token"
```
Expected: `401 Invalid token`

### Test Cross-Constituency Voting
Try to vote for a candidate from a different constituency:
```bash
# Candidate is in constituency 2, voter is in constituency 1
curl -X POST http://localhost:3000/election/vote \
  -H "Authorization: Bearer $VOTER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "candidateId": 5
  }'
```
Expected: `403 Candidate not in your constituency`

---

## Database Verification

To verify data in the database:

```bash
# Check admins
SELECT * FROM "Admin";

# Check users
SELECT * FROM "User";

# Check parties
SELECT * FROM "Party";

# Check candidates
SELECT * FROM "Candidate";

# Check votes with candidate info
SELECT v.*, c."firstName" as candidate_first_name 
FROM "Vote" v
JOIN "Candidate" c ON v."candidateId" = c.id;
```

---

## Useful Commands

### Reset Database (careful!)
```bash
npx prisma migrate reset
npm run seed
```

### Generate fresh migration
```bash
npx prisma migrate dev --name <migration_name>
```

### View Prisma Studio (GUI)
```bash
npx prisma studio
```
Opens at `http://localhost:5555`

---

## Notes

- All timestamps are in UTC ISO 8601 format
- Tokens expire after 24 hours
- Vote changes use the `upsert` pattern (create if not exists, update if exists)
- Once a constituency is closed, vote counts become visible publicly
- EC users cannot vote (only VOTER role can vote)
- Candidate numbers must be unique within a constituency
- Party names must be unique globally
