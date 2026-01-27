# API Migration Guide - GET/POST Only

## Quick Summary

**Before**: RESTful API with 5 HTTP methods (GET, POST, PUT, PATCH, DELETE)
**After**: Simplified API with only 2 HTTP methods (GET, POST)

All operations are now action-based within these 2 methods.

## Endpoint Changes

### Authentication Routes

| Old | New |
|-----|-----|
| `POST /auth/register` | `POST /auth {action: "register", ...}` |
| `POST /auth/login` | `POST /auth {action: "login", ...}` |
| `POST /auth/admin/login` | `POST /auth {action: "admin-login", ...}` |

### Voting Routes

| Old | New |
|-----|-----|
| `GET /election/candidates` | `GET /election/vote?action=list` |
| `GET /election/my-vote` | `GET /election/vote?action=get` |
| `POST /election/vote` | `POST /election/vote {action: "cast", candidateId}` |
| `DELETE /election/vote` | `POST /election/vote {action: "remove"}` |

### Admin Routes

| Old | New |
|-----|-----|
| `GET /admin/users` | `GET /admin?action=list-users&page=1&limit=10` |
| `GET /admin/constituencies` | `GET /admin?action=constituencies` |
| `PATCH /admin/constituencies/:id/close` | `POST /admin {action: "close-constituency", constituencyId}` |
| `PATCH /admin/constituencies/:id/open` | `POST /admin {action: "open-constituency", constituencyId}` |
| `GET /admin/constituencies/:id/results` | `GET /admin?action=results&constituencyId=1` |

### Public Routes

| Old | New |
|-----|-----|
| `GET /public/constituencies` | `GET /public?action=constituencies` |
| `GET /public/constituencies/:id/candidates` | `GET /public?action=candidates&constituencyId=1` |
| `GET /public/results` | `GET /public?action=results` |

### EC Routes

| Old | New |
|-----|-----|
| `POST /ec/parties` | `POST /ec {action: "create-party", name, policy}` |
| `GET /ec/parties` | `GET /ec?action=parties` |
| `POST /ec/candidates` | `POST /ec {action: "create-candidate", ...}` |
| `GET /ec/constituencies/:id/candidates` | `GET /ec?action=candidates&constituencyId=1` |
| `PATCH /ec/constituencies/:id/close` | `POST /ec {action: "close-constituency", constituencyId}` |
| `PATCH /ec/constituencies/:id/open` | `POST /ec {action: "open-constituency", constituencyId}` |

## Request/Response Examples

### Example 1: Register User

**Before:**
```bash
POST /auth/register HTTP/1.1
Host: localhost:3000
Content-Type: application/json

{
  "nationalId": "1234567890123",
  "password": "password123",
  "title": "Mr.",
  "firstName": "John",
  "lastName": "Doe",
  "address": "123 Main St",
  "constituencyId": 1
}
```

**After:**
```bash
POST /auth HTTP/1.1
Host: localhost:3000
Content-Type: application/json

{
  "action": "register",
  "nationalId": "1234567890123",
  "password": "password123",
  "title": "Mr.",
  "firstName": "John",
  "lastName": "Doe",
  "address": "123 Main St",
  "constituencyId": 1
}
```

### Example 2: Cast Vote

**Before:**
```bash
POST /election/vote HTTP/1.1
Host: localhost:3000
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "candidateId": 5
}
```

**After:**
```bash
POST /election/vote HTTP/1.1
Host: localhost:3000
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "action": "cast",
  "candidateId": 5
}
```

### Example 3: Get Candidates

**Before:**
```bash
GET /election/candidates HTTP/1.1
Host: localhost:3000
Authorization: Bearer TOKEN
```

**After:**
```bash
GET /election/vote?action=list HTTP/1.1
Host: localhost:3000
Authorization: Bearer TOKEN
```

### Example 4: List Users (Pagination)

**Before:**
```bash
GET /admin/users?page=1&limit=10 HTTP/1.1
Host: localhost:3000
Authorization: Bearer ADMIN_TOKEN
```

**After:**
```bash
GET /admin?action=list-users&page=1&limit=10 HTTP/1.1
Host: localhost:3000
Authorization: Bearer ADMIN_TOKEN
```

### Example 5: Remove Vote

**Before:**
```bash
DELETE /election/vote HTTP/1.1
Host: localhost:3000
Authorization: Bearer TOKEN
```

**After:**
```bash
POST /election/vote HTTP/1.1
Host: localhost:3000
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "action": "remove"
}
```

## Response Format (Unchanged)

Success:
```json
{
  "success": true,
  "data": { /* result */ },
  "message": "action-name completed successfully"
}
```

Error:
```json
{
  "success": false,
  "error": "Error message"
}
```

