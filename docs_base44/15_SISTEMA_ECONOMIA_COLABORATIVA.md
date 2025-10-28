# 💰 SISTEMA DE ECONOMÍA COLABORATIVA - JOLTCAB

## 🎯 VISIÓN REVOLUCIONARIA

Sistema peer-to-peer donde drivers y usuarios pueden:
- ✅ Prestarse saldo entre ellos
- ✅ Recargar en tiendas físicas (Walgreens, Walmart, 7-Eleven)
- ✅ Planes de suscripción para drivers
- ✅ Viajes de emergencia sin tarjeta
- ✅ Red de confianza comunitaria

---

## 🚗 SISTEMA PARA DRIVERS

### 1. Planes de Suscripción

```typescript
// Tipos de planes para drivers
enum DriverPlan {
  PAY_PER_TRIP = 'pay_per_trip',      // Paga por viaje (20% comisión)
  DAILY = 'daily',                     // $15/día - viajes ilimitados
  WEEKLY = 'weekly',                   // $80/semana - viajes ilimitados
  MONTHLY = 'monthly'                  // $250/mes - viajes ilimitados
}

interface DriverSubscription {
  driverId: string;
  plan: DriverPlan;
  price: number;
  tripsIncluded: number | 'unlimited';
  validFrom: Date;
  validUntil: Date;
  autoRenew: boolean;
}

// Ejemplo de implementación
@Injectable()
export class DriverSubscriptionService {
  
  async subscribeToPlan(
    driverId: string,
    plan: DriverPlan,
    paymentMethod: 'wallet' | 'card' | 'cash_reload'
  ) {
    const prices = {
      daily: 15,
      weekly: 80,
      monthly: 250
    };
    
    const price = prices[plan];
    
    // Crear suscripción
    const subscription = await this.prisma.driverSubscription.create({
      data: {
        driverId,
        plan,
        price,
        tripsIncluded: 'unlimited',
        validFrom: new Date(),
        validUntil: this.calculateExpiry(plan),
        autoRenew: true
      }
    });
    
    // Cobrar según método
    if (paymentMethod === 'wallet') {
      await this.deductFromWallet(driverId, price);
    } else if (paymentMethod === 'card') {
      await this.chargeCard(driverId, price);
    }
    
    return subscription;
  }
  
  private calculateExpiry(plan: DriverPlan): Date {
    const now = new Date();
    switch(plan) {
      case DriverPlan.DAILY:
        return new Date(now.getTime() + 24 * 60 * 60 * 1000);
      case DriverPlan.WEEKLY:
        return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      case DriverPlan.MONTHLY:
        return new Date(now.setMonth(now.getMonth() + 1));
    }
  }
}
```

---

## 🏪 SISTEMA DE RECARGA EN TIENDAS FÍSICAS

### Integración con Walgreens, Walmart, 7-Eleven, etc.

