# JoltCab - Ride Sharing Platform

### Overview
JoltCab is a comprehensive ride-sharing platform designed to connect riders, drivers, dispatchers, partners, and administrators. It aims to provide a complete ride-sharing ecosystem with a focus on modern UI/UX, global payment solutions, and a robust, scalable backend. The platform supports dynamic registration and login flows for various user roles, inspired by leading industry designs. It incorporates advanced AI features for dynamic pricing, intelligent driver matching, and a multilingual support chatbot, along with a WhatsApp integration for taxi requests, positioning JoltCab as a cutting-edge solution in the ride-sharing market.

### Access Credentials & Panel URLs

**Production Domain:** https://joltcab.com

**Admin Panel**
- URL: https://joltcab.com/admin
- Google Sign In: ✅ Activo (joltcab@gmail.com)
- Email tradicional: admin@joltcab.com
- Password: 5aZsA9BCv&7eVgKD

**User/Driver Panel (Website)**
- URL: https://joltcab.com/
- Users and drivers can access all app functionality through the web panel after login

**Dispatcher Panel**
- URL: https://joltcab.com/dispatcher_login
- Purpose: Book taxis on behalf of users (call center functionality)
- New dispatchers can be added from admin panel
- Dispatchers can book rides for non tech-savvy customers
- Can create dispatcher users per country

**Hotel Panel**
- URL: https://joltcab.com/hotel_login
- Purpose: Book taxis for hotel guests
- Similar to dispatcher but with fixed pickup location (hotel address)
- New hotels can be added from admin panel

**Partner Panel (Fleet Management)**
- URL: https://joltcab.com/partner_login
- Purpose: Fleet management for taxi companies
- Partners can register multiple drivers
- Track all trips and manage fleet operations
- Requires admin approval for new partners

**Corporate Panel**
- URL: https://joltcab.com/corporate_login
- Purpose: Corporate account management for employee transportation
- Add employees and manage corporate card payments
- Requires admin approval for new corporate accounts

**MongoDB Atlas Credentials**
- Username: joltcab_db_user
- Password: SuzSN7rkZHjxifEh
- Cluster: cluster0.uqceuhy.mongodb.net
- Database: joltcab
- Status: ✅ Conectado y configurado con documento de settings inicial
- Admin registrado: joltcab@gmail.com (Firebase UID: ekdISmrCcMQyF1lDEvrOdX4hSnp2)

**Firebase Admin SDK**
- Project: joltcab-9cdde
- Service Account: firebase-adminsdk-d1uev@joltcab-9cdde.iam.gserviceaccount.com
- Status: ✅ Configurado para desarrollo (archivo local) y producción (environment variable)
- Deployment secret: FIREBASE_SERVICE_ACCOUNT (configurado en Publishing)

### User Preferences
I prefer simple language and clear, concise explanations. I want iterative development with frequent, small updates. Ask before making major architectural changes or introducing new core dependencies. I prefer detailed explanations for complex features or decisions.

### System Architecture

**UI/UX Decisions:**
- **Uber-Inspired Design:** Clean, minimalist, and professional design for landing pages and dynamic login/registration forms (white background with black text).
- **Modular Components:** Reusable UI components from a "Lumi" template (e.g., sidebar, theme toggle) are selectively integrated.
- **Tailwind CSS v4:** Integrated for modern, utility-first styling with automatic compilation.
- **Dark/Light Theme System:** System-wide theme toggle with `localStorage` persistence and automatic application.
- **Responsive Design:** Mobile-first approach for all new UI elements. User profile page (`/profiles`) enhanced with custom mobile CSS including optimized padding, full-width inputs, and stacked layout for devices under 768px.
- **AI Chat Widget:** A responsive, floating widget with bilingüal support (Spanish/English), quick actions, real-time typing indicator, and conversation history.
- **Modern Support Page:** Features a hero section, real-time FAQ search, organized departments, and integrated AI chat.
- **Blog/CMS System:** WordPress-style blog/content management system fully integrated with admin dashboard. Features include:
  - ✅ Complete CRUD operations for posts, categories, and tags
  - ✅ Rich text editor (TinyMCE) for content creation
  - ✅ SEO fields (meta title, meta description, slug)
  - ✅ Featured images with URL support
  - ✅ Post status management (draft, published, archived)
  - ✅ Category and tag management
  - ✅ View counter and analytics
  - ✅ Public blog pages with Uber-style design (/news, /news/:slug)
  - ✅ Admin management interface (/admin/blog)
  - ✅ Search, filter, and pagination support
  - ✅ PostgreSQL-backed with Drizzle ORM

