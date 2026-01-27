# Election System API - Unified GET/POST ONLY

## Overview

All API endpoints have been refactored to use **ONLY 2 HTTP Methods**:
- **GET**: For retrieving data (list, search, get)
- **POST**: For all write operations (create, update, delete, execute actions)

This unified approach simplifies API design, client implementation, and reduces complexity while maintaining RESTful principles through action-based operations.

## API Structure

### GET Requests Format
```
GET /resource?action=ACTION&param1=value1&param2=value2
```

**Default action** (if no action specified): `list`

### POST Requests Format
```
POST /resource
{
  "action": "ACTION",
  "param1": "value1",
  "param2": "value2"
}
```

## Authentication Endpoints

### Base URL
```
POST /auth
GET  /auth (requires auth token)
```

### Actions

#### 1. User Registration
```bash
curl -X POST http://localhost:3000/auth \
  -H "Content-Type: application/json" \
  -d '{
    "action": "register",
    "nationalId": "1234567890123",
    "password": "password123",
    "title": "Mr.",
    "firstName": "John",
    "lastName": "Doe",
    "address": "123 Main St",
    "constituencyId": 1
  }'
```

#### 2. User Login
```bash
curl -X POST http://localhost:3000/auth \
  -H "Content-Type: application/json" \
  -d '{
    "action": "login",
    "nationalId": "1234567890123",
    "password": "password123"
  }'
```

#### 3. Admin Login
```bash
curl -X POST http://localhost:3000/auth \
  -H "Content-Type: application/json" \
  -d '{
    "action": "admin-login",
    "username": "admin",
    "password": "1234"
  }'
```

#### 4. Get Current User Info
```bash
curl -X GET http://localhost:3000/auth?action=get \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Voting Endpoints

### Base URL
```
POST /election/vote
GET  /election/vote (requires auth token)
```

### Actions

#### 1. List Candidates in User's Constituency
```bash
curl -X GET http://localhost:3000/election/vote?action=list \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### 2. Get User's Current Vote
```bash
curl -X GET http://localhost:3000/election/vote?action=get \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### 3. Cast or Update Vote
```bash
curl -X POST http://localhost:3000/election/vote \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "action": "cast",
    "candidateId": 1
  }'
```

#### 4. Remove Vote
```bash
curl -X POST http://localhost:3000/election/vote \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "action": "remove"
  }'
```

## Admin Endpoints

### Base URL
```
POST /admin
GET  /admin (requires admin token)
```

### Actions

#### 1. List Users with Pagination
```bash
curl -X GET "http://localhost:3000/admin?action=list-users&page=1&limit=10" \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

#### 2. List All Constituencies
```bash
curl -X GET http://localhost:3000/admin?action=constituencies \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

#### 3. Close Voting in Constituency
```bash
curl -X POST http://localhost:3000/admin \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{
    "action": "close-constituency",
    "constituencyId": 1
  }'
```

#### 4. Open Voting in Constituency
```bash
curl -X POST http://localhost:3000/admin \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{
    "action": "open-constituency",
    "constituencyId": 1
  }'
```

#### 5. Get Results for Constituency
```bash
curl -X GET "http://localhost:3000/admin?action=results&constituencyId=1" \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

## Public Endpoints

### Base URL
```
GET /public
```

### Actions

#### 1. List All Constituencies
```bash
curl -X GET http://localhost:3000/public?action=constituencies
```

#### 2. Get Candidates for Constituency
```bash
curl -X GET "http://localhost:3000/public?action=candidates&constituencyId=1"
```

#### 3. Get Election Results
```bash
curl -X GET http://localhost:3000/public?action=results
```

## Election Commission Endpoints

### Base URL
```
POST /ec
GET  /ec (requires EC token)
```

### Actions

#### 1. Create Party
```bash
curl -X POST http://localhost:3000/ec \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer EC_TOKEN" \
  -d '{
    "action": "create-party",
    "name": "Party Name",
    "policy": "Party Policy Description"
  }'
```

#### 2. List Parties
```bash
curl -X GET http://localhost:3000/ec?action=parties \
  -H "Authorization: Bearer EC_TOKEN"
```

#### 3. Create Candidate
```bash
curl -X POST http://localhost:3000/ec \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer EC_TOKEN" \
  -d '{
    "action": "create-candidate",
    "number": 1,
    "title": "Mr.",
    "firstName": "John",
    "lastName": "Candidate",
    "partyId": 1,
    "constituencyId": 1
  }'
```

#### 4. Get Candidates for Constituency
```bash
curl -X GET "http://localhost:3000/ec?action=candidates&constituencyId=1" \
  -H "Authorization: Bearer EC_TOKEN"
```