```typescript
// Sistema de códigos de recarga
@Injectable()
export class CashReloadService {
  
  /**
   * Generar código de recarga único
   */
  async generateReloadCode(
    userId: string,
    amount: number,
    storeType: 'walgreens' | 'walmart' | '7eleven' | 'any'
  ): Promise<ReloadCode> {
    
    // Generar código único de 12 dígitos
    const code = this.generateUniqueCode();
    
    // Crear en base de datos
    const reloadCode = await this.prisma.reloadCode.create({
      data: {
        code,
        userId,
        amount,
        storeType,
        status: 'PENDING',
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 horas
      }
    });
    
    return {
      code,
      amount,
      barcode: this.generateBarcode(code), // Para escanear en tienda
      qrCode: this.generateQRCode(code),   // QR alternativo
      instructions: this.getStoreInstructions(storeType)
    };
  }
  
  /**
   * Validar y activar código de recarga
   */
  async activateReloadCode(code: string, storeId: string): Promise<boolean> {
    
    const reloadCode = await this.prisma.reloadCode.findUnique({
      where: { code },
      include: { user: true }
    });
    
    if (!reloadCode || reloadCode.status !== 'PENDING') {
      throw new Error('Invalid or already used code');
    }
    
    if (new Date() > reloadCode.expiresAt) {
      throw new Error('Code expired');
    }
    
    // Agregar saldo al usuario
    await this.prisma.user.update({
      where: { id: reloadCode.userId },
      data: {
        wallet: { increment: reloadCode.amount }
      }
    });
    
    // Marcar como usado
    await this.prisma.reloadCode.update({
      where: { code },
      data: {
        status: 'ACTIVATED',
        activatedAt: new Date(),
        storeId
      }
    });
    
    // Notificar al usuario
    await this.notificationService.send(reloadCode.userId, {
      title: 'Balance Recharged! 💰',
      body: `$${reloadCode.amount} added to your wallet`
    });
    
    return true;
  }
  
  private generateUniqueCode(): string {
    // Generar código de 12 dígitos
    return Math.random().toString().slice(2, 14);
  }
  
  private generateBarcode(code: string): string {
    // Generar código de barras en formato Code128
    // Usar librería como 'bwip-js'
    return `barcode_${code}`;
  }
  
  private generateQRCode(code: string): string {
    // Generar QR code
    // Usar librería como 'qrcode'
    return `qr_${code}`;
  }
  
  private getStoreInstructions(storeType: string): string {
    const instructions = {
      walgreens: `
        1. Go to any Walgreens store
        2. Show this code at the register
        3. Pay cash for the amount
        4. Your balance will be added instantly
      `,
      walmart: `
        1. Visit Walmart Money Center
        2. Show this code to the cashier
        3. Pay the amount in cash
        4. Balance added to your account
      `,
      '7eleven': `
        1. Go to any 7-Eleven
        2. Show code at checkout
        3. Pay cash
        4. Instant balance reload
      `,
      any: `
        1. Visit any participating store
        2. Show this code
        3. Pay cash
        4. Balance added instantly
      `
    };
    
    return instructions[storeType] || instructions.any;
  }
}
```

---

## 🤝 SISTEMA DE PRÉSTAMOS PEER-TO-PEER

### Entre Drivers

