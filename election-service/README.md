# Election System Backend API

A TypeScript-based backend for an online election system with role-based access control, secure voting, and real-time vote counting.

## Features

✅ **Three-tier Role System**
- System Admins: Election infrastructure setup
- Election Commission (EC): Party and candidate management
- Voters: Voting operations

✅ **Secure Voting**
- Vote changes allowed until constituency closes
- One vote per user (upsert pattern)
- Vote counts hidden until constituency closes
- Cross-constituency voting prevention

✅ **Admin Controls**
- Create and manage constituencies
- Promote users from Voter to EC
- Search and list all users

✅ **Party & Candidate Management**
- Create parties with policies
- Register candidates with party affiliation
- Upload logos and candidate photos to Supabase Storage
- Candidate number uniqueness per constituency

✅ **Public Results**
- Public access to constituencies and parties
- Vote counts visible only for closed constituencies
- Parliament overview (seat distribution)
- Party details with all candidates

## Tech Stack

| Technology | Purpose |
|------------|---------|
| **Node.js** | Runtime environment |
| **TypeScript** | Type-safe development |
| **Express.js** | Web framework |
| **PostgreSQL** | Primary database |
| **Prisma** | ORM with migrations |
| **JWT** | Authentication tokens |
| **bcryptjs** | Password hashing |
| **Supabase Storage** | File uploads (logos, images) |
| **Multer** | Multipart form handling |

## Installation

### Prerequisites
- Node.js v18+
- PostgreSQL database
- Supabase account (for file storage)

### Setup

1. **Clone the repository**
```bash
cd election-service
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
```bash
cp .env.example .env
```

Edit `.env` with your settings:
```env
DIRECT_URL="postgresql://user:password@host:5432/election_db"
SUPABASE_URL="https://your-project.supabase.co"
SUPABASE_KEY="your-anon-key"
JWT_SECRET="your-secret-key"
PORT=3000
```

4. **Run database migrations**
```bash
npx prisma migrate dev --name init
```

5. **Seed database with initial data**
```bash
npx prisma db seed
```
Creates default admin user:
- Username: `admin`
- Password: `1234`

6. **Start the server**
```bash
npm run dev
```

Server will run on `http://localhost:3000`

## Development

### Build TypeScript
```bash
npm run build
```

### Run compiled version
```bash
npm start
```

### View database in GUI
```bash
npx prisma studio
```
Opens at `http://localhost:5555`

### Reset database (development)
```bash
npx prisma migrate reset
npm run seed
```

## Project Structure

```
election-service/
├── src/
│   ├── controllers/         # Route handlers
│   │   ├── adminController.ts
│   │   ├── authController.ts
│   │   ├── ecController.ts
│   │   ├── publicController.ts
│   │   └── voteController.ts
│   ├── middlewares/         # Auth & error handling
│   │   ├── authAdminMiddleware.ts
│   │   ├── authECMiddleware.ts
│   │   ├── authUserMiddleware.ts
│   │   ├── errorHandler.ts
│   │   └── voterOnlyMiddleware.ts
│   ├── routes/              # Express routes
│   │   ├── adminRoutes.ts
│   │   ├── authRoutes.ts
│   │   ├── ecRoutes.ts
│   │   ├── publicRoutes.ts
│   │   └── voteRoutes.ts
│   ├── types/
│   │   └── express.ts       # Type augmentation
│   ├── utils/
│   │   ├── jwt.ts           # Token generation/verification
│   │   ├── prisma.ts        # DB client
│   │   └── uploadToSupabase.ts
│   └── index.ts             # Server entry point
├── prisma/
│   ├── schema.prisma        # Database schema
│   ├── seed.ts              # Seed script
│   └── migrations/          # Database migrations
├── API_SPEC.md              # Complete API documentation
├── TESTING.md               # Testing guide with examples
├── postman_collection.json  # Postman API collection
├── package.json
├── tsconfig.json
└── .env.example
```

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/admin/login` | Admin login |
| POST | `/auth/register` | Register new voter |
| POST | `/auth/login` | User login |
| GET | `/auth/me` | Get current user |

### Admin (Protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/admin/constituencies` | Create constituency |
| GET | `/admin/constituencies` | List constituencies |
| GET | `/admin/users` | List users |
| PATCH | `/admin/users/:nationalId/promote` | Promote to EC |

### Election Commission (Protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/ec/parties` | Create party |
| GET | `/ec/parties` | List parties |
| POST | `/ec/candidates` | Create candidate |
| GET | `/ec/constituencies/:id/candidates` | List candidates |
| PATCH | `/ec/constituencies/:id/close` | Close voting |
| PATCH | `/ec/constituencies/:id/open` | Open voting |

### Voting (Protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/election/candidates` | Get candidates for user's constituency |
| GET | `/election/my-vote` | Get current user's vote |
| POST | `/election/vote` | Cast/change vote |
| DELETE | `/election/vote` | Cancel vote |

