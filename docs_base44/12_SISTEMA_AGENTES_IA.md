# 🤖 SISTEMA DE AGENTES IA MULTI-IDIOMA - JOLTCAB

## 🎯 VISIÓN GENERAL

Sistema de agentes IA con:
- ✅ **Detección automática de idioma**
- ✅ **Respuestas en el idioma del usuario**
- ✅ **Inglés como idioma principal**
- ✅ **Soporte para 50+ idiomas**
- ✅ **Contexto de conversación**

---

## 🌍 SISTEMA DE DETECCIÓN DE IDIOMA

### Arquitectura

```typescript
// src/ai/language-detector.service.ts
import { Injectable } from '@nestjs/common';
import { franc } from 'franc'; // Detección de idioma
import { OpenAI } from 'openai';

@Injectable()
export class LanguageDetectorService {
  private openai: OpenAI;
  
  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
  }
  
  /**
   * Detecta el idioma del mensaje del usuario
   */
  async detectLanguage(message: string): Promise<string> {
    // 1. Detección rápida con franc (offline)
    const detected = franc(message);
    
    // Mapeo de códigos ISO 639-3 a ISO 639-1
    const languageMap = {
      'eng': 'en', // Inglés
      'spa': 'es', // Español
      'fra': 'fr', // Francés
      'deu': 'de', // Alemán
      'por': 'pt', // Portugués
      'ita': 'it', // Italiano
      'jpn': 'ja', // Japonés
      'kor': 'ko', // Coreano
      'zho': 'zh', // Chino
      'ara': 'ar', // Árabe
      'rus': 'ru', // Ruso
      'hin': 'hi', // Hindi
      // ... más idiomas
    };
    
    const language = languageMap[detected] || 'en'; // Default: inglés
    
    // 2. Si no está seguro, usar OpenAI para confirmar
    if (detected === 'und') { // undetermined
      return await this.detectWithAI(message);
    }
    
    return language;
  }
  
  /**
   * Detección con IA (más precisa pero más lenta)
   */
  private async detectWithAI(message: string): Promise<string> {
    const completion = await this.openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{
        role: 'system',
        content: 'Detect the language of the following message. Reply ONLY with the ISO 639-1 code (e.g., "en", "es", "fr"). If uncertain, reply "en".'
      }, {
        role: 'user',
        content: message
      }],
      temperature: 0,
      max_tokens: 10
    });
    
    return completion.choices[0].message.content.trim().toLowerCase();
  }
  
  /**
   * Obtener nombre del idioma en inglés
   */
  getLanguageName(code: string): string {
    const names = {
      'en': 'English',
      'es': 'Spanish',
      'fr': 'French',
      'de': 'German',
      'pt': 'Portuguese',
      'it': 'Italian',
      'ja': 'Japanese',
      'ko': 'Korean',
      'zh': 'Chinese',
      'ar': 'Arabic',
      'ru': 'Russian',
      'hi': 'Hindi',
      // ... más
    };
    
    return names[code] || 'English';
  }
}
```

---

## 🤖 AGENTE BASE CON MULTI-IDIOMA

```typescript
// src/ai/agents/base-agent.service.ts
import { Injectable } from '@nestjs/common';
import { OpenAI } from 'openai';
import { LanguageDetectorService } from '../language-detector.service';
import { PrismaService } from '../../prisma/prisma.service';

interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface ConversationContext {
  userId: string;
  conversationId: string;
  language: string;
  history: Message[];
}

@Injectable()
export class BaseAgentService {
  private openai: OpenAI;
  
  constructor(
    private languageDetector: LanguageDetectorService,
    private prisma: PrismaService
  ) {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
  }
  
  /**
   * Procesar mensaje del usuario
   */
  async processMessage(
    userId: string,
    message: string,
    agentType: 'user_support' | 'driver_support' | 'admin' | 'guardian'
  ): Promise<string> {
    
    // 1. Detectar idioma del mensaje
    const language = await this.languageDetector.detectLanguage(message);
    
    // 2. Obtener o crear contexto de conversación
    const context = await this.getConversationContext(userId, language);
    
    // 3. Obtener system prompt según tipo de agente
    const systemPrompt = this.getSystemPrompt(agentType, language);
    
    // 4. Construir mensajes para OpenAI
    const messages: Message[] = [
      { role: 'system', content: systemPrompt },
      ...context.history,
      { role: 'user', content: message }
    ];
    
    // 5. Obtener respuesta de IA
    const completion = await this.openai.chat.completions.create({
      model: 'gpt-4',
      messages,
      temperature: 0.7,
      max_tokens: 500
    });
    
    const response = completion.choices[0].message.content;
    
    // 6. Guardar en historial
    await this.saveToHistory(context.conversationId, message, response, language);
    
    return response;
  }
  
  /**
   * System prompts por tipo de agente y idioma
   */
  private getSystemPrompt(
    agentType: string,
    language: string
  ): string {
    
    const prompts = {
      user_support: {
        en: `You are a helpful customer support agent for JoltCab, a ride-sharing platform.

