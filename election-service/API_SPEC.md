# Election System API Specification

## Base URL
```
http://localhost:3000
```

## Authentication
All protected endpoints require a JWT token in the `Authorization` header:
```
Authorization: Bearer <jwt_token>
```

---

## 1. Authentication Endpoints

### POST /auth/admin/login
Authenticate as System Admin.

**Request Body:**
```json
{
  "username": "admin",
  "password": "1234"
}
```

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "admin": {
    "id": 1,
    "username": "admin"
  }
}
```

**Errors:**
- `400`: Missing username or password
- `401`: Invalid credentials

---

### POST /auth/register
Register a new user (Voter).

**Request Body:**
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

**Response (201):**
```json
{
  "message": "Registration successful",
  "userId": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Errors:**
- `400`: National ID must be exactly 13 digits / Constituency not found / National ID already registered
- `400`: Missing required fields

---

### POST /auth/login
Authenticate as User (Voter/EC).

**Request Body:**
```json
{
  "nationalId": "1234567890123",
  "password": "securepass"
}
```

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "nationalId": "1234567890123",
    "title": "Mr",
    "firstName": "John",
    "lastName": "Doe",
    "role": "VOTER",
    "constituencyId": 1
  }
}
```

**Errors:**
- `400`: Missing nationalId or password
- `401`: Invalid credentials

---

### GET /auth/me
Get current authenticated user information.

**Headers:**
```
Authorization: Bearer <user_token>
```

**Response (200):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "nationalId": "1234567890123",
  "title": "Mr",
  "firstName": "John",
  "lastName": "Doe",
  "address": "123 Main St, Bangkok",
  "role": "VOTER",
  "constituency": {
    "id": 1,
    "province": "Bangkok",
    "districtNumber": 1,
    "isClosed": false
  }
}
```

**Errors:**
- `401`: Not authenticated
- `404`: User not found

---

## 2. Admin Endpoints

### POST /admin/constituencies
Create a new constituency. **Admin only.**

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Request Body:**
```json
{
  "province": "Bangkok",
  "districtNumber": 3
}
```

**Response (201):**
```json
{
  "id": 4,
  "province": "Bangkok",
  "districtNumber": 3,
  "isClosed": false
}
```

**Errors:**
- `400`: Constituency already exists for this province and district
- `401`: No token provided
- `403`: Admin privileges required

---

### GET /admin/constituencies
List all constituencies. **Admin only.**

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Response (200):**
```json
[
  {
    "id": 1,
    "province": "Bangkok",
    "districtNumber": 1,
    "isClosed": false
  },
  {
    "id": 2,
    "province": "Bangkok",
    "districtNumber": 2,
    "isClosed": false
  }
]
```

---

### GET /admin/users
List users (with optional search). **Admin only.**

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Query Parameters:**
- `nationalId` (optional): Search by national ID

**Response (200):**
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "nationalId": "1234567890123",
    "title": "Mr",
    "firstName": "John",
    "lastName": "Doe",
    "address": "123 Main St, Bangkok",
    "role": "VOTER",
    "constituencyId": 1,
    "constituency": {...},
    "createdAt": "2026-01-26T10:00:00Z"
  }
]
```

---

### PATCH /admin/users/:nationalId/promote
Promote user from VOTER to EC. **Admin only.**

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Response (200):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "nationalId": "1234567890123",
  "title": "Mr",
  "firstName": "John",
  "lastName": "Doe",
  "role": "EC",
  "constituencyId": 1
}
```

**Errors:**
- `404`: User not found
- `400`: User is already an EC member

---

## 3. Election Commission (EC) Endpoints

### POST /ec/parties
Create a new political party. **EC only.**

**Headers:**
```
Authorization: Bearer <ec_token>
Content-Type: multipart/form-data
```

**Form Data:**
- `name` (string): Party name
- `policy` (string): Party policy/platform
- `logo` (file): Logo image (jpg/png)