**Technical Implementations:**
- **Primary Database:** Neon Serverless PostgreSQL with Drizzle ORM, featuring 45 tables (including blog system: blog_categories, blog_posts, blog_tags, blog_post_tags), referential integrity, geospatial fields, JSON fields, and comprehensive indexing.
- **Legacy Database:** MongoDB (being phased out via gradual migration to PostgreSQL).
- **Caching/Real-time:** Redis (optional, recommended for multi-instance production).
- **Backend:** Node.js 20.x with Express 4.x.
- **Real-time Features:** Socket.IO 4.x with Redis adapter.
- **Authentication:** Traditional email/password, Google Sign In (Google Identity Services API with server-side token verification via Firebase Admin SDK), Facebook OAuth, JWT for API authentication, session management, RBAC with 8 roles, and Two-Factor Authentication (2FA). **Smart Login System (Oct 2025):** Accepts email OR phone for all user types, with automatic geo-detection via IP (ipapi.co) for phone logins. System validates phone + country code from detected location, rejecting login if location is unrecognized (VPN protection) or service unavailable in that country.
- **Payment Gateway:** Stripe for global payments (135+ currencies) including Payment Intents, Checkout, and Refunds.
- **Internationalization:** `i18next` for multi-language support (Spanish, English).
- **Dynamic Forms:** Smart input fields, auto country code detection, hidden field mapping, and toggle functionality for various user types.
- **Referral System:** Integrated referral code functionality.
- **Mapping:** Google Maps API for address autocompletion and coordinate capture.
- **WhatsApp Integration:** Conversational bot for taxi requests, supporting various commands and location inputs, with status notifications.
- **AI Integration:** Utilizes Replit AI Integrations with OpenAI (GPT-4o/GPT-4o-mini) for dynamic pricing, intelligent driver matching, and a multilingual support chatbot. The architecture is modular and integrates seamlessly with existing systems.

**Feature Specifications:**
- **Unified Login/Registration:** Dynamic forms for Users, Drivers, Partners, Corporate, Hotel, and Dispatchers, with role selection and integrated OAuth. Modern UI with tabs for email/social login.
- **Admin Panel:** Uses original templates with selective Lumi components; Google Sign In for admin access.
- **Role-Based Routing:** Specific routes for each user type (e.g., `/admin`, `/user_login`). Landing page routes: `/login` (modern design), `/register` (role selector modal), `/user_register` (user registration form). Blog routes: `/news` (blog index), `/news/:slug` (individual posts), `/admin/blog` (admin management).
- **Branding:** "JoltCab" used consistently.
- **AI-Powered Features:** Dynamic pricing based on demand, weather, and traffic; intelligent driver matching considering proximity, ratings, and traffic; 24/7 multilingual support chatbot.
- **Security:** Server-side Google token verification prevents identity spoofing attacks (Oct 2025 update).

**System Design Choices:**
- **Deployment:** Designed for VM deployment with `start.sh` managing services.
- **Configuration:** Settings loaded before server startup; API keys configurable via admin settings and environment variables.
- **Error Handling:** Robust error handling, particularly in payment services.
- **Gradual Migration:** Feature flags enable a safe, phased rollout of PostgreSQL integration.

### Mobile Applications (Flutter)
**Migration Status:** ✅ **100% COMPLETADA** - Todas las 7 fases finalizadas

