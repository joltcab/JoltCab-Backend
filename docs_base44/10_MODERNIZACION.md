# 🚀 GUÍA DE MODERNIZACIÓN - JOLTCAB

## 🎯 OBJETIVOS

Transformar JoltCab de una aplicación monolítica legacy a una arquitectura moderna, escalable y mantenible.

---

## 1. 📐 ARQUITECTURA

### Actual (Monolito)
```
┌─────────────────────────────────────┐
│         JoltCab Backend             │
│  (Node.js + Express + MongoDB)      │
│                                     │
│  ├── API REST                       │
│  ├── Views (EJS)                    │
│  ├── Socket.IO                      │
│  ├── Cron Jobs                      │
│  └── Business Logic                 │
└─────────────────────────────────────┘
```

### Propuesta (Microservicios)
```
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│   API        │  │   Auth       │  │   Trips      │
│   Gateway    │→ │   Service    │  │   Service    │
│  (Kong/Nginx)│  │  (Node.js)   │  │  (Node.js)   │
└──────────────┘  └──────────────┘  └──────────────┘
                         ↓                  ↓
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│   Payments   │  │  Notifications│  │   Analytics  │
│   Service    │  │   Service     │  │   Service    │
│  (Node.js)   │  │  (Node.js)    │  │  (Python)    │
└──────────────┘  └──────────────┘  └──────────────┘
        ↓                 ↓                  ↓
┌──────────────────────────────────────────────────┐
│              Message Queue (RabbitMQ)            │
└──────────────────────────────────────────────────┘
        ↓                 ↓                  ↓
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│  PostgreSQL  │  │    Redis     │  │  Elasticsearch│
└──────────────┘  └──────────────┘  └──────────────┘
```

---

## 2. 💻 MIGRACIÓN A TYPESCRIPT

### Beneficios:
- Type safety
- Mejor IDE support
- Menos bugs en producción
- Documentación automática

### Plan de Migración:

#### Fase 1: Setup
```bash
npm install -D typescript @types/node @types/express @types/mongoose
npx tsc --init
```

#### tsconfig.json
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules"]
}
```

#### Fase 2: Migrar Modelos
```typescript
// src/models/user.model.ts
import { Schema, model, Document } from 'mongoose';

export interface IUser extends Document {
  unique_id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  password: string;
  wallet: number;
  created_at: Date;
  updated_at: Date;
}

const userSchema = new Schema<IUser>({
  unique_id: { type: Number, required: true },
  first_name: { type: String, required: true },
  // ...
});

export const User = model<IUser>('User', userSchema);
```

#### Fase 3: Migrar Controladores
```typescript
// src/controllers/user.controller.ts
import { Request, Response } from 'express';
import { User, IUser } from '../models/user.model';

interface RegisterRequest {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  password: string;
}