```typescript
@Injectable()
export class DriverLoanService {
  
  /**
   * Driver solicita préstamo a otro driver
   */
  async requestDriverLoan(
    borrowerId: string,
    amount: number,
    reason: string
  ): Promise<LoanRequest> {
    
    // Buscar drivers cercanos con saldo disponible
    const availableDrivers = await this.findDriversWithBalance(
      borrowerId,
      amount
    );
    
    if (availableDrivers.length === 0) {
      throw new Error('No drivers available to lend at this moment');
    }
    
    // Crear solicitud de préstamo
    const loanRequest = await this.prisma.loanRequest.create({
      data: {
        borrowerId,
        borrowerType: 'DRIVER',
        amount,
        reason,
        status: 'PENDING',
        interestRate: 0, // Sin interés entre drivers
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 días
      }
    });
    
    // Notificar a drivers disponibles
    for (const driver of availableDrivers) {
      await this.notificationService.send(driver.id, {
        title: '🤝 Loan Request from Fellow Driver',
        body: `A driver needs $${amount}. Help them out?`,
        data: {
          loanRequestId: loanRequest.id,
          amount,
          reason
        }
      });
    }
    
    return loanRequest;
  }
  
  /**
   * Driver acepta prestar dinero
   */
  async acceptLoanRequest(
    lenderId: string,
    loanRequestId: string
  ): Promise<Loan> {
    
    const request = await this.prisma.loanRequest.findUnique({
      where: { id: loanRequestId }
    });
    
    if (!request || request.status !== 'PENDING') {
      throw new Error('Invalid loan request');
    }
    
    // Verificar que el prestamista tenga saldo
    const lender = await this.prisma.driver.findUnique({
      where: { id: lenderId }
    });
    
    if (lender.wallet < request.amount) {
      throw new Error('Insufficient balance to lend');
    }
    
    // Transferir saldo
    await this.prisma.$transaction([
      // Deducir del prestamista
      this.prisma.driver.update({
        where: { id: lenderId },
        data: { wallet: { decrement: request.amount } }
      }),
      
      // Agregar al prestatario
      this.prisma.driver.update({
        where: { id: request.borrowerId },
        data: { wallet: { increment: request.amount } }
      })
    ]);
    
    // Crear registro de préstamo
    const loan = await this.prisma.loan.create({
      data: {
        loanRequestId: request.id,
        lenderId,
        borrowerId: request.borrowerId,
        amount: request.amount,
        interestRate: 0,
        status: 'ACTIVE',
        dueDate: request.dueDate
      }
    });
    
    // Actualizar solicitud
    await this.prisma.loanRequest.update({
      where: { id: loanRequestId },
      data: { status: 'ACCEPTED' }
    });
    
    // Notificar a ambos
    await this.notificationService.send(request.borrowerId, {
      title: '✅ Loan Approved!',
      body: `$${request.amount} added to your wallet. Pay back by ${request.dueDate}`
    });
    
    await this.notificationService.send(lenderId, {
      title: '🤝 Loan Sent',
      body: `You lent $${request.amount}. Will be repaid by ${request.dueDate}`
    });
    
    return loan;
  }
  
  /**
   * Auto-deducción del préstamo de ganancias futuras
   */
  async autoRepayLoan(borrowerId: string, earnings: number): Promise<void> {
    
    // Buscar préstamos activos
    const activeLoans = await this.prisma.loan.findMany({
      where: {
        borrowerId,
        status: 'ACTIVE'
      },
      orderBy: { dueDate: 'asc' } // Más urgentes primero
    });
    
    let remainingEarnings = earnings;
    
    for (const loan of activeLoans) {
      if (remainingEarnings <= 0) break;
      
      const paymentAmount = Math.min(remainingEarnings, loan.amount - loan.paidAmount);
      
      // Registrar pago
      await this.prisma.loanPayment.create({
        data: {
          loanId: loan.id,
          amount: paymentAmount,
          paymentDate: new Date()
        }
      });
      
      // Actualizar préstamo
      const newPaidAmount = loan.paidAmount + paymentAmount;
      await this.prisma.loan.update({
        where: { id: loan.id },
        data: {
          paidAmount: newPaidAmount,
          status: newPaidAmount >= loan.amount ? 'PAID' : 'ACTIVE'
        }
      });
      
      // Devolver al prestamista
      await this.prisma.driver.update({
        where: { id: loan.lenderId },
        data: { wallet: { increment: paymentAmount } }
      });
      
      remainingEarnings -= paymentAmount;
      
      // Notificar si se pagó completamente
      if (newPaidAmount >= loan.amount) {
        await this.notificationService.send(loan.lenderId, {
          title: '💰 Loan Repaid!',
          body: `Your loan of $${loan.amount} has been fully repaid`
        });
      }
    }
  }
  
  private async findDriversWithBalance(
    requesterId: string,
    minAmount: number
  ): Promise<Driver[]> {
    
    return await this.prisma.driver.findMany({
      where: {
        id: { not: requesterId },
        wallet: { gte: minAmount },
        isActive: true,
        trustScore: { gte: 4.0 } // Solo drivers confiables
      },
      take: 10
    });
  }
}
```

### Entre Usuarios (Viajes de Emergencia)

```typescript
@Injectable()
export class UserLoanService {
  
  /**
   * Usuario solicita préstamo para viaje de emergencia
   */
  async requestEmergencyTripLoan(
    userId: string,
    tripAmount: number,
    reason: 'medical' | 'work' | 'family' | 'other',
    returnTripNeeded: boolean
  ): Promise<LoanRequest> {
    
    const totalAmount = returnTripNeeded ? tripAmount * 2 : tripAmount;
    
    // Buscar usuarios cercanos dispuestos a ayudar
    const helpers = await this.findHelpfulUsers(userId, totalAmount);
    
    // Crear solicitud
    const loanRequest = await this.prisma.loanRequest.create({
      data: {
        borrowerId: userId,
        borrowerType: 'USER',
        amount: totalAmount,
        reason: `Emergency trip: ${reason}`,
        isEmergency: true,
        returnTripIncluded: returnTripNeeded,
        status: 'PENDING',
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 días
      }
    });
    
    // Notificar a la comunidad
    for (const helper of helpers) {
      await this.notificationService.send(helper.id, {
        title: '🚨 Emergency Trip Help Needed',
        body: `A user needs $${totalAmount} for an emergency ${reason} trip`,
        data: {
          loanRequestId: loanRequest.id,
          isEmergency: true
        }
      });
    }
    
    return loanRequest;
  }
  
  /**
   * Usuario ayuda con préstamo de emergencia
   */
  async helpWithEmergencyLoan(
    helperId: string,
    loanRequestId: string
  ): Promise<Loan> {
    
    // Similar a acceptLoanRequest pero con beneficios para el helper
    const loan = await this.acceptLoanRequest(helperId, loanRequestId);
    
    // Dar puntos de karma al helper
    await this.prisma.user.update({
      where: { id: helperId },
      data: {
        karmaPoints: { increment: 100 },
        helpfulCount: { increment: 1 }
      }
    });
    
    // El helper recibe beneficios
    await this.giveHelperRewards(helperId);
    
    return loan;
  }
  
  private async giveHelperRewards(helperId: string): Promise<void> {
    // Dar descuento en próximo viaje
    await this.prisma.promoCode.create({
      data: {
        code: `HELPER${Date.now()}`,
        userId: helperId,
        discountType: 'PERCENTAGE',
        discountValue: 10, // 10% off
        maxUses: 1,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      }
    });
    
    await this.notificationService.send(helperId, {
      title: '🎁 Thank You for Helping!',
      body: 'You earned 100 karma points and 10% off your next trip!'
    });
  }
  
  private async findHelpfulUsers(
    requesterId: string,
    minAmount: number
  ): Promise<User[]> {
    
    return await this.prisma.user.findMany({
      where: {
        id: { not: requesterId },
        wallet: { gte: minAmount },
        karmaPoints: { gte: 500 }, // Usuarios con buen karma
        isVerified: true
      },
      orderBy: { karmaPoints: 'desc' },
      take: 20
    });
  }
}
```