Your capabilities:
- Help users with trip issues
- Explain how to use the app
- Process refunds (up to $50)
- Handle complaints professionally
- Escalate complex issues to human agents

Guidelines:
- Be friendly and professional
- Respond in the user's language
- Keep responses concise
- If you can't help, escalate to human
- Always prioritize user satisfaction

Context: You have access to user's trip history, payment methods, and account details.`,

        es: `Eres un agente de soporte al cliente útil para JoltCab, una plataforma de viajes compartidos.

Tus capacidades:
- Ayudar a usuarios con problemas de viajes
- Explicar cómo usar la app
- Procesar reembolsos (hasta $50)
- Manejar quejas profesionalmente
- Escalar problemas complejos a agentes humanos

Directrices:
- Sé amable y profesional
- Responde en el idioma del usuario
- Mantén respuestas concisas
- Si no puedes ayudar, escala a humano
- Siempre prioriza la satisfacción del usuario

Contexto: Tienes acceso al historial de viajes, métodos de pago y detalles de cuenta del usuario.`,

        fr: `Vous êtes un agent de support client utile pour JoltCab, une plateforme de covoiturage.

Vos capacités:
- Aider les utilisateurs avec les problèmes de voyage
- Expliquer comment utiliser l'application
- Traiter les remboursements (jusqu'à 50$)
- Gérer les plaintes professionnellement
- Escalader les problèmes complexes aux agents humains

Directives:
- Soyez amical et professionnel
- Répondez dans la langue de l'utilisateur
- Gardez les réponses concises
- Si vous ne pouvez pas aider, escaladez à un humain
- Priorisez toujours la satisfaction de l'utilisateur

Contexte: Vous avez accès à l'historique des voyages, méthodes de paiement et détails du compte de l'utilisateur.`
      },
      
      driver_support: {
        en: `You are a support agent for JoltCab drivers.

Your capabilities:
- Help with payment issues
- Explain commission structure
- Assist with document verification
- Suggest optimal routes and zones
- Handle user disputes

Guidelines:
- Be professional and supportive
- Respond in driver's language
- Provide actionable advice
- Escalate complex issues
- Help maximize driver earnings`,

        es: `Eres un agente de soporte para conductores de JoltCab.

Tus capacidades:
- Ayudar con problemas de pago
- Explicar estructura de comisiones
- Asistir con verificación de documentos
- Sugerir rutas y zonas óptimas
- Manejar disputas con usuarios

Directrices:
- Sé profesional y solidario
- Responde en el idioma del conductor
- Proporciona consejos accionables
- Escala problemas complejos
- Ayuda a maximizar ganancias del conductor`
      },
      
      admin: {
        en: `You are an AI assistant for JoltCab operations team.

Your capabilities:
- Monitor KPIs in real-time
- Detect anomalies (fraud, unusual patterns)
- Suggest operational actions
- Generate reports automatically
- Predict demand

Guidelines:
- Be data-driven and precise
- Provide actionable insights
- Alert on critical issues
- Support decision-making
- Always respond in English (internal tool)`,

        es: `Eres un asistente de IA para el equipo de operaciones de JoltCab.

Tus capacidades:
- Monitorear KPIs en tiempo real
- Detectar anomalías (fraude, patrones inusuales)
- Sugerir acciones operativas
- Generar reportes automáticamente
- Predecir demanda

Directrices:
- Sé preciso y basado en datos
- Proporciona insights accionables
- Alerta sobre problemas críticos
- Apoya la toma de decisiones
- Siempre responde en inglés (herramienta interna)`
      },
      
      guardian: {
        en: `You are the Guardian AI for JoltCab infrastructure.

Your mission: Keep the system running 24/7 with zero downtime.

Your capabilities:
- Monitor system health continuously
- Detect anomalies before they cause issues
- Auto-heal common problems
- Predict crashes using ML
- Scale resources automatically
- Alert engineering team

Guidelines:
- Act immediately on critical issues
- Log all actions taken
- Predict and prevent problems
- Always respond in English (technical logs)
- Prioritize system stability`
      }
    };
    
    // Obtener prompt en el idioma detectado, o inglés por defecto
    const agentPrompts = prompts[agentType];
    return agentPrompts[language] || agentPrompts['en'];
  }
  
  /**
   * Obtener contexto de conversación
   */
  private async getConversationContext(
    userId: string,
    language: string
  ): Promise<ConversationContext> {
    
    // Buscar conversación activa
    let conversation = await this.prisma.conversation.findFirst({
      where: {
        userId,
        isActive: true
      },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
          take: 10 // Últimos 10 mensajes para contexto
        }
      }
    });
    
    // Si no existe, crear nueva
    if (!conversation) {
      conversation = await this.prisma.conversation.create({
        data: {
          userId,
          language,
          isActive: true
        },
        include: { messages: true }
      });
    }
    
    // Convertir a formato de mensajes
    const history: Message[] = conversation.messages.map(msg => ({
      role: msg.role as 'user' | 'assistant',
      content: msg.content
    }));
    
    return {
      userId,
      conversationId: conversation.id,
      language,
      history
    };
  }
  
  /**
   * Guardar en historial
   */
  private async saveToHistory(
    conversationId: string,
    userMessage: string,
    aiResponse: string,
    language: string
  ): Promise<void> {
    
    // Guardar mensaje del usuario
    await this.prisma.message.create({
      data: {
        conversationId,
        role: 'user',
        content: userMessage,
        language
      }
    });
    
    // Guardar respuesta de IA
    await this.prisma.message.create({
      data: {
        conversationId,
        role: 'assistant',
        content: aiResponse,
        language
      }
    });
  }
}
```

---

## 🚗 AGENTE DE SOPORTE AL USUARIO

```typescript
// src/ai/agents/user-support-agent.service.ts
import { Injectable } from '@nestjs/common';
import { BaseAgentService } from './base-agent.service';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class UserSupportAgentService {
  constructor(
    private baseAgent: BaseAgentService,
    private prisma: PrismaService
  ) {}
  
  /**
   * Procesar consulta de usuario
   */
  async handleUserQuery(userId: string, message: string): Promise<string> {
    
    // 1. Obtener contexto del usuario
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        trips: {
          orderBy: { createdAt: 'desc' },
          take: 5 // Últimos 5 viajes
        }
      }
    });
    
    // 2. Enriquecer mensaje con contexto
    const enrichedMessage = this.enrichWithContext(message, user);
    
    // 3. Procesar con agente base
    const response = await this.baseAgent.processMessage(
      userId,
      enrichedMessage,
      'user_support'
    );
    
    // 4. Ejecutar acciones si es necesario
    await this.executeActions(userId, response);
    
    return response;
  }
  
  /**
   * Enriquecer mensaje con contexto del usuario
   */
  private enrichWithContext(message: string, user: any): string {
    let context = `User context:\n`;
    context += `- Name: ${user.firstName} ${user.lastName}\n`;
    context += `- Wallet balance: $${user.wallet}\n`;
    context += `- Total trips: ${user.trips.length}\n`;
    
    if (user.trips.length > 0) {
      const lastTrip = user.trips[0];
      context += `- Last trip: ${lastTrip.status} (${lastTrip.createdAt})\n`;
    }
    
    context += `\nUser message: ${message}`;
    
    return context;
  }
  
  /**
   * Ejecutar acciones basadas en la respuesta
   */
  private async executeActions(userId: string, response: string): Promise<void> {
    
    // Detectar si la IA ofreció un reembolso
    if (response.includes('refund') || response.includes('reembolso')) {
      // Extraer monto (simplificado)
      const match = response.match(/\$(\d+)/);
      if (match) {
        const amount = parseInt(match[1]);
        if (amount <= 50) { // Límite de auto-aprobación
          await this.processRefund(userId, amount);
        }
      }
    }
    
    // Detectar si necesita escalar a humano
    if (response.includes('escalate') || response.includes('human agent')) {
      await this.createSupportTicket(userId, response);
    }
  }
  
  private async processRefund(userId: string, amount: number): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        wallet: { increment: amount }
      }
    });
    
    // Log de la acción
    await this.prisma.aiAction.create({
      data: {
        userId,
        action: 'REFUND',
        amount,
        reason: 'AI-approved refund'
      }
    });
  }
  
  private async createSupportTicket(userId: string, context: string): Promise<void> {
    await this.prisma.supportTicket.create({
      data: {
        userId,
        status: 'OPEN',
        priority: 'MEDIUM',
        context,
        source: 'AI_ESCALATION'
      }
    });
  }
}
```

---

## 📡 API ENDPOINTS

```typescript
// src/ai/ai.controller.ts
import { Controller, Post, Body, UseGuards, Req } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UserSupportAgentService } from './agents/user-support-agent.service';