export class UserController {
  async register(req: Request<{}, {}, RegisterRequest>, res: Response) {
    try {
      const { first_name, last_name, email, phone, password } = req.body;
      
      // Validación con Zod
      const validated = registerSchema.parse(req.body);
      
      const user = await User.create(validated);
      
      return res.json({
        success: true,
        user
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }
}
```

---

## 3. 🏗️ CLEAN ARCHITECTURE

### Estructura Propuesta:
```
src/
├── domain/                    # Entidades y lógica de negocio
│   ├── entities/
│   │   ├── user.entity.ts
│   │   ├── trip.entity.ts
│   │   └── provider.entity.ts
│   ├── repositories/          # Interfaces
│   │   ├── user.repository.ts
│   │   └── trip.repository.ts
│   └── use-cases/             # Casos de uso
│       ├── create-trip.use-case.ts
│       ├── assign-provider.use-case.ts
│       └── process-payment.use-case.ts
│
├── infrastructure/            # Implementaciones
│   ├── database/
│   │   ├── mongodb/
│   │   │   ├── user.repository.impl.ts
│   │   │   └── trip.repository.impl.ts
│   │   └── postgres/
│   ├── external-services/
│   │   ├── stripe.service.ts
│   │   ├── twilio.service.ts
│   │   └── google-maps.service.ts
│   └── cache/
│       └── redis.service.ts
│
├── application/               # Capa de aplicación
│   ├── dtos/
│   │   ├── create-trip.dto.ts
│   │   └── user-register.dto.ts
│   └── services/
│       ├── trip.service.ts
│       └── user.service.ts
│
└── presentation/              # API/Controllers
    ├── http/
    │   ├── controllers/
    │   │   ├── user.controller.ts
    │   │   └── trip.controller.ts
    │   ├── middlewares/
    │   │   ├── auth.middleware.ts
    │   │   └── validation.middleware.ts
    │   └── routes/
    │       ├── user.routes.ts
    │       └── trip.routes.ts
    └── websocket/
        └── socket.handler.ts
```

### Ejemplo de Caso de Uso:
```typescript
// src/domain/use-cases/create-trip.use-case.ts
export class CreateTripUseCase {
  constructor(
    private tripRepository: ITripRepository,
    private providerRepository: IProviderRepository,
    private mapsService: IMapsService,
    private notificationService: INotificationService
  ) {}
  
  async execute(input: CreateTripInput): Promise<Trip> {
    // 1. Validar datos
    this.validate(input);
    
    // 2. Calcular distancia y tiempo
    const { distance, duration } = await this.mapsService.calculateRoute(
      input.sourceLocation,
      input.destinationLocation
    );
    
    // 3. Calcular tarifa
    const fare = this.calculateFare(distance, duration, input.serviceType);
    
    // 4. Crear viaje
    const trip = await this.tripRepository.create({
      ...input,
      distance,
      duration,
      estimatedFare: fare
    });
    
    // 5. Buscar conductores
    const providers = await this.providerRepository.findNearby(
      input.sourceLocation,
      input.serviceType
    );
    
    // 6. Enviar notificación
    if (providers.length > 0) {
      await this.notificationService.sendTripRequest(providers[0], trip);
    }
    
    return trip;
  }
}
```

---

## 4. 🗄️ MIGRACIÓN A POSTGRESQL

### ¿Por qué PostgreSQL?
- Mejor para transacciones
- ACID compliance
- Relaciones más eficientes
- JSON support (mejor que MongoDB)
- PostGIS para geolocalización

### Plan de Migración:

#### Fase 1: Setup con Drizzle ORM
```typescript
// src/infrastructure/database/postgres/schema.ts
import { pgTable, serial, varchar, timestamp, integer, decimal, point } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  unique_id: integer('unique_id').notNull().unique(),
  first_name: varchar('first_name', { length: 255 }),
  last_name: varchar('last_name', { length: 255 }),
  email: varchar('email', { length: 255 }).unique(),
  phone: varchar('phone', { length: 50 }),
  password: varchar('password', { length: 255 }),
  wallet: decimal('wallet', { precision: 10, scale: 2 }).default('0'),
  created_at: timestamp('created_at').defaultNow(),
  updated_at: timestamp('updated_at').defaultNow()
});

export const trips = pgTable('trips', {
  id: serial('id').primaryKey(),
  unique_id: integer('unique_id').notNull().unique(),
  user_id: integer('user_id').references(() => users.id),
  provider_id: integer('provider_id').references(() => providers.id),
  source_location: point('source_location'),
  destination_location: point('destination_location'),
  total_distance: decimal('total_distance', { precision: 10, scale: 2 }),
  total_time: integer('total_time'),
  total: decimal('total', { precision: 10, scale: 2 }),
  status: varchar('status', { length: 50 }),
  created_at: timestamp('created_at').defaultNow()
});
```

#### Fase 2: Migración de Datos
```typescript
// scripts/migrate-mongo-to-postgres.ts
import { MongoClient } from 'mongodb';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';

async function migrate() {
  const mongoClient = await MongoClient.connect(process.env.MONGODB_URI);
  const mongoDb = mongoClient.db('joltcab');
  
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const db = drizzle(pool);
  
  // Migrar usuarios
  const mongoUsers = await mongoDb.collection('users').find().toArray();
  
  for (const user of mongoUsers) {
    await db.insert(users).values({
      unique_id: user.unique_id,
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      phone: user.phone,
      password: user.password,
      wallet: user.wallet.toString(),
      created_at: user.created_at,
      updated_at: user.updated_at
    });
  }
  
  console.log(`Migrated ${mongoUsers.length} users`);
}
```

---

## 5. 🔐 MEJORAS DE SEGURIDAD

### Implementar:

#### Rate Limiting
```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // 100 requests por IP
  message: 'Too many requests'
});

app.use('/api/', limiter);
```

#### Helmet (Security Headers)
```typescript
import helmet from 'helmet';
app.use(helmet());
```

#### Input Validation con Zod
```typescript
import { z } from 'zod';

const registerSchema = z.object({
  first_name: z.string().min(2).max(50),
  last_name: z.string().min(2).max(50),
  email: z.string().email(),
  phone: z.string().regex(/^\+?[1-9]\d{1,14}$/),
  password: z.string().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
});