## Client Code Changes

### JavaScript/Node.js

**Before:**
```javascript
// Register
await fetch('/auth/register', {
  method: 'POST',
  body: JSON.stringify(userData)
});

// Login
await fetch('/auth/login', {
  method: 'POST',
  body: JSON.stringify({ nationalId, password })
});

// Cast vote
await fetch('/election/vote', {
  method: 'POST',
  body: JSON.stringify({ candidateId })
});

// Remove vote
await fetch('/election/vote', {
  method: 'DELETE'
});

// Get candidates
await fetch('/election/candidates');
```

**After:**
```javascript
// Register
await fetch('/auth', {
  method: 'POST',
  body: JSON.stringify({ action: 'register', ...userData })
});

// Login
await fetch('/auth', {
  method: 'POST',
  body: JSON.stringify({ action: 'login', nationalId, password })
});

// Cast vote
await fetch('/election/vote', {
  method: 'POST',
  body: JSON.stringify({ action: 'cast', candidateId })
});

// Remove vote
await fetch('/election/vote', {
  method: 'POST',
  body: JSON.stringify({ action: 'remove' })
});

// Get candidates
await fetch('/election/vote?action=list');
```

### Python (requests)

**Before:**
```python
# Register
requests.post('/auth/register', json=user_data)

# Cast vote
requests.post('/election/vote', json={'candidateId': 5})

# Remove vote
requests.delete('/election/vote')

# Get candidates
requests.get('/election/candidates')
```

**After:**
```python
# Register
requests.post('/auth', json={'action': 'register', **user_data})

# Cast vote
requests.post('/election/vote', json={'action': 'cast', 'candidateId': 5})

# Remove vote
requests.post('/election/vote', json={'action': 'remove'})

# Get candidates
requests.get('/election/vote?action=list')
```

### cURL

**Before:**
```bash
# Register
curl -X POST http://localhost:3000/auth/register -d '{"nationalId":"...","password":"..."}'

# Cast vote
curl -X POST http://localhost:3000/election/vote -d '{"candidateId":5}'

# Remove vote
curl -X DELETE http://localhost:3000/election/vote

# Get candidates
curl http://localhost:3000/election/candidates
```

**After:**
```bash
# Register
curl -X POST http://localhost:3000/auth -d '{"action":"register","nationalId":"...","password":"..."}'

# Cast vote
curl -X POST http://localhost:3000/election/vote -d '{"action":"cast","candidateId":5}'

# Remove vote
curl -X POST http://localhost:3000/election/vote -d '{"action":"remove"}'

# Get candidates
curl 'http://localhost:3000/election/vote?action=list'
```

## Benefits of the New Approach

| Aspect | GET/POST Only | Traditional REST |
|--------|--------------|-----------------|
| **HTTP Methods** | 2 | 5+ |
| **Firewall Friendly** | ✅ YES | ❌ Some blocks PATCH/DELETE |
| **Mobile Friendly** | ✅ Easy | ⚠️ Complex |
| **Client Complexity** | ✅ Low | ⚠️ Higher |
| **Documentation** | ✅ Clear | ⚠️ More varied |
| **Rate Limiting** | ✅ Simpler | ⚠️ Per-method |
| **Caching** | ✅ GET cacheable | ✅ Same |
| **Semantic Clarity** | ✅ Action-based | ✅ Method-based |

## Backwards Compatibility

The new API is **not backwards compatible**. All clients must update their requests to use the new format.

## Testing

All endpoints have been tested and verified working:
- ✅ Authentication (register, login, admin-login)
- ✅ Voting operations (cast, remove, list, get)
- ✅ Admin operations (users, constituencies, close, open, results)
- ✅ Public operations (constituencies, candidates, results)
- ✅ EC operations (parties, candidates, manage constituencies)

## Deployment Notes

1. **No database changes** - All data structures remain the same
2. **No config changes** - Environment variables unchanged
3. **Full compatibility** - All business logic preserved
4. **Error handling** - Same standardized responses
5. **Authentication** - JWT tokens work the same way

## Support

For questions or issues with the migration, refer to:
- `API_SPEC_GET_POST_ONLY.md` - Complete API specification
- `ARCHITECTURE.md` - System architecture
- `REFACTORING_SUMMARY.md` - Implementation details

## Checklist for Migration

- [ ] Update all API endpoints in client code
- [ ] Change from method-based routing to action-based routing
- [ ] Add action parameter to all requests
- [ ] Update request bodies for POST requests
- [ ] Update query parameters for GET requests
- [ ] Test all endpoints
- [ ] Update API documentation
- [ ] Train team on new API format
- [ ] Deploy new client version
- [ ] Monitor for errors
- [ ] Keep old API documentation for reference