### Public (No Auth)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/public/constituencies` | List constituencies |
| GET | `/public/constituencies/:id` | Get constituency details |
| GET | `/public/constituencies/:id/candidates` | Get candidates with votes (if closed) |
| GET | `/public/parties` | List parties |
| GET | `/public/parties/:id` | Get party details |
| GET | `/public/parties/overview` | Get parliament overview (seats) |
| GET | `/health` | Health check |

## Authentication

### JWT Payload Formats

**Admin Token:**
```json
{
  "adminId": 1,
  "role": "ADMIN"
}
```

**User Token:**
```json
{
  "userId": "uuid",
  "role": "VOTER" | "EC",
  "constituencyId": 1
}
```

### Token Usage
All protected endpoints require:
```
Authorization: Bearer <token>
```

## Database Schema

### Models
- **Admin**: System administrators
- **User**: Citizens (voters/EC staff)
- **Constituency**: Electoral districts
- **Party**: Political parties
- **Candidate**: Candidates registered for parties
- **Vote**: User votes (one-to-one per user)

### Key Constraints
- National ID: 13 digits, unique
- Candidate number: Unique per constituency
- Party name: Globally unique
- One active vote per user
- Vote changes tracked with `updatedAt`

## Security Features

✅ **Password Security**
- Bcrypt hashing with salt rounds = 10
- Passwords never stored in plain text

✅ **JWT Authentication**
- 24-hour token expiration
- Role-based access control
- Token verification middleware

✅ **Role-Based Access Control**
- Admin-only routes
- EC-only routes
- Voter-only routes
- Cross-role restrictions

✅ **Validation**
- National ID format validation
- Email format validation
- File type validation for uploads
- Required field validation

✅ **Input Sanitization**
- Multer memory storage (no disk writes)
- Supabase authenticated uploads

## Error Handling

Standard error response format:
```json
{
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": {}
}
```

### Common Status Codes
- `200`: Success
- `201`: Created
- `400`: Bad Request (validation errors)
- `401`: Unauthorized (missing/invalid token)
- `403`: Forbidden (insufficient permissions)
- `404`: Not Found
- `500`: Internal Server Error

## Testing

See [TESTING.md](./TESTING.md) for complete testing guide with:
- Step-by-step workflow examples
- cURL commands for all endpoints
- Postman collection setup
- Error testing scenarios
- Database verification queries

Quick test:
```bash
# Health check
curl http://localhost:3000/health

# Admin login
curl -X POST http://localhost:3000/auth/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"1234"}'
```

## Deployment

### Building for Production
```bash
npm run build
```

### Running Production Build
```bash
npm start
```

### Environment Setup
Ensure these environment variables are set:
- `DIRECT_URL`: PostgreSQL connection string
- `SUPABASE_URL`: Supabase project URL
- `SUPABASE_KEY`: Supabase API key
- `JWT_SECRET`: Strong secret key (generate with: `openssl rand -base64 32`)
- `PORT`: Server port (default: 3000)

### Recommended Hosting Platforms
- **Railway**: Easy GitHub integration, automatic deploys
- **Render**: Good free tier, simple setup
- **Heroku**: Traditional option, good documentation
- **AWS**: More control, higher complexity
- **DigitalOcean**: Affordable, simple deployment

## API Documentation

- **[API_SPEC.md](./API_SPEC.md)**: Complete endpoint documentation with request/response examples
- **[postman_collection.json](./postman_collection.json)**: Postman collection for testing

## Performance Considerations

1. **Vote Upsert**: Uses atomic Prisma upsert to prevent race conditions
2. **Vote Counts**: Only aggregated when constituency is closed
3. **Queries**: Indexed on national ID, user ID, and candidate number
4. **File Storage**: Supabase handles file serving and CDN caching

## Future Enhancements

- [ ] Pagination for candidate/user lists
- [ ] Search/filter capabilities
- [ ] Admin dashboard stats
- [ ] Vote verification endpoint
- [ ] Audit logs
- [ ] Email notifications
- [ ] Rate limiting per user/IP
- [ ] Real-time updates (WebSocket)
- [ ] Two-factor authentication

## Troubleshooting

### Database Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```
**Solution**: Ensure PostgreSQL is running and `DIRECT_URL` is correct

### Supabase Upload Error
```
Error: supabaseUrl is required
```
**Solution**: Set `SUPABASE_URL` and `SUPABASE_KEY` in `.env`

### Token Invalid Error
```
401 Invalid token
```
**Solution**: Token may have expired. Login again to get a new token

### Cannot Find Module Error
```
Cannot find module '@prisma/client'
```
**Solution**: Run `npm install` and `npx prisma generate`

## Support & Contributing

For issues or questions:
1. Check [TESTING.md](./TESTING.md) for common scenarios
2. Review [API_SPEC.md](./API_SPEC.md) for endpoint details
3. Check database schema in `prisma/schema.prisma`

## License

ISC