#### 5. Close Voting in Constituency
```bash
curl -X POST http://localhost:3000/ec \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer EC_TOKEN" \
  -d '{
    "action": "close-constituency",
    "constituencyId": 1
  }'
```

#### 6. Open Voting in Constituency
```bash
curl -X POST http://localhost:3000/ec \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer EC_TOKEN" \
  -d '{
    "action": "open-constituency",
    "constituencyId": 1
  }'
```

#### 7. Get Election Results
```bash
curl -X GET http://localhost:3000/ec?action=results \
  -H "Authorization: Bearer EC_TOKEN"
```

## Response Format

### Success Response
```json
{
  "success": true,
  "data": { /* operation result */ },
  "message": "action-name completed successfully"
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error description here"
}
```

## Benefits of GET/POST Only Approach

### 1. **Simplified Client Implementation**
- Clients only need to handle 2 HTTP methods
- Action routing happens in request body or query params
- No need for PATCH, PUT, DELETE handling

### 2. **Firewall/Proxy Friendly**
- GET and POST pass through most firewalls
- Some corporate networks restrict other HTTP methods
- Better compatibility with proxies and CDNs

### 3. **Reduced Complexity**
- Single endpoint per resource type
- Clear action semantics in request
- Easier to document and maintain

### 4. **Consistent Routing**
- All operations on a resource go through one route
- Easier to apply middleware (auth, logging, etc.)
- Simpler rate limiting and throttling

### 5. **Better for Mobile/Web Clients**
- Reduced connection overhead
- Can use GET for simple data fetching
- POST for operations with larger payloads

## Implementation Details

### Controller Factory
All controllers use a unified factory pattern (`createActionController`) that:
1. Extracts action from request (POST body or GET query params)
2. Routes to appropriate handler function
3. Handles errors consistently
4. Returns standardized responses

### Supported Actions by Endpoint

#### /auth
- `register` - Create new user account
- `login` - User authentication
- `admin-login` or `admin_login` - Admin authentication
- `get` - Retrieve current user info

#### /election/vote
- `list` - List candidates (default if no action)
- `get` - Get user's vote
- `cast` - Cast or update vote
- `remove` - Remove vote

#### /admin
- `list-users` - Paginated user list
- `constituencies` - All constituencies
- `close-constituency` - Close voting
- `open-constituency` - Open voting
- `results` - Get results

#### /public
- `constituencies` - List constituencies
- `candidates` - Get candidates
- `results` - Get results

#### /ec
- `create-party` - Add new party
- `parties` - List parties
- `create-candidate` - Add candidate
- `candidates` - Get candidates
- `close-constituency` - Close voting
- `open-constituency` - Open voting
- `results` - Get results

## Migration Guide for Clients

### Old API (Multi-method)
```
POST   /auth/register
POST   /auth/login
GET    /election/candidates
PATCH  /admin/constituencies/:id/close
DELETE /election/vote
```

### New API (GET/POST only)
```
POST /auth              {action: "register", ...}
POST /auth              {action: "login", ...}
GET  /election/vote?action=list
POST /admin             {action: "close-constituency", ...}
POST /election/vote     {action: "remove"}
```

## Examples with Node.js/Fetch

### Register User
```javascript
const response = await fetch('http://localhost:3000/auth', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    action: 'register',
    nationalId: '1234567890123',
    password: 'password123',
    title: 'Mr.',
    firstName: 'John',
    lastName: 'Doe',
    address: '123 Main St',
    constituencyId: 1
  })
});
const result = await response.json();
```

### Cast Vote
```javascript
const response = await fetch('http://localhost:3000/election/vote', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    action: 'cast',
    candidateId: 5
  })
});
const result = await response.json();
```

### List Public Constituencies
```javascript
const response = await fetch('http://localhost:3000/public?action=constituencies');
const result = await response.json();
```

## Error Handling

### Invalid Action
```json
{
  "success": false,
  "error": "Unknown action: invalid-action. Available actions: register, login, admin-login, get"
}
```

### Missing Required Fields
```json
{
  "success": false,
  "error": "All fields are required (nationalId, password, title, firstName, lastName, address, constituencyId)"
}
```

### Authentication Error
```json
{
  "success": false,
  "error": "Not authenticated"
}
```

## Testing All Endpoints

Use the provided test script:
```bash
./test_endpoints_new.sh
```

Or use Postman/curl with the examples above.

## Conclusion

The new GET/POST only API provides:
- ✅ Simplified client implementation
- ✅ Better firewall compatibility
- ✅ Consistent action-based routing
- ✅ Standardized error handling
- ✅ Clear, predictable behavior
- ✅ Easier to document and maintain

All functionality is preserved while providing a cleaner, more unified interface.
