# Replit.md - Business Network Services Platform

## Overview

This is a full-stack web application for a telecommunications business service provider called "Деловая сеть" (Business Network). The platform enables businesses to order and manage various network services including internet connectivity, telephony, electronic signatures, and network infrastructure. The application features a modern React frontend with a Node.js/Express backend, PostgreSQL database with Drizzle ORM, and Replit authentication.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with Vite build tool
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack Query (React Query) for server state
- **UI Components**: Radix UI components with Tailwind CSS styling
- **Component Library**: shadcn/ui for consistent design system
- **Type Safety**: TypeScript throughout the application

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Authentication**: Replit Auth with OpenID Connect
- **Session Management**: Express sessions with PostgreSQL store
- **API Design**: RESTful API endpoints with JSON responses

### Database Design
The application uses PostgreSQL with the following key tables:
- **users**: User profiles with business information (UNP, organization details)
- **services**: Available telecommunications services
- **userServices**: Active user service subscriptions
- **orders**: Service orders with status tracking
- **supportTickets**: Customer support system
- **certificates**: Electronic signature certificates
- **documents**: Document management
- **trafficStats**: Network usage analytics
- **sessions**: Session storage for authentication

## Key Components

### Authentication System
- Replit Auth integration with OpenID Connect
- Session-based authentication with PostgreSQL storage
- User profile management with business-specific fields
- Protected routes requiring authentication

### Service Management
- Service catalog with different types (internet, telephony, signature, network)
- User service subscriptions with status tracking
- Order management system with status history
- Traffic monitoring and analytics

### User Interface Components
- **Landing Page**: Public marketing page with service information
- **Personal Cabinet**: Authenticated user dashboard
- **Service Order**: Multi-step service ordering process
- **Admin Panel**: Administrative interface (Ctrl+Shift+A shortcut)
- **Chat Bot**: Customer support chatbot
- **Knowledge Base**: FAQ and documentation system

### Real-time Features
- Traffic statistics visualization with charts
- Order status tracking
- Support ticket system
- Document management

## Data Flow

1. **Authentication Flow**: Users authenticate via Replit Auth → Session created → User profile loaded
2. **Service Ordering**: Browse services → Fill order form → Submit order → Track status
3. **Dashboard**: Load user services → Display analytics → Show recent activity
4. **Support**: Create tickets → Chat with bot → Access knowledge base

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL database connection
- **drizzle-orm**: Type-safe database ORM
- **@tanstack/react-query**: Server state management
- **@radix-ui/***: UI component primitives
- **express**: Web server framework
- **passport**: Authentication middleware

### Development Tools
- **Vite**: Build tool and dev server
- **TypeScript**: Type safety
- **Tailwind CSS**: Utility-first CSS framework
- **ESBuild**: Production bundling

## Deployment Strategy

### Replit Environment
- **Modules**: nodejs-20, web, postgresql-16
- **Build Process**: Vite build for frontend, esbuild for backend
- **Port Configuration**: Internal port 5000, external port 80
- **Auto-scaling**: Configured for autoscale deployment target

### Database Setup
- PostgreSQL 16 with Drizzle migrations
- Connection via DATABASE_URL environment variable
- Session storage in dedicated sessions table
- Automated schema management with drizzle-kit

### Environment Variables
- `DATABASE_URL`: PostgreSQL connection string
- `SESSION_SECRET`: Session encryption key
- `REPL_ID`: Replit application identifier
- `ISSUER_URL`: OpenID Connect issuer (defaults to Replit)

## User Preferences

Preferred communication style: Simple, everyday language.

## Changelog

Changelog:
- June 24, 2025. Initial setup
- June 24, 2025. Added full navigation system with dedicated pages:
  - Services page with all company services (network security, home internet, business internet, student internet, guest WiFi)
  - Solutions page showcasing real client implementations (Euroopt, Pizza Tempo, Priorbank, Hippo)
  - Support page with interactive chatbot and FAQ system
  - About page with company information and values
  - Updated navigation with proper routing using Wouter
  - Enhanced landing page with prominent Personal Cabinet button
  - Added scroll animations and improved visual appeal
- June 24, 2025. Major feature implementation:
  - Updated company contact information: 220004, Республика Беларусь, г. Минск, ул. К. Цеткин, 51, 6 этаж, ст. метро Фрунзенская, +375 17 203-01-01
  - Implemented certificate purchase system with 5 types of network security certificates
  - Added comprehensive document management with detailed corporate policies (Privacy Policy, Cookie Policy, Licenses)
  - Integrated billing system with ERIP and card payment options
  - Removed Settings section from personal cabinet
  - Built full admin panel with login system (admin/123) accessible via Ctrl+Shift+A
  - Enhanced support system with FAQ and contact form functionality
  - Removed all electronic signature references per requirements
- June 24, 2025. Authentication and UX improvements:
  - Replaced Replit authentication with simple custom authentication system
  - Added comprehensive 2025 Privacy Policy and Terms of Use documents (full legal texts)
  - Enhanced Documents section to display all documents directly without extra clicks
  - Improved billing system with card validation and QR code ERIP payments
  - Added QR code scanning simulation for automatic balance replenishment
  - Fixed solutions page to display real client logos properly
- June 24, 2025. Enhanced authentication and document system:
  - Fixed AuthProvider context issues and completed authentication system replacement
  - Created comprehensive Privacy Policy and Terms of Use texts for 2025 in Belarusian legal context
  - Removed document view buttons - all documents now display directly in tabs
  - Enhanced billing system with full card data validation (Luhn algorithm, expiry, CVV)
  - Added QR code generation and scanning simulation for ERIP payments
  - QR codes automatically trigger balance replenishment when "scanned" (8-second simulation)
- June 24, 2025. Custom authentication system implementation:
  - Completely replaced Replit Auth with custom session-based authentication
  - Added modal login/registration system with comprehensive user fields
  - Database schema updated with password field and business information fields
  - Admin user auto-created: admin@admin.by / admin
  - Session management with express-session and PostgreSQL storage
  - Full integration with existing API endpoints and user data flow
- June 24, 2025. Fixed critical support system and payment issues:
  - Payment system works correctly - QR codes process payments cross-device via server-side tracking
  - Fixed admin response system - messages now saved to database and displayed to users
  - Added fallback authentication for ticket messages to ensure users see admin responses
  - Database contains working ticket messages with proper admin responses
- June 25, 2025. Final system improvements and bug fixes:
  - Added ChatBot component to support page for consistent user experience
  - Converted all currency displays to BYN throughout the system
  - Fixed balance persistence after page refresh by fetching user data from database
  - Implemented real-time payment processing with database balance updates
  - Fixed admin message saving to database with proper sender identification
  - Removed duplicate case statements and syntax errors in PersonalCabinetPage
  - Enhanced traffic statistics with 20-71 Mbps range and real-time monitoring
- June 25, 2025. Critical admin panel and user experience fixes:
  - Fixed admin@admin.by interface to show 4 special admin tabs (Analytics, Users, Orders, Messages)
  - Restored user message display functionality - users now see admin responses correctly
  - Enhanced admin orders section with user email, service details, and status management
  - Added certificate orders to admin panel view (CERT-xxx format)
  - Implemented order status change functionality for administrators
  - Fixed message invalidation to update user interface after admin responses