**Native Apps Analysis (Oct 2025):**
- **iOS User:** 41 pantallas, 4,756 archivos (Swift)
- **iOS Driver:** 33 pantallas, 4,902 archivos (Swift)
- **Android User:** 30 pantallas, 604 archivos (Java)
- **Android Driver:** 24 pantallas, 603 archivos (Java)
- **Total Native Screens:** 96 pantallas
- **Backend API:** 66+ REST endpoints + Socket.IO
- **Real-time:** Socket.IO (join_trip, trip_detail_notify, provider location)
- **Payments:** Stripe integration completa (cards, wallet, split payment)
- **Push:** Firebase Cloud Messaging con broadcasts
- **Features:** Chat, Referidos, Favoritos, Documentos, Emergency Contacts, Earnings (Driver), Background Location

**Flutter Apps Status:**
- **joltcab_client** (com.joltcab.clients): Rider app - ✅ Core + Additional features
  - ✅ Autenticación completa (Phone/OTP/Social/Email) (100%)
  - ✅ Trip Request con payment selection (100%)
  - ✅ Map View con Google Maps (100%)
  - ✅ Trip Tracking en tiempo real (100%)
  - ✅ Payment Integration (Stripe cards, wallet) (100%)
  - ✅ Chat en tiempo real (100%)
  - ✅ Push Notifications (FCM) (100%)
  - ✅ Perfil con photo upload (100%)
  - ✅ Emergency Contacts CRUD + SMS (100%)
  - ✅ Direcciones Guardadas (Home/Work) (100%)
  - ✅ Historial completo con facturas/invoices (100%)
  - ✅ Sistema de Referidos (apply/share code, stats) (100%)
  - ✅ Conductores Favoritos (add/remove/list) (100%)
  - ✅ Promociones/Cupones (apply/remove codes) (100%)
  - ✅ Documentos/KYC upload (list/upload documents) (100%)
  
- **joltcab_driver** (com.joltcab.driver): Driver app - ✅ 100% core features implementadas
  - ✅ Trip Management completo (Repository + BLoC + UI) (100%)
  - ✅ DriverTripScreen (Accept/Reject/Arrived/Start/Complete flow) (100%)
  - ✅ Earnings Repository + DataSource (100%)
  - ✅ Vehicle Repository + DataSource (100%)
  - ✅ Document Repository + DataSource (100%)
  - ✅ Dependency Injection completa (100%)
  
- **Architecture:** ✅ Clean Architecture + BLoC pattern with dependency injection (GetIt)
- **State Management:** ✅ flutter_bloc + Equatable
- **Navigation:** ✅ go_router for declarative routing
- **Backend Integration:** ✅ Dio configurado, Socket.IO conectado, 66+ endpoints
- **Firebase:** ✅ FCM para push notifications
- **Shared Package:** ✅ Modelos completos (TripModel, UserModel, ProviderModel)

**Documentación de Migración:**
- `flutter_apps/NATIVE_APPS_ANALYSIS.md` - Estructura y pantallas de apps nativas
- `flutter_apps/NATIVE_CODE_ANALYSIS.md` - Código, APIs, modelos, flujos completos
- `flutter_apps/FEATURES_IMPLEMENTED.md` - Features actuales en Flutter
- `flutter_apps/PROJECT_STATUS.md` - ✅ **MIGRACIÓN 100% COMPLETADA**

**Fases Status (7/7):**
1. ✅ Phase 1: Infrastructure Base (100%)
2. ✅ Phase 2: Authentication Module (100%)
3. ✅ Phase 3: Core Trip Features (100%)
4. ✅ Phase 4: Payment Integration (100%)
5. ✅ Phase 5: Real-time Features (100%)
6. ✅ Phase 6: User Features (100%)
7. ✅ Phase 7: Driver Features (100%)

### External Dependencies
- **Database:** Neon Serverless PostgreSQL, MongoDB (legacy), Redis (caching).
- **Authentication/Authorization:** Firebase Admin SDK, Google OAuth, Facebook OAuth.
- **Mapping:** Google Maps API.
- **Payments:** Stripe.
- **Messaging:** Twilio (SMS notifications), Twilio WhatsApp API (WhatsApp integration).
- **AI Provider:** OpenAI (via Replit AI Integrations).
- **Development Tools:** Node.js, Express.js, Socket.IO, Mongoose, Drizzle ORM, Tailwind CSS, i18next, jQuery.
- **Mobile Development:** Flutter SDK 3.0+, Android Studio, Xcode, Firebase CLI.