**Response (201):**
```json
{
  "id": 1,
  "name": "Progressive Party",
  "logoUrl": "https://storage.example.com/parties/1706251200000-logo.png",
  "policy": "Our vision for the future...",
  "createdAt": "2026-01-26T10:00:00Z"
}
```

**Errors:**
- `400`: All fields required / Name already exists / Logo must be an image
- `403`: EC privileges required

---

### GET /ec/parties
List all parties. **EC only.**

**Headers:**
```
Authorization: Bearer <ec_token>
```

**Response (200):**
```json
[
  {
    "id": 1,
    "name": "Progressive Party",
    "logoUrl": "https://storage.example.com/parties/1706251200000-logo.png",
    "policy": "Our vision for the future...",
    "createdAt": "2026-01-26T10:00:00Z"
  }
]
```

---

### POST /ec/candidates
Create a new candidate. **EC only.**

**Headers:**
```
Authorization: Bearer <ec_token>
Content-Type: multipart/form-data
```

**Form Data:**
- `title` (string): Title (Mr, Mrs, Dr, etc.)
- `firstName` (string): First name
- `lastName` (string): Last name
- `number` (number): Candidate number (unique per constituency)
- `partyId` (number): Party ID
- `constituencyId` (number): Constituency ID
- `image` (file): Candidate photo (jpg/png)

**Response (201):**
```json
{
  "id": 1,
  "title": "Mr",
  "firstName": "John",
  "lastName": "Smith",
  "number": 1,
  "imageUrl": "https://storage.example.com/candidates/1706251200000-photo.png",
  "partyId": 1,
  "constituencyId": 1,
  "party": {
    "id": 1,
    "name": "Progressive Party",
    "logoUrl": "https://...",
    "policy": "..."
  },
  "constituency": {...},
  "createdAt": "2026-01-26T10:00:00Z"
}
```

**Errors:**
- `400`: All fields required / Party not found / Constituency not found / Candidate number already exists
- `400`: Image must be an image file
- `403`: EC privileges required

---

### GET /ec/constituencies/:id/candidates
List candidates in a constituency. **EC only.**

**Headers:**
```
Authorization: Bearer <ec_token>
```

**Response (200):**
```json
[
  {
    "id": 1,
    "title": "Mr",
    "firstName": "John",
    "lastName": "Smith",
    "number": 1,
    "imageUrl": "https://...",
    "partyId": 1,
    "constituencyId": 1,
    "party": {...},
    "createdAt": "2026-01-26T10:00:00Z"
  }
]
```

---

### PATCH /ec/constituencies/:id/close
Close a constituency (stop voting). **EC only.**

**Headers:**
```
Authorization: Bearer <ec_token>
```

**Response (200):**
```json
{
  "id": 1,
  "province": "Bangkok",
  "districtNumber": 1,
  "isClosed": true
}
```

**Errors:**
- `404`: Constituency not found

---

### PATCH /ec/constituencies/:id/open
Open a constituency (allow voting). **EC only.**

**Headers:**
```
Authorization: Bearer <ec_token>
```

**Response (200):**
```json
{
  "id": 1,
  "province": "Bangkok",
  "districtNumber": 1,
  "isClosed": false
}
```

---

## 4. Voting Endpoints

### GET /election/candidates
Get candidates for current user's constituency. **Authenticated users.**

**Headers:**
```
Authorization: Bearer <user_token>
```