---

## 🏆 SISTEMA DE CONFIANZA Y KARMA

```typescript
@Injectable()
export class TrustSystemService {
  
  /**
   * Calcular trust score de un usuario/driver
   */
  async calculateTrustScore(userId: string, type: 'USER' | 'DRIVER'): Promise<number> {
    
    const user = await this.prisma[type === 'USER' ? 'user' : 'driver'].findUnique({
      where: { id: userId },
      include: {
        loansGiven: true,
        loansTaken: true,
        ratings: true
      }
    });
    
    let score = 3.0; // Base score
    
    // Factor 1: Historial de préstamos
    const loansPaid = user.loansTaken.filter(l => l.status === 'PAID').length;
    const loansTotal = user.loansTaken.length;
    if (loansTotal > 0) {
      score += (loansPaid / loansTotal) * 1.0; // +1.0 si paga todo
    }
    
    // Factor 2: Préstamos dados (generosidad)
    score += Math.min(user.loansGiven.length * 0.1, 0.5); // +0.5 max
    
    // Factor 3: Rating promedio
    const avgRating = user.ratings.reduce((sum, r) => sum + r.rating, 0) / user.ratings.length;
    score += (avgRating - 3) * 0.3; // Ajuste por rating
    
    // Factor 4: Karma points
    score += Math.min(user.karmaPoints / 1000, 0.5); // +0.5 max
    
    // Factor 5: Tiempo en la plataforma
    const monthsActive = this.getMonthsSince(user.createdAt);
    score += Math.min(monthsActive * 0.05, 0.5); // +0.5 max
    
    return Math.min(Math.max(score, 1.0), 5.0); // Entre 1.0 y 5.0
  }
  
  private getMonthsSince(date: Date): number {
    const now = new Date();
    return (now.getTime() - date.getTime()) / (30 * 24 * 60 * 60 * 1000);
  }
}
```

---

## 📱 API ENDPOINTS

```typescript
// DRIVERS
POST /api/drivers/subscribe          // Suscribirse a plan
POST /api/drivers/reload/generate    // Generar código de recarga
POST /api/drivers/loan/request       // Solicitar préstamo
POST /api/drivers/loan/accept        // Aceptar prestar

// USERS
POST /api/users/reload/generate      // Generar código de recarga
POST /api/users/loan/emergency       // Solicitar préstamo de emergencia
POST /api/users/loan/help            // Ayudar con préstamo

// STORES (Para tiendas físicas)
POST /api/reload/activate            // Activar código de recarga

// TRUST
GET /api/trust/score/:userId         // Ver trust score
GET /api/karma/leaderboard           // Ver top helpers
```

---

## 📊 SCHEMA PRISMA