app.post('/register', async (req, res) => {
  try {
    const validated = registerSchema.parse(req.body);
    // ...
  } catch (error) {
    return res.status(400).json({ errors: error.errors });
  }
});
```

#### JWT en lugar de tokens simples
```typescript
import jwt from 'jsonwebtoken';

const token = jwt.sign(
  { user_id: user._id, email: user.email },
  process.env.JWT_SECRET,
  { expiresIn: '7d' }
);

// Middleware
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};
```

---

## 6. 🧪 TESTING

### Setup
```bash
npm install -D jest @types/jest ts-jest supertest @types/supertest
```

### Unit Tests
```typescript
// src/domain/use-cases/__tests__/create-trip.test.ts
import { CreateTripUseCase } from '../create-trip.use-case';

describe('CreateTripUseCase', () => {
  let useCase: CreateTripUseCase;
  let mockTripRepo: jest.Mocked<ITripRepository>;
  
  beforeEach(() => {
    mockTripRepo = {
      create: jest.fn(),
      findById: jest.fn()
    };
    
    useCase = new CreateTripUseCase(mockTripRepo, ...);
  });
  
  it('should create a trip successfully', async () => {
    const input = {
      user_id: 1,
      sourceLocation: [0, 0],
      destinationLocation: [1, 1],
      serviceType: 'sedan'
    };
    
    mockTripRepo.create.mockResolvedValue({ id: 1, ...input });
    
    const result = await useCase.execute(input);
    
    expect(result).toBeDefined();
    expect(mockTripRepo.create).toHaveBeenCalledTimes(1);
  });
});
```

### Integration Tests
```typescript
// src/presentation/http/__tests__/trip.controller.test.ts
import request from 'supertest';
import app from '../../../app';

describe('Trip API', () => {
  it('POST /api/trips - should create a trip', async () => {
    const response = await request(app)
      .post('/api/trips')
      .set('Authorization', `Bearer ${validToken}`)
      .send({
        sourceLocation: [0, 0],
        destinationLocation: [1, 1],
        serviceType: 'sedan'
      });
    
    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.trip).toBeDefined();
  });
});
```

---

## 7. 📦 DOCKERIZACIÓN

### Dockerfile
```dockerfile
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:20-alpine

WORKDIR /app

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY package*.json ./

EXPOSE 3000

CMD ["node", "dist/server.js"]
```

### docker-compose.yml
```yaml
version: '3.8'

services:
  api:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://user:pass@postgres:5432/joltcab
      - REDIS_URL=redis://redis:6379
    depends_on:
      - postgres
      - redis
  
  postgres:
    image: postgis/postgis:15-3.3
    environment:
      - POSTGRES_DB=joltcab
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=pass
    volumes:
      - postgres_data:/var/lib/postgresql/data
  
  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  redis_data:
```

---

## 8. 🚀 CI/CD

### GitHub Actions
```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      - run: npm ci
      - run: npm test
  
  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Railway
        run: |
          npm install -g @railway/cli
          railway up
        env:
          RAILWAY_TOKEN: ${{ secrets.RAILWAY_TOKEN }}
```

---

## 📊 ROADMAP DE MODERNIZACIÓN

### Fase 1 (1-2 meses): Fundamentos
- ✅ Setup TypeScript
- ✅ Migrar modelos a TypeScript
- ✅ Implementar validación con Zod
- ✅ Setup testing (Jest)
- ✅ Dockerización

### Fase 2 (2-3 meses): Clean Architecture
- ✅ Separar en capas (domain, application, infrastructure)
- ✅ Implementar casos de uso
- ✅ Refactorizar controladores
- ✅ Tests unitarios

### Fase 3 (3-4 meses): Base de Datos
- ✅ Setup PostgreSQL
- ✅ Migración de datos
- ✅ Dual-write (MongoDB + PostgreSQL)
- ✅ Switch completo a PostgreSQL

### Fase 4 (4-6 meses): Microservicios
- ✅ Separar Auth Service
- ✅ Separar Trips Service
- ✅ Separar Payments Service
- ✅ Separar Notifications Service
- ✅ API Gateway

### Fase 5 (Continuo): Optimización
- ✅ Monitoring (Datadog/New Relic)
- ✅ Logging centralizado (ELK Stack)
- ✅ Performance optimization
- ✅ Security audits

---

**Documento creado**: Octubre 2025  
**Para**: Base44 - Modernización de JoltCab