**Response (200):**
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
      "policy": "..."
    }
  }
]
```

---

### GET /election/my-vote
Get current user's vote. **Authenticated users.**

**Headers:**
```
Authorization: Bearer <user_token>
```

**Response (200):**
```json
{
  "id": "vote-uuid",
  "userId": "user-uuid",
  "candidateId": 1,
  "candidate": {
    "id": 1,
    "title": "Mr",
    "firstName": "John",
    "lastName": "Smith",
    "party": {...}
  },
  "createdAt": "2026-01-26T10:00:00Z",
  "updatedAt": "2026-01-26T10:00:00Z"
}
```

**Response (200 - No vote cast):**
```json
null
```

---

### POST /election/vote
Cast or change vote. **Voters only (role = VOTER).**

**Headers:**
```
Authorization: Bearer <voter_token>
```

**Request Body:**
```json
{
  "candidateId": 1
}
```

**Response (200):**
```json
{
  "message": "Vote recorded successfully",
  "vote": {
    "id": "vote-uuid",
    "userId": "user-uuid",
    "candidateId": 1,
    "candidate": {...},
    "createdAt": "2026-01-26T10:00:00Z",
    "updatedAt": "2026-01-26T10:00:00Z"
  }
}
```

**Errors:**
- `404`: Candidate not found
- `403`: Voting is closed in this constituency / Candidate not in your constituency
- `403`: Only voters can perform this action

---

### DELETE /election/vote
Delete/cancel vote. **Voters only.**

**Headers:**
```
Authorization: Bearer <voter_token>
```

**Response (200):**
```json
{
  "message": "Vote removed successfully"
}
```

**Errors:**
- `404`: No vote found to delete
- `403`: Cannot delete vote. Voting is closed in this constituency

---

## 5. Public Endpoints (No Auth Required)

### GET /public/constituencies
List all constituencies.

**Response (200):**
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

---

### GET /public/constituencies/:id
Get constituency details.

**Response (200):**
```json
{
  "id": 1,
  "province": "Bangkok",
  "districtNumber": 1,
  "isClosed": false
}
```

**Errors:**
- `404`: Constituency not found

---

### GET /public/constituencies/:id/candidates
Get candidates and vote counts (if closed).

**Response (200 - When OPEN):**
```json
[
  {
    "id": 1,
    "title": "Mr",
    "firstName": "John",
    "lastName": "Smith",
    "number": 1,
    "imageUrl": "https://...",
    "party": {...}
  }
]
```

**Response (200 - When CLOSED):**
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

---

### GET /public/parties
List all parties (basic info).

**Response (200):**
```json
[
  {
    "id": 1,
    "name": "Progressive Party",
    "logoUrl": "https://..."
  }
]
```

---

### GET /public/parties/:id
Get party details with all candidates.

**Response (200):**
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
      "imageUrl": "https://...",
      "constituency": {
        "province": "Bangkok",
        "districtNumber": 1
      }
    }
  ]
}
```

**Errors:**
- `404`: Party not found

---

### GET /public/parties/overview
Get party seat distribution (parliament overview).

**Response (200):**
```json
{
  "totalSeats": 3,
  "closedConstituencies": 3,
  "parties": [
    {
      "id": 1,
      "name": "Progressive Party",
      "logoUrl": "https://...",
      "seats": 2
    },
    {
      "id": 2,
      "name": "Conservative Party",
      "logoUrl": "https://...",
      "seats": 1
    }
  ]
}
```

---

### GET /health
Health check endpoint.

**Response (200):**
```json
{
  "status": "ok",
  "timestamp": "2026-01-26T15:45:00.000Z"
}
```

---

## Error Response Format

All errors follow this format:

```json
{
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": {}
}
```

### Common HTTP Status Codes:
- `200`: Success
- `201`: Created
- `400`: Bad Request
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not Found
- `500`: Internal Server Error

---

## Notes

1. **Timestamps**: All timestamps are in ISO 8601 format (UTC)
2. **UUIDs**: User IDs and vote IDs are UUIDs (v4)
3. **Numeric IDs**: Constituency, Party, and Candidate IDs are auto-incremented integers
4. **Role-based Access**: 
   - ADMIN: System administration
   - EC: Election commission operations
   - VOTER: Voting operations (default role for new users)
5. **Vote Changes**: Users can change their vote by posting to `/election/vote` with a new candidateId
6. **Constituency Status**: When `isClosed = true`, voting is disabled and vote counts are visible
7. **File Uploads**: Logo and image files are stored in Supabase Storage and public URLs are returned