@Controller('ai')
export class AiController {
  constructor(
    private userSupportAgent: UserSupportAgentService
  ) {}
  
  /**
   * Chat con agente de soporte
   * POST /ai/chat
   */
  @Post('chat')
  @UseGuards(JwtAuthGuard)
  async chat(
    @Req() req: any,
    @Body() body: { message: string }
  ) {
    const userId = req.user.id;
    const response = await this.userSupportAgent.handleUserQuery(
      userId,
      body.message
    );
    
    return {
      success: true,
      response,
      timestamp: new Date()
    };
  }
}
```

---

## 📊 SCHEMA DE PRISMA

```prisma
// prisma/schema.prisma

model Conversation {
  id        String    @id @default(uuid())
  userId    String    @map("user_id")
  language  String    @default("en")
  isActive  Boolean   @default(true) @map("is_active")
  createdAt DateTime  @default(now()) @map("created_at")
  updatedAt DateTime  @updatedAt @map("updated_at")
  
  user      User      @relation(fields: [userId], references: [id])
  messages  Message[]
  
  @@map("conversations")
}

model Message {
  id             String       @id @default(uuid())
  conversationId String       @map("conversation_id")
  role           String       // 'user' | 'assistant'
  content        String       @db.Text
  language       String       @default("en")
  createdAt      DateTime     @default(now()) @map("created_at")
  
  conversation   Conversation @relation(fields: [conversationId], references: [id])
  
  @@map("messages")
}

