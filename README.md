election-system/
├── prisma/
│   └── schema.prisma
├── src/
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── user.controller.ts
│   │   ├── district.controller.ts
│   │   ├── party.controller.ts
│   │   ├── candidate.controller.ts
│   │   └── vote.controller.ts
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── user.service.ts
│   │   ├── district.service.ts
│   │   ├── party.service.ts
│   │   ├── candidate.service.ts
│   │   └── vote.service.ts
│   ├── middlewares/
│   │   ├── auth.middleware.ts
│   │   └── role.middleware.ts
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── user.routes.ts
│   │   ├── district.routes.ts
│   │   ├── party.routes.ts
│   │   ├── candidate.routes.ts
│   │   └── vote.routes.ts
│   ├── types/
│   │   └── index.ts
│   ├── utils/
│   │   ├── validation.ts
│   │   └── response.ts
│   ├── app.ts
│   └── server.ts
├── .env
├── .gitignore
├── package.json
└── tsconfig.json