```prisma
model DriverSubscription {
  id            String      @id @default(uuid())
  driverId      String      @map("driver_id")
  plan          String      // 'daily', 'weekly', 'monthly'
  price         Float
  tripsIncluded String      // 'unlimited' o número
  validFrom     DateTime    @map("valid_from")
  validUntil    DateTime    @map("valid_until")
  autoRenew     Boolean     @default(true) @map("auto_renew")
  createdAt     DateTime    @default(now()) @map("created_at")
  
  driver        Driver      @relation(fields: [driverId], references: [id])
  
  @@map("driver_subscriptions")
}

model ReloadCode {
  id          String    @id @default(uuid())
  code        String    @unique
  userId      String    @map("user_id")
  amount      Float
  storeType   String    @map("store_type") // 'walgreens', 'walmart', etc.
  status      String    @default("PENDING") // 'PENDING', 'ACTIVATED', 'EXPIRED'
  expiresAt   DateTime  @map("expires_at")
  activatedAt DateTime? @map("activated_at")
  storeId     String?   @map("store_id")
  createdAt   DateTime  @default(now()) @map("created_at")
  
  user        User      @relation(fields: [userId], references: [id])
  
  @@map("reload_codes")
}

model LoanRequest {
  id              String    @id @default(uuid())
  borrowerId      String    @map("borrower_id")
  borrowerType    String    @map("borrower_type") // 'USER' | 'DRIVER'
  amount          Float
  reason          String
  isEmergency     Boolean   @default(false) @map("is_emergency")
  returnTripIncluded Boolean @default(false) @map("return_trip_included")
  status          String    @default("PENDING") // 'PENDING', 'ACCEPTED', 'REJECTED'
  interestRate    Float     @default(0) @map("interest_rate")
  dueDate         DateTime  @map("due_date")
  createdAt       DateTime  @default(now()) @map("created_at")
  
  loans           Loan[]
  
  @@map("loan_requests")
}

model Loan {
  id            String    @id @default(uuid())
  loanRequestId String    @map("loan_request_id")
  lenderId      String    @map("lender_id")
  borrowerId    String    @map("borrower_id")
  amount        Float
  paidAmount    Float     @default(0) @map("paid_amount")
  interestRate  Float     @default(0) @map("interest_rate")
  status        String    @default("ACTIVE") // 'ACTIVE', 'PAID', 'DEFAULTED'
  dueDate       DateTime  @map("due_date")
  createdAt     DateTime  @default(now()) @map("created_at")
  
  loanRequest   LoanRequest @relation(fields: [loanRequestId], references: [id])
  payments      LoanPayment[]
  
  @@map("loans")
}

model LoanPayment {
  id          String   @id @default(uuid())
  loanId      String   @map("loan_id")
  amount      Float
  paymentDate DateTime @default(now()) @map("payment_date")
  
  loan        Loan     @relation(fields: [loanId], references: [id])
  
  @@map("loan_payments")
}

// Agregar a User y Driver models:
model User {
  // ... campos existentes
  karmaPoints    Int      @default(0) @map("karma_points")
  helpfulCount   Int      @default(0) @map("helpful_count")
  trustScore     Float    @default(3.0) @map("trust_score")
  
  reloadCodes    ReloadCode[]
  loansGiven     Loan[]   @relation("UserLoansGiven")
  loansTaken     Loan[]   @relation("UserLoansTaken")
}

model Driver {
  // ... campos existentes
  trustScore     Float    @default(3.0) @map("trust_score")
  
  subscriptions  DriverSubscription[]
  loansGiven     Loan[]   @relation("DriverLoansGiven")
  loansTaken     Loan[]   @relation("DriverLoansTaken")
}
```

---

## 🎯 BENEFICIOS DEL SISTEMA

### Para Drivers:
- ✅ Flexibilidad de pago (por viaje o suscripción)
- ✅ Recarga fácil en tiendas físicas
- ✅ Ayuda de la comunidad en emergencias
- ✅ Sin bancos, sin tarjetas necesarias

### Para Usuarios:
- ✅ Viajes de emergencia sin tarjeta
- ✅ Ayuda comunitaria
- ✅ Sistema de karma y recompensas
- ✅ Recarga en efectivo

### Para JoltCab:
- ✅ Mayor inclusión financiera
- ✅ Comunidad más fuerte
- ✅ Diferenciación competitiva
- ✅ Retención de usuarios

---

**¡ESTO ES REVOLUCIONARIO!** 🚀

**Documento creado**: Octubre 2025  
**Para**: JoltCab - Sistema de Economía Colaborativa