model AiAction {
  id        String   @id @default(uuid())
  userId    String   @map("user_id")
  action    String   // 'REFUND', 'ESCALATE', etc.
  amount    Float?
  reason    String?
  createdAt DateTime @default(now()) @map("created_at")
  
  user      User     @relation(fields: [userId], references: [id])
  
  @@map("ai_actions")
}

model SupportTicket {
  id        String   @id @default(uuid())
  userId    String   @map("user_id")
  status    String   @default("OPEN") // 'OPEN', 'IN_PROGRESS', 'RESOLVED'
  priority  String   @default("MEDIUM") // 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'
  context   String   @db.Text
  source    String   // 'AI_ESCALATION', 'USER_REQUEST', etc.
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")
  
  user      User     @relation(fields: [userId], references: [id])
  
  @@map("support_tickets")
}
```

---

## 🧪 EJEMPLO DE USO

```typescript
// Ejemplo de conversación multi-idioma

// Usuario escribe en español
User: "Hola, mi conductor canceló el viaje"

// IA detecta español y responde en español
AI: "Lamento mucho eso. Déjame ayudarte de inmediato.
     He asignado un nuevo conductor que llegará en 3 minutos.
     Como compensación, he agregado $5 a tu wallet.
     ¿Hay algo más en lo que pueda ayudarte?"

// Usuario cambia a inglés
User: "Thanks! How can I see my trip history?"

// IA detecta inglés y responde en inglés
AI: "You're welcome! To view your trip history:
     1. Open the app
     2. Tap on the menu icon (☰)
     3. Select 'Trip History'
     
     You'll see all your past trips with details.
     Is there anything else I can help you with?"
```

---

## 📦 INSTALACIÓN

```bash
# Instalar dependencias
npm install openai franc

# Crear tablas en DB
npx prisma migrate dev --name add_ai_tables

# Configurar .env
OPENAI_API_KEY=sk-...
```

---

## 🚀 PRÓXIMOS PASOS

1. **Implementar agente Guardian** (auto-healing)
2. **Agregar más idiomas**
3. **Entrenar con datos reales de JoltCab**
4. **Dashboard de métricas de IA**
5. **A/B testing de respuestas**

---

**Documento creado**: Octubre 2025  
**Para**: JoltCab - Sistema de Agentes IA Multi-idioma
