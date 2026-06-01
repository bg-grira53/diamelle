# Jewelry Shop Management System - Development Roadmap

## Table of Contents
1. [System Overview](#system-overview)
2. [Technology Stack Recommendations](#technology-stack-recommendations)
3. [Phase 1: Requirements & Database Design](#phase-1-requirements--database-design)
4. [Phase 2: Core Backend Development](#phase-2-core-backend-development)
5. [Phase 3: Authentication & User Management](#phase-3-authentication--user-management)
6. [Phase 4: Inventory Management](#phase-4-inventory-management)
7. [Phase 5: Production Workflow System](#phase-5-production-workflow-system)
8. [Phase 6: Worker Portal](#phase-6-worker-portal)
9. [Phase 7: Sales & Billing System](#phase-7-sales--billing-system)
10. [Phase 8: Reporting & Analytics](#phase-8-reporting--analytics)
11. [Phase 9: Testing & Quality Assurance](#phase-9-testing--quality-assurance)
12. [Phase 10: Deployment & Maintenance](#phase-10-deployment--maintenance)

---

## System Overview

### Core Functionalities
- **Inventory Management**: Track raw materials (gold, silver, diamonds, cubic zirconia)
- **Production Workflow**: Design → Creation → Diamond Crimping → Polishing
- **Worker Management**: Assign tasks, track progress, record material usage
- **Sales Management**: Customer orders, pricing, invoicing
- **Billing Compliance**: Tunisian tax laws and invoice requirements
- **Reporting**: Production metrics, inventory levels, sales analytics

### User Roles
1. **Admin**: Full system access, user management, system configuration
2. **Manager**: Inventory management, production oversight, sales
3. **Designer**: Design phase work
4. **Craftsman**: Product creation phase
5. **Stone Setter**: Diamond/stone crimping phase
6. **Polisher**: Polishing phase
7. **Sales Staff**: Customer interaction, billing
8. **Accountant**: Financial reports, tax compliance

---

## Technology Stack Recommendations

### Backend
- **Framework**: NestJS (Node.js framework with TypeScript)
- **Database**: PostgreSQL (relational data) + Redis (caching)
- **ORM**: TypeORM (integrated with NestJS)
- **Authentication**: JWT tokens with Passport.js (NestJS integration)
- **File Upload**: NestJS Multer integration
- **Image Processing**: Sharp (Node.js)
- **File Storage**: Local filesystem, AWS S3, or Cloudinary
- **QR Code**: qrcode (Node.js)
- **Barcode**: bwip-js (Node.js)
- **Validation**: class-validator and class-transformer (NestJS)
- **API Documentation**: Swagger (built-in NestJS support)

### Frontend
- **Framework**: Angular 17+ with TypeScript
- **UI Library**: Angular Material or PrimeNG
- **State Management**: NgRx or Akita
- **Forms**: Angular Reactive Forms with custom validators
- **HTTP Client**: Angular HttpClient with interceptors
- **Charts**: ng2-charts or ngx-charts
- **File Upload**: ngx-file-drop or Angular Material File Upload
- **QR Scanner**: ngx-scanner or html5-qrcode wrapper
- **Camera Access**: Angular HTML5 getUserMedia API wrapper
- **Image Preview**: ngx-image-zoom or custom lightbox component
- **Routing**: Angular Router with guards

### Additional Tools
- **API Documentation**: Swagger/OpenAPI (NestJS @nestjs/swagger)
- **Task Queue**: Bull (NestJS @nestjs/bull integration)
- **Email Service**: SendGrid or Nodemailer (NestJS integration)
- **PDF Generation**: PDFKit or Puppeteer (for invoices)
- **QR Code Generation**: qrcode (Node.js)
- **Barcode Generation**: bwip-js (Node.js)
- **Image Processing**: Sharp (Node.js)
- **File Storage**: Local filesystem, AWS S3 (@nestjs/aws-sdk), or Cloudinary
- **Version Control**: Git with GitHub/GitLab
- **Testing**: Jest (NestJS), Karma/Jasmine (Angular)
- **Logging**: Winston or NestJS built-in Logger
- **Caching**: @nestjs/cache-manager with Redis

---

## Phase 1: Requirements & Database Design

### Step 1.1: Define Detailed Requirements Document
Create a comprehensive requirements specification covering:
- Functional requirements for each module
- Non-functional requirements (performance, security)
- User stories for each role
- Business rules and constraints

### Step 1.2: Database Schema Design

#### Core Tables to Create:

**Users & Authentication**
```sql
users
- id (PK)
- username
- email
- password_hash
- role (ENUM: admin, manager, designer, craftsman, stone_setter, polisher, sales, accountant)
- first_name
- last_name
- phone
- hire_date
- is_active
- created_at
- updated_at

user_sessions
- id (PK)
- user_id (FK)
- token
- refresh_token
- expires_at
- ip_address
- user_agent
- created_at
```

**Raw Materials Inventory**
```sql
materials
- id (PK)
- material_type (ENUM: gold, silver, platinum, other_metal)
- purity (e.g., 18k, 24k, 925)
- color (for gold: yellow, white, rose, green) -- Couleur de l'or
- quantity_grams
- cost_per_gram -- Prix par gramme (automatically updated from global settings)
- supplier_id (FK)
- purchase_date
- notes
- created_at
- updated_at

-- Global pricing configuration for materials
material_pricing
- id (PK)
- material_type (gold, silver, platinum)
- purity (18k, 24k, etc.)
- color (yellow, white, rose, green) -- For gold only
- price_per_gram -- Prix de référence global
- last_updated
- updated_by (FK to users)

stones
- id (PK)
- categorie (Catégorie: diamond, emerald, ruby, sapphire, other)
- designation (Désignation: specific name/description)
- forme (Forme: round, princess, emerald, cushion, oval, pear, marquise, radiant, etc.)
- type (Type: natural, synthetic, lab-grown)
- palier (Palier: price tier/grade level)
- couleur (Couleur: D, E, F, G, H, I, J, K, L, M, N, etc. for diamonds)
- poids_carats (Poids en carats)
- prix_par_carat (Prix de carat - automatically updated from global settings if applicable)
- qualite (Qualité: general quality grade)
- clarte (Clarté: FL, IF, VVS1, VVS2, VS1, VS2, SI1, SI2, I1, I2, I3)
- coupe (Coupe: Excellent, Very Good, Good, Fair, Poor)
- total_value (Total: poids_carats × prix_par_carat)
- num_certificat (Numéro de Certificat: GIA, IGI, HRD, etc.)
- fournisseur_id (FK to suppliers) -- Fournisseur
- available_carats -- Carats disponibles (for inventory tracking)
- purchase_date
- certification_file -- Optional: file attachment for certificate
- notes
- created_at
- updated_at

-- Global pricing configuration for stones (by category and quality)
stone_pricing
- id (PK)
- categorie (diamond, emerald, ruby, sapphire)
- palier (price tier)
- clarte (clarity grade)
- couleur (color grade)
- coupe (cut grade)
- forme (shape)
- min_carat_weight
- max_carat_weight
- price_per_carat -- Prix de référence global
- last_updated
- updated_by (FK to users)

suppliers
- id (PK)
- name
- contact_person
- email
- phone
- address
- tax_id
- payment_terms
- is_active
- created_at
- updated_at
```

**Product Catalog**
```sql
product_categories
- id (PK)
- name (e.g., rings, necklaces, bracelets, earrings)
- description
- parent_category_id (FK, nullable for hierarchy)
- created_at
- updated_at

products
- id (PK)
- article_number (unique)
- name
- category_id (FK)
- description
- base_weight_grams
- calculated_cost -- Coût calculé automatiquement (materials + stones + labor)
- margin_percentage -- Marge en pourcentage
- minimum_margin_percentage -- Marge minimale autorisée
- retail_price -- Prix de vente (calculated from cost + margin)
- wholesale_price
- labor_cost -- Coût de main d'oeuvre
- image_url
- is_custom
- created_at
- updated_at

-- Global margin configuration
margin_settings
- id (PK)
- category_id (FK, nullable for global settings)
- minimum_margin_percentage -- Marge minimale globale
- recommended_margin_percentage -- Marge recommandée
- created_at
- updated_at
```

**Production Workflow**
```sql
production_orders
- id (PK)
- order_number (unique)
- product_id (FK, nullable if custom)
- customer_id (FK, nullable)
- quantity
- status (ENUM: pending, in_design, in_production, in_setting, in_polishing, completed, cancelled)
- priority (ENUM: low, normal, high, urgent)
- estimated_completion_date
- actual_completion_date
- qr_code_url (URL to QR code image)
- notes
- created_by (FK to users)
- created_at
- updated_at

production_phases
- id (PK)
- production_order_id (FK)
- phase_name (ENUM: design, creation, stone_setting, polishing)
- assigned_to (FK to users)
- status (ENUM: pending, in_progress, completed, on_hold)
- start_date
- end_date
- estimated_hours
- actual_hours
- notes
- created_at
- updated_at

production_attachments
- id (PK)
- production_order_id (FK)
- production_phase_id (FK, nullable)
- attachment_type (ENUM: design_sketch, reference_image, work_in_progress, completed_photo, other)
- file_name
- file_path
- file_url
- file_size
- mime_type
- caption
- uploaded_by (FK to users)
- uploaded_at
- created_at

material_usage
- id (PK)
- production_order_id (FK)
- production_phase_id (FK)
- material_id (FK, nullable)
- stone_id (FK, nullable)
- quantity_used (grams or carats)
- cost
- recorded_by (FK to users)
- recorded_at
- notes
```

**Stone Usage Tracking**
```sql
stone_usage_details
- id (PK)
- production_order_id (FK)
- production_phase_id (FK)
- stone_id (FK)
- stone_type
- is_full_stone (boolean)
- carat_weight
- number_of_stones
- cost_per_carat
- total_cost
- recorded_by (FK to users)
- recorded_at
- notes
```

**Sales & Customers**
```sql
customers
- id (PK)
- customer_code (unique)
- first_name
- last_name
- email
- phone
- address
- city
- postal_code
- tax_id (MF - Matricule Fiscale for businesses)
- customer_type (ENUM: individual, business)
- is_active
- created_at
- updated_at

sales_orders
- id (PK)
- order_number (unique)
- customer_id (FK)
- order_date
- delivery_date
- status (ENUM: draft, confirmed, in_production, ready, delivered, cancelled)
- subtotal
- discount_amount
- discount_percentage
- margin_percentage -- Marge appliquée
- is_below_minimum_margin -- Indicateur si en dessous de la marge minimale
- margin_override_reason -- Raison si marge inférieure acceptée
- margin_approved_by (FK to users) -- Qui a approuvé la marge inférieure
- tax_amount
- total_amount
- payment_status (ENUM: pending, partial, paid)
- notes
- created_by (FK to users)
- created_at
- updated_at

sales_order_items
- id (PK)
- sales_order_id (FK)
- product_id (FK)
- production_order_id (FK, nullable)
- quantity
- cost_price -- Prix de revient
- unit_price -- Prix de vente unitaire
- margin_percentage -- Marge sur cet article
- discount_amount
- tax_rate
- tax_amount
- total_amount
- notes

-- Price history for tracking global price changes
price_history
- id (PK)
- price_type (ENUM: material, stone)
- material_type (gold, silver, platinum, etc.)
- stone_categorie (diamond, emerald, etc.)
- purity (for materials)
- color (for materials)
- clarte (for stones)
- couleur (for stones)
- old_price_per_unit
- new_price_per_unit
- change_percentage
- changed_by (FK to users)
- reason
- created_at

-- Margin alerts for sales below minimum
margin_alerts
- id (PK)
- sales_order_id (FK)
- product_id (FK)
- proposed_margin
- minimum_margin
- difference
- sales_person_id (FK to users)
- status (ENUM: pending, approved, rejected)
- approved_by (FK to users)
- approval_reason
- created_at
- resolved_at
```

**Invoicing (Tunisian Compliance)**
```sql
invoices
- id (PK)
- invoice_number (unique, format: YEAR/SEQUENCE)
- sales_order_id (FK)
- customer_id (FK)
- invoice_date
- due_date
- invoice_type (ENUM: standard, proforma, credit_note)
- subtotal
- discount_amount
- taxable_amount
- tva_amount (TVA = VAT in Tunisia, typically 19%)
- timbre_fiscal (stamp duty, 0.600 TND for amounts > 1000 TND)
- total_amount_ht (hors taxes - before tax)
- total_amount_ttc (toutes taxes comprises - including tax)
- payment_status (ENUM: unpaid, partial, paid, overdue)
- payment_method (ENUM: cash, check, bank_transfer, credit_card)
- notes
- created_by (FK to users)
- created_at
- updated_at

invoice_items
- id (PK)
- invoice_id (FK)
- description
- quantity
- unit_price
- discount_percentage
- discount_amount
- subtotal
- tva_rate
- tva_amount
- total_ttc
```

**Payments**
```sql
payments
- id (PK)
- invoice_id (FK)
- payment_date
- amount
- payment_method
- reference_number
- notes
- recorded_by (FK to users)
- created_at
```

**Audit & Activity Log**
```sql
activity_logs
- id (PK)
- user_id (FK)
- action_type (e.g., create, update, delete, login, logout)
- entity_type (e.g., production_order, invoice, user)
- entity_id
- old_values (JSONB)
- new_values (JSONB)
- ip_address
- created_at
```

### Step 1.3: Create Entity Relationship Diagram
Generate an ERD showing all table relationships and constraints.

### Step 1.4: Define Database Constraints & Indexes
- Primary keys, foreign keys
- Unique constraints (article numbers, invoice numbers)
- Check constraints (positive quantities, valid dates)
- Indexes for frequently queried columns (status fields, dates, foreign keys)

---

## Phase 2: Core Backend Development

### Step 2.1: Project Setup
1. Initialize project repository
2. Set up NestJS project structure:
   ```
   /backend
     /src
       /config           (database, environment configs)
       /common           (shared utilities, decorators, guards)
         /decorators
         /guards
         /interceptors
         /filters
       /modules
         /auth           (authentication module)
           /dto
           /entities
           /guards
           /strategies
           auth.controller.ts
           auth.service.ts
           auth.module.ts
         /users          (user management module)
           /dto
           /entities
           users.controller.ts
           users.service.ts
           users.module.ts
         /materials      (materials management)
         /stones         (stones management)
         /production     (production orders & phases)
         /attachments    (photo/file management)
         /barcode        (QR/barcode functionality)
         /invoices       (invoicing system)
         /reports        (reports & analytics)
         /export         (data export)
       /database
         /migrations
         /seeds
       app.module.ts
       main.ts
     /uploads            (file storage directory)
       /qr-codes         (QR code images)
       /photos           (production photos)
       /thumbnails       (image thumbnails)
     /test               (e2e and unit tests)
   
   /frontend
     /src
       /app
         /core           (singleton services, guards, interceptors)
           /services
           /guards
           /interceptors
           /models
         /shared         (shared components, directives, pipes)
           /components
           /directives
           /pipes
         /features       (feature modules)
           /auth
           /dashboard
           /production
           /inventory
           /sales
           /reports
           /worker-portal
         /layouts        (layout components)
       /assets
       /environments
   ```

3. Install NestJS dependencies:
   ```bash
   # Create NestJS project
   npm i -g @nestjs/cli
   nest new backend
   cd backend
   
   # Core dependencies
   npm install @nestjs/config @nestjs/typeorm typeorm pg
   npm install @nestjs/passport passport passport-jwt passport-local
   npm install @nestjs/jwt bcrypt
   npm install @nestjs/platform-express @nestjs/common @nestjs/core
   npm install class-validator class-transformer
   
   # File upload and processing
   npm install @nestjs/platform-express multer
   npm install @types/multer --save-dev
   npm install sharp
   
   # QR and Barcode
   npm install qrcode bwip-js
   npm install @types/qrcode --save-dev
   
   # PDF and Excel
   npm install pdfkit exceljs
   npm install @types/pdfkit --save-dev
   
   # Swagger documentation
   npm install @nestjs/swagger swagger-ui-express
   
   # Caching
   npm install @nestjs/cache-manager cache-manager
   npm install cache-manager-redis-store redis
   
   # Task queue
   npm install @nestjs/bull bull
   npm install @types/bull --save-dev
   
   # Email
   npm install @nestjs-modules/mailer nodemailer
   
   # Utilities
   npm install helmet
   npm install @nestjs/throttler
   npm install winston nest-winston
   
   # AWS S3 (optional)
   npm install @aws-sdk/client-s3
   
   # Testing
   npm install --save-dev @nestjs/testing jest ts-jest supertest
   npm install --save-dev @types/jest @types/supertest
   ```

4. Install Angular dependencies:
   ```bash
   # Create Angular project
   npm install -g @angular/cli
   ng new frontend
   cd frontend
   
   # Angular Material
   ng add @angular/material
   
   # Additional UI components
   npm install primeng primeicons
   
   # State management
   npm install @ngrx/store @ngrx/effects @ngrx/entity @ngrx/store-devtools
   
   # Charts
   npm install ng2-charts chart.js
   
   # File upload
   npm install ngx-file-drop
   
   # QR Scanner
   npm install html5-qrcode
   npm install @types/html5-qrcode --save-dev
   
   # Image handling
   npm install ngx-image-zoom
   
   # HTTP interceptors and services
   npm install jwt-decode
   npm install @types/jwt-decode --save-dev
   
   # Date handling
   npm install date-fns
   
   # Utilities
   npm install lodash-es
   npm install @types/lodash-es --save-dev
   ```

5. Configure environment variables (.env file for NestJS):
   ```
   NODE_ENV=development
   PORT=3000
   
   # Database
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=jewelry_shop
   DB_USER=postgres
   DB_PASSWORD=your_password
   DB_SYNCHRONIZE=false  # Set to false in production
   DB_LOGGING=true
   
   # JWT
   JWT_SECRET=your_super_secret_jwt_key
   JWT_REFRESH_SECRET=your_refresh_token_secret
   JWT_EXPIRE=1800s
   JWT_REFRESH_EXPIRE=7d
   
   # File Upload
   MAX_FILE_SIZE=10485760
   UPLOAD_DIR=./uploads
   
   # Redis
   REDIS_HOST=localhost
   REDIS_PORT=6379
   REDIS_PASSWORD=
   
   # Storage (if using S3)
   AWS_ACCESS_KEY_ID=your_aws_key
   AWS_SECRET_ACCESS_KEY=your_aws_secret
   AWS_BUCKET_NAME=your_bucket_name
   AWS_REGION=us-east-1
   
   # Email
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your_email@gmail.com
   SMTP_PASSWORD=your_app_password
   
   # Frontend URL (for CORS)
   FRONTEND_URL=http://localhost:4200
   
   # API Rate Limiting
   THROTTLE_TTL=60
   THROTTLE_LIMIT=100
   ```

6. Configure Angular environment files:
   ```typescript
   // src/environments/environment.ts
   export const environment = {
     production: false,
     apiUrl: 'http://localhost:3000/api/v1',
     uploadUrl: 'http://localhost:3000/uploads'
   };
   
   // src/environments/environment.prod.ts
   export const environment = {
     production: true,
     apiUrl: 'https://api.jewelryshop.com/api/v1',
     uploadUrl: 'https://api.jewelryshop.com/uploads'
   };
   ```

7. Set up TypeORM database connection

### Step 2.2: Create Database Models (TypeORM Entities)
Implement all database entities with TypeORM decorators:
- Entity definitions with column types
- Relationships (OneToMany, ManyToOne, ManyToMany)
- Validation decorators (class-validator)
- Lifecycle hooks (BeforeInsert, AfterInsert, etc.)
- Custom repository methods
- Entity subscribers for complex logic

Example entity structure:
```typescript
// src/modules/users/entities/user.entity.ts
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Exclude } from 'class-transformer';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  username: string;

  @Column({ unique: true })
  email: string;

  @Column()
  @Exclude()
  password: string;

  @Column({
    type: 'enum',
    enum: ['admin', 'manager', 'designer', 'craftsman', 'stone_setter', 'polisher', 'sales', 'accountant']
  })
  role: string;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ type: 'date', nullable: true })
  hireDate: Date;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => ProductionPhase, phase => phase.assignedUser)
  assignedPhases: ProductionPhase[];
}
```

### Step 2.3: Set Up NestJS Middleware, Guards, and Interceptors
1. **Exception Filters**: Global exception handling
2. **Logging Interceptor**: Log all requests and responses
3. **Transform Interceptor**: Standardize API responses
4. **CORS**: Configure allowed origins in main.ts
5. **Throttle Guard**: Rate limiting with @nestjs/throttler
6. **Validation Pipe**: Global validation pipe with class-validator
7. **JWT Auth Guard**: Verify JWT tokens using Passport
8. **Roles Guard**: Check user permissions/roles
9. **File Upload Interceptor**: Handle multipart/form-data with Multer

### Step 2.4: Create Core Utilities and Services
1. **Response Interceptor**: Standardized API response format
2. **Date Utilities**: Date formatting services
3. **Currency Service**: Currency formatting, calculations
4. **Validation Decorators**: Custom validators
5. **File Upload Service**: Image uploads, file validation, storage management
6. **PDF Generator Service**: Invoice PDF generation
7. **Email Service**: Email notifications using @nestjs-modules/mailer
8. **QR Code Service**: Generate QR codes for production orders
9. **Barcode Service**: Generate barcodes for articles
10. **Image Processing Service**: Thumbnail generation, compression with Sharp

---

## Phase 3: Authentication & User Management

### Step 3.1: Authentication System
1. **User Registration API**
   - POST /api/auth/register
   - Validate input, hash password
   - Create user record
   - Return success response

2. **User Login API**
   - POST /api/auth/login
   - Validate credentials
   - Generate JWT access token (15-30 min expiry)
   - Generate refresh token (7-30 days expiry)
   - Create session record
   - Return tokens and user info

3. **Token Refresh API**
   - POST /api/auth/refresh
   - Validate refresh token
   - Generate new access token
   - Return new token

4. **Logout API**
   - POST /api/auth/logout
   - Invalidate tokens
   - Delete session record

5. **Password Reset Flow**
   - POST /api/auth/forgot-password (send reset email)
   - POST /api/auth/reset-password (update password)

### Step 3.2: User Management APIs
1. **List Users**
   - GET /api/users
   - Pagination, filtering, sorting
   - Role-based access control

2. **Get User Details**
   - GET /api/users/:id
   - Return full user profile

3. **Create User**
   - POST /api/users
   - Admin only
   - Validate input, assign role

4. **Update User**
   - PUT /api/users/:id
   - PATCH /api/users/:id
   - Partial or full update

5. **Delete/Deactivate User**
   - DELETE /api/users/:id
   - Soft delete (set is_active = false)

6. **Get Current User Profile**
   - GET /api/users/me
   - Return authenticated user's data

7. **Update Current User Profile**
   - PUT /api/users/me
   - Allow users to update their own info

---

## Phase 4: Inventory Management

### Step 4.1: Materials Management APIs

1. **Raw Materials CRUD**
   - GET /api/materials (list with filters)
   - GET /api/materials/:id
   - POST /api/materials (add new material)
   - PUT /api/materials/:id
   - DELETE /api/materials/:id

2. **Material Purchase Recording**
   - POST /api/materials/purchase
   - Record quantity, cost, supplier
   - Update inventory levels

3. **Material Usage Tracking**
   - Automatic deduction when production phase completes
   - Manual adjustment endpoint if needed
   - GET /api/materials/usage-history

4. **Low Stock Alerts**
   - GET /api/materials/low-stock
   - Configurable threshold per material type

### Step 4.2: Stones Management APIs

1. **Stones Inventory CRUD**
   - GET /api/stones (list with filters)
   - GET /api/stones/:id
   - POST /api/stones (add new batch)
   - PUT /api/stones/:id
   - DELETE /api/stones/:id

2. **Stone Purchase Recording**
   - POST /api/stones/purchase
   - Include certification details
   - Update available carats

3. **Stone Usage Tracking**
   - POST /api/stones/usage (record usage by workers)
   - Track full stones vs. carat amounts
   - Update available inventory

4. **Stone Inventory Reports**
   - GET /api/stones/inventory-report
   - Current stock by type and quality

### Step 4.3: Suppliers Management

1. **Suppliers CRUD**
   - GET /api/fournisseurs
   - GET /api/fournisseurs/:id
   - POST /api/fournisseurs
   - PUT /api/fournisseurs/:id
   - DELETE /api/fournisseurs/:id (soft delete)

2. **Supplier Performance Reports**
   - GET /api/fournisseurs/:id/historique-achats
   - GET /api/fournisseurs/:id/statistiques

### Step 4.4: Global Pricing Management

**Critical Feature: Centralized price management that automatically updates all products**

1. **Material Price Configuration**
   - POST /api/prix/materiaux
   - Input: material_type, purity, color, price_per_gram
   - Updates global reference price
   - Automatically recalculates all product costs using this material
   - Creates price history record
   - Sends notifications to managers

2. **Stone Price Configuration**
   - POST /api/prix/pierres
   - Input: categorie, palier, clarte, couleur, coupe, forme, min_carat, max_carat, price_per_carat
   - Updates global reference price
   - Automatically recalculates all product costs using matching stones
   - Creates price history record

3. **Automatic Price Update Logic**
   ```
   When material/stone price changes:
   1. Identify all products using this material/stone
   2. Recalculate product cost = (materials cost + stones cost + labor cost)
   3. Recalculate retail price = cost × (1 + margin_percentage)
   4. Update product records
   5. Mark products as "prix mis à jour" (price updated)
   6. Generate price change report
   7. Notify relevant users
   ```

4. **Price History**
   - GET /api/prix/historique
   - Filter by date, material type, stone type
   - View price trends over time
   - Export for analysis

5. **Margin Configuration**
   - POST /api/marges/configuration
   - Set minimum_margin_percentage globally or per category
   - Set recommended_margin_percentage
   - All products automatically validate against these margins

### Step 4.5: Margin Validation & Alerts

1. **Real-time Margin Validation**
   - When salesperson enters a price below minimum margin:
     - System immediately alerts: "⚠️ Attention! La marge est inférieure à la marge minimale"
     - Display: Marge proposée vs Marge minimale
     - Require reason for exception
     - Request manager approval

2. **Margin Alert APIs**
   - POST /api/alertes-marges
   - Create alert when margin is below minimum
   - Notify manager immediately
   - Track approval status

3. **Manager Approval Process**
   - GET /api/alertes-marges/en-attente (pending alerts)
   - POST /api/alertes-marges/:id/approuver (approve)
   - POST /api/alertes-marges/:id/rejeter (reject)
   - Record approval reason

4. **Margin Reports**
   - GET /api/rapports/marges
   - Average margins by category
   - Below-minimum margin frequency
   - Salesperson performance on margins

---

## Phase 5: Production Workflow System

### Step 5.1: Production Orders Management

1. **Create Production Order**
   - POST /api/production-orders
   - Input: product details, quantity, priority, customer
   - Auto-generate order number
   - Initialize all phases (design → creation → setting → polishing)
   - Set initial status to "pending"

2. **List Production Orders**
   - GET /api/production-orders
   - Filters: status, priority, date range, assigned worker
   - Pagination and sorting

3. **Get Production Order Details**
   - GET /api/production-orders/:id
   - Include all phases and their status
   - Include material/stone usage records
   - Include timeline/history

4. **Update Production Order**
   - PUT /api/production-orders/:id
   - Update priority, estimated completion, notes
   - Status changes managed through phase completion

5. **Cancel Production Order**
   - POST /api/production-orders/:id/cancel
   - Return unused materials to inventory

### Step 5.2: Production Phases Management

1. **Assign Phase to Worker**
   - POST /api/production-phases/:id/assign
   - Input: worker_id, estimated_hours
   - Send notification to assigned worker

2. **Start Phase**
   - POST /api/production-phases/:id/start
   - Worker initiates work
   - Update status to "in_progress"
   - Record start_date

3. **Complete Phase**
   - POST /api/production-phases/:id/complete
   - Record actual_hours, material/stone usage
   - Update status to "completed"
   - Automatically activate next phase
   - Update production order status

4. **Put Phase On Hold**
   - POST /api/production-phases/:id/hold
   - Reason required
   - Notification to manager

5. **Get Assigned Phases (Worker View)**
   - GET /api/production-phases/my-tasks
   - Filter by status
   - Show priority orders first

### Step 5.3: Material & Stone Usage Recording

1. **Record Material Usage**
   - POST /api/production-phases/:id/materials
   - Input: material_id, quantity_grams, cost
   - Deduct from inventory
   - Link to production phase

2. **Record Stone Usage**
   - POST /api/production-phases/:id/stones
   - Input: stone_id, stone_type, is_full_stone, carat_weight, number_of_stones
   - Calculate cost
   - Deduct from inventory
   - Link to production phase

3. **View Phase Usage History**
   - GET /api/production-phases/:id/usage
   - List all materials and stones used

### Step 5.4: Photo & Attachment Management

1. **Upload Attachments**
   - POST /api/production-orders/:id/attachments
   - Support multiple file uploads
   - File types: images (JPG, PNG, HEIC), PDFs
   - Max file size: 10MB per file
   - Store in local filesystem or cloud storage (S3)
   - Generate thumbnails for images

2. **Attachment Types**
   - Design sketches (uploaded by designers)
   - Reference images (customer requirements)
   - Work-in-progress photos (each phase)
   - Completed product photos (final phase)
   - Certification documents (for stones)

3. **List Attachments**
   - GET /api/production-orders/:id/attachments
   - Filter by attachment_type, phase
   - Include thumbnail URLs

4. **Delete Attachment**
   - DELETE /api/production-attachments/:id
   - Soft delete or permanent removal
   - Delete from storage

5. **View/Download Attachment**
   - GET /api/production-attachments/:id/download
   - Serve file with proper content-type
   - Generate temporary signed URLs (if using cloud storage)

6. **Image Compression**
   - Automatically compress uploaded images
   - Generate multiple sizes (thumbnail, medium, full)
   - Libraries: `sharp` (Node.js) or `Pillow` (Python)

### Step 5.5: Production Workflow Business Logic

Implement automatic workflow progression:
1. When design phase completes → activate creation phase
2. When creation completes → activate stone_setting phase
3. When stone_setting completes → activate polishing phase
4. When polishing completes → mark entire order as "completed"
5. Update inventory after each material/stone usage
6. Calculate total production cost (materials + stones + labor)
7. Generate QR code on order creation

---

## Phase 6: Worker Portal

### Step 6.1: Worker Dashboard UI
Create responsive interface showing:
- Assigned tasks (production phases)
- Current task in progress
- Completed tasks (historical)
- Performance metrics (tasks completed this week/month)

### Step 6.2: Task Selection Interface
1. **My Tasks List**
   - Display production orders assigned to logged-in worker
   - Show: article number, product name, phase, priority, due date
   - Filter: pending, in_progress, completed
   - Sort: priority, due date

2. **Task Details View**
   - Full production order information
   - Design images (if available)
   - Customer requirements
   - Previous phase notes
   - Required materials estimate

3. **Start Working Button**
   - One-click to start a pending task
   - Timer starts automatically
   - Status updates to "in_progress"

### Step 6.3: Material & Stone Usage Form

1. **Material Usage Input**
   - Select material type from dropdown
   - Enter quantity used (grams)
   - Auto-calculate cost based on cost_per_gram
   - Add notes (optional)
   - Validate: sufficient inventory available

2. **Stone Usage Input**
   - Select stone type (diamond, cubic_zirconia, etc.)
   - Radio buttons: Full stone OR Specific carat amount
   - If full stone: Enter number of stones
   - If carat amount: Enter carat weight
   - Auto-calculate cost
   - Add notes (optional)
   - Validate: sufficient inventory available

3. **Multiple Materials/Stones**
   - Allow adding multiple entries
   - Summary table showing all items to be recorded
   - Total cost calculation

4. **Submit Usage**
   - Validation before submission
   - Confirmation dialog
   - Success/error feedback
   - Update inventory in real-time

### Step 6.4: Complete Task Interface
1. **Complete Task Form**
   - Enter actual hours worked
   - Upload final photos (REQUIRED for quality control)
   - Add completion notes
   - Review material/stone usage summary
   - Confirm completion button

2. **Photo Upload During Work**
   - Allow workers to upload progress photos anytime
   - Camera capture from mobile devices
   - Multiple photos per phase
   - Add captions to photos

3. **Validation**
   - Ensure materials/stones recorded
   - Ensure actual hours entered
   - Require at least one completed photo for final phase
   - Confirmation dialog

4. **Post-Completion**
   - Show success message
   - Display uploaded photos in gallery
   - Display next task (if any)
   - Update worker statistics

### Step 6.5: Barcode/QR Code Integration

1. **Generate Barcodes/QR Codes**
   - Auto-generate QR codes for each production order
   - Include order number, article number, product details
   - Store QR code image with production order

2. **Barcode Scanner Integration**
   - Web-based camera scanner (using HTML5 getUserMedia)
   - Mobile app scanner (using device camera)
   - Support multiple formats: QR Code, Code 128, EAN-13
   - Libraries: 
     - Frontend: `html5-qrcode` or `react-qr-reader`
     - Backend: `qrcode` (Node.js) or `qrcode` (Python)

3. **Quick Access Features**
   - Scan article number to instantly load production order
   - Scan to start working on a task
   - Scan to record material/stone usage
   - Scan finished product to mark phase complete

4. **Barcode Printing**
   - Generate printable barcode labels
   - Include: Article number, order number, customer name
   - Print labels for work-in-progress items

### Step 6.6: Worker Mobile Responsiveness
- Ensure all worker portal screens work on tablets
- Touch-friendly buttons and forms
- Optimize camera access for barcode scanning

---

## Phase 7: Sales & Billing System

### Step 7.1: Customer Management

1. **Customer CRUD APIs**
   - GET /api/customers (list, search, filter)
   - GET /api/customers/:id
   - POST /api/customers
   - PUT /api/customers/:id
   - DELETE /api/customers/:id (soft delete)

2. **Customer Search**
   - Search by name, phone, email, tax ID
   - Autocomplete functionality

### Step 7.2: Sales Order Management

1. **Create Sales Order**
   - POST /api/sales-orders
   - Input: customer, items (product/quantity), discount, delivery date
   - Calculate totals (subtotal, tax, total)
   - Auto-generate order number

2. **List Sales Orders**
   - GET /api/sales-orders
   - Filters: status, customer, date range
   - Pagination

3. **Get Sales Order Details**
   - GET /api/sales-orders/:id
   - Include customer info, items, totals, payment status

4. **Update Sales Order**
   - PUT /api/sales-orders/:id
   - Modify items, quantities, prices (if not invoiced)

5. **Link to Production**
   - When sales order confirmed, create production orders
   - POST /api/sales-orders/:id/create-production

6. **Cancel Sales Order**
   - POST /api/sales-orders/:id/cancel
   - Cancel linked production orders

### Step 7.3: Product Catalog Management

1. **Product CRUD**
   - GET /api/products
   - GET /api/products/:id
   - POST /api/products
   - PUT /api/products/:id
   - DELETE /api/products/:id

2. **Product Categories**
   - GET /api/product-categories
   - POST /api/product-categories
   - PUT /api/product-categories/:id
   - DELETE /api/product-categories/:id

3. **Product Pricing**
   - Update retail/wholesale prices
   - Bulk price updates

### Step 7.4: Invoicing System (Tunisian Compliance)

**Key Requirements for Tunisia:**
- Invoice number format: YEAR/SEQUENCE (e.g., 2025/001)
- Mandatory fields: Company name, tax ID (MF), customer details, date
- TVA (VAT) calculation: 19% (standard rate)
- Timbre Fiscal: 0.600 TND stamp duty for invoices > 1000 TND
- Amounts shown: HT (before tax), TVA, TTC (including tax)
- Payment terms and methods clearly stated

1. **Generate Invoice from Sales Order**
   - POST /api/invoices/from-sales-order/:salesOrderId
   - Auto-generate invoice number (YEAR/sequential)
   - Calculate all amounts:
     - Subtotal (HT)
     - Discount
     - Taxable amount
     - TVA (19%)
     - Timbre Fiscal (if applicable)
     - Total TTC
   - Store invoice record

2. **Invoice CRUD**
   - GET /api/invoices
   - GET /api/invoices/:id
   - PUT /api/invoices/:id (before finalization)
   - POST /api/invoices/:id/finalize (lock invoice)

3. **Generate Invoice PDF**
   - GET /api/invoices/:id/pdf
   - Tunisian format template:
     - Header: Company name, address, MF, logo
     - Invoice number, date, due date
     - Customer details (name, address, MF if business)
     - Itemized table: description, quantity, unit price, total HT
     - Subtotal HT
     - Discount (if any)
     - TVA 19%
     - Timbre Fiscal (if applicable)
     - **Total TTC** (bold/prominent)
     - Payment terms
     - Bank details
     - Legal mentions

4. **Credit Notes**
   - POST /api/invoices/:id/credit-note
   - For returns or corrections
   - Reduce original invoice amount
   - Same format as invoice

5. **Proforma Invoices**
   - POST /api/invoices/proforma
   - For quotes/estimates
   - Not counted in accounting until converted

### Step 7.5: Payment Management

1. **Record Payment**
   - POST /api/payments
   - Link to invoice
   - Update invoice payment_status
   - If full payment: status = "paid"
   - If partial: status = "partial", track remaining balance

2. **Payment History**
   - GET /api/invoices/:id/payments
   - List all payments for an invoice

3. **Payment Reports**
   - GET /api/payments/report
   - Filter by date range, payment method
   - Outstanding invoices report

---

## Phase 8: Reporting & Analytics

### Step 8.1: Production Reports

1. **Production Summary Dashboard**
   - GET /api/reports/production/summary
   - Metrics:
     - Total orders (by status)
     - Orders completed this week/month
     - Average completion time per phase
     - Active production orders
     - Overdue orders

2. **Worker Performance Report**
   - GET /api/reports/workers/performance
   - Metrics per worker:
     - Tasks completed
     - Average time per phase
     - Material efficiency
     - Quality ratings (if implemented)

3. **Production Timeline Report**
   - GET /api/reports/production/timeline
   - Gantt-style view of ongoing productions
   - Identify bottlenecks

4. **Material Consumption Report**
   - GET /api/reports/materials/consumption
   - Filter by date range
   - Group by material type, production order
   - Cost analysis

### Step 8.2: Inventory Reports

1. **Current Inventory Status**
   - GET /api/reports/inventory/status
   - All materials and stones
   - Current quantities and values
   - Low stock alerts

2. **Inventory Movement Report**
   - GET /api/reports/inventory/movements
   - Purchases and usage over time
   - Filter by material/stone type, date range

3. **Inventory Valuation**
   - GET /api/reports/inventory/valuation
   - Total inventory value
   - Breakdown by category

### Step 8.3: Sales & Financial Reports

1. **Sales Summary Dashboard**
   - GET /api/reports/sales/summary
   - Total revenue (daily, weekly, monthly)
   - Number of orders
   - Average order value
   - Top-selling products

2. **Customer Purchase History**
   - GET /api/reports/customers/:id/history
   - All orders and invoices
   - Total spent
   - Payment behavior

3. **Revenue Report**
   - GET /api/reports/financial/revenue
   - Filter by date range
   - Group by product category, customer type
   - Compare periods (month-over-month, year-over-year)

4. **Outstanding Invoices Report**
   - GET /api/reports/financial/outstanding
   - List unpaid and overdue invoices
   - Total amounts due
   - Aging analysis (0-30 days, 30-60 days, etc.)

5. **Tax Report (TVA)**
   - GET /api/reports/financial/tax
   - Filter by date range
   - Total TVA collected
   - TVA paid on purchases (if tracked)
   - Net TVA due
   - For Tunisian tax filing compliance

6. **Profit & Loss Report**
   - GET /api/reports/financial/profit-loss
   - Revenue vs. costs (materials, labor)
   - Gross profit, net profit
   - Filter by period

### Step 8.4: Dashboard Visualizations

Create interactive charts:
1. **Production Status Pie Chart**: Orders by status
2. **Revenue Line Chart**: Revenue over time
3. **Inventory Bar Chart**: Stock levels by type
4. **Worker Performance Bar Chart**: Tasks completed per worker
5. **Sales Funnel**: Orders → Production → Completed → Invoiced → Paid

### Step 8.5: Data Export Features

1. **Export Formats**
   - CSV: For spreadsheet analysis
   - Excel (XLSX): With formatting and multiple sheets
   - PDF: Professional reports with charts
   - JSON: For third-party integrations

2. **Export APIs**
   - GET /api/reports/export/production-summary?format=xlsx&start_date=...&end_date=...
   - GET /api/reports/export/inventory?format=csv
   - GET /api/reports/export/financial?format=pdf&period=monthly
   - GET /api/reports/export/customer-orders/:customerId?format=xlsx

3. **Third-Party Integration Endpoints**
   - GET /api/integrations/quickbooks/export (accounting software)
   - GET /api/integrations/sage/export
   - POST /api/webhooks/order-completed (notify external systems)
   - GET /api/integrations/inventory-feed (real-time inventory for e-commerce)

4. **Bulk Data Export**
   - Export all production orders with attachments (ZIP file)
   - Export complete customer database
   - Export full inventory history
   - Scheduled exports (daily/weekly reports via email)

5. **Import Features**
   - POST /api/import/materials (bulk import from CSV)
   - POST /api/import/products (import product catalog)
   - POST /api/import/customers (import customer list)

6. **API Documentation**
   - Comprehensive API docs for third-party developers
   - Webhook documentation
   - Authentication guide for integrations
   - Sample code in multiple languages

---

## Phase 9: Testing & Quality Assurance

### Step 9.1: Unit Testing
- Test all model methods
- Test utility functions
- Test validation schemas
- Target: 80%+ code coverage

### Step 9.2: Integration Testing
- Test API endpoints
- Test authentication flows
- Test production workflow transitions
- Test inventory updates
- Test invoice generation

### Step 9.3: End-to-End Testing
- Test complete user journeys:
  - Worker completing a production phase
  - Manager creating and tracking a production order
  - Sales staff creating order → invoice → payment
  - Admin managing users and viewing reports

### Step 9.4: Performance Testing
- Load testing: Simulate multiple concurrent users
- Test database query performance
- Optimize slow queries with proper indexing
- Test file upload performance

### Step 9.5: Security Testing
- Test authentication bypass attempts
- Test SQL injection vulnerabilities
- Test XSS vulnerabilities
- Test CSRF protection
- Test file upload security
- Review sensitive data exposure

### Step 9.6: User Acceptance Testing (UAT)
- Have actual users (manager, workers, sales) test the system
- Collect feedback on usability
- Identify missing features or workflow issues
- Iterate based on feedback

---

## Phase 10: Deployment & Maintenance

### Step 10.1: Deployment Preparation

1. **Environment Setup**
   - Production server (VPS or cloud: AWS, DigitalOcean, Heroku)
   - Database server (managed PostgreSQL or self-hosted)
   - Redis server
   - SSL certificate (Let's Encrypt)

2. **Configuration**
   - Set production environment variables
   - Configure CORS for production domain
   - Set up proper logging
   - Configure backup strategy

3. **Build & Optimization**
   - Minify frontend code
   - Optimize images
   - Enable gzip compression
   - Set up CDN (optional)

### Step 10.2: Deployment Process

1. **Database Migration**
   - Run migrations on production database
   - Seed initial data (admin user, categories, etc.)
   - Verify data integrity

2. **Backend Deployment**
   - Deploy to server
   - Set up process manager (PM2 for Node.js)
   - Configure reverse proxy (Nginx)
   - Test API endpoints

3. **Frontend Deployment**
   - Build production bundle
   - Deploy to web server or CDN
   - Test all pages and features

4. **Smoke Testing**
   - Test critical paths:
     - Login/logout
     - Create production order
     - Complete production phase
     - Generate invoice
     - View reports

### Step 10.3: Monitoring & Maintenance

1. **Monitoring Setup**
   - Application monitoring (e.g., New Relic, Sentry)
   - Server monitoring (CPU, memory, disk)
   - Database monitoring (slow queries)
   - Uptime monitoring (e.g., UptimeRobot)
   - Error tracking and alerting

2. **Backup Strategy**
   - Daily automated database backups
   - Weekly full system backups
   - Store backups in separate location
   - Test backup restoration regularly

3. **Logging**
   - Centralized logging (e.g., Winston, Loggly)
   - Log levels: error, warning, info, debug
   - Log rotation to manage disk space

4. **Security Updates**
   - Regular dependency updates
   - Security patch management
   - Regular security audits

5. **Performance Monitoring**
   - Track API response times
   - Database query optimization
   - Identify and fix memory leaks

### Step 10.4: User Training & Documentation

1. **User Manuals**
   - Admin guide
   - Manager guide
   - Worker portal guide
   - Sales staff guide

2. **Video Tutorials**
   - System overview
   - Common tasks for each role
   - Troubleshooting common issues

3. **Training Sessions**
   - Hands-on training for each user group
   - Q&A sessions

4. **Technical Documentation**
   - API documentation (Swagger)
   - Database schema documentation
   - Deployment guide
   - Troubleshooting guide

### Step 10.5: Ongoing Support

1. **Help Desk**
   - Set up support email/ticket system
   - Define SLAs for response times
   - Create FAQ section

2. **Bug Tracking**
   - Use issue tracker (GitHub Issues, Jira)
   - Prioritize and assign bugs
   - Regular bug fix releases

3. **Feature Requests**
   - Collect user feedback
   - Prioritize new features
   - Plan feature releases

4. **System Updates**
   - Regular minor updates (bug fixes, small features)
   - Major updates (new modules, significant changes)
   - Maintain changelog

---

## Implementation Timeline Estimate

**Phase 1: Requirements & Database (1-2 weeks)**
- Requirements gathering, schema design, ERD, photo attachment tables

**Phase 2: Core Backend (2-3 weeks)**
- Project setup, models, middleware, utilities, file upload handling

**Phase 3: Authentication & Users (1 week)**
- Auth APIs, user management

**Phase 4: Inventory Management (2 weeks)**
- Materials, stones, suppliers APIs

**Phase 5: Production Workflow (4-5 weeks)**
- Production orders, phases, material/stone tracking
- Photo/attachment management APIs
- QR code generation

**Phase 6: Worker Portal (3-4 weeks)**
- Frontend for workers, task management, usage recording
- Barcode/QR scanner integration
- Photo upload from mobile
- Camera integration

**Phase 7: Sales & Billing (3-4 weeks)**
- Customers, orders, invoices (Tunisian compliance), payments

**Phase 8: Reporting & Analytics (3-4 weeks)**
- Reports, dashboards, charts
- Export functionality (CSV, Excel, PDF, JSON)
- Third-party integration APIs

**Phase 9: Testing & QA (2-3 weeks)**
- Comprehensive testing, bug fixes

**Phase 10: Deployment & Maintenance (1-2 weeks)**
- Deployment, training, documentation

**Total Estimated Time: 22-32 weeks (approximately 5.5-8 months)**

---

## Key Success Factors

1. **Clear Communication**: Regular check-ins with stakeholders
2. **Iterative Development**: Build and test incrementally
3. **User Feedback**: Involve actual users early and often
4. **Code Quality**: Follow best practices, write tests
5. **Documentation**: Keep docs updated throughout development
6. **Security First**: Implement security from the start, not as an afterthought
7. **Tunisian Compliance**: Ensure billing system strictly follows local laws
8. **Scalability**: Design for future growth

---

## Future Enhancements (Post-Launch)

1. **Native Mobile Apps**: Native iOS/Android apps for workers with offline support
2. **Customer Portal**: Allow customers to track their orders online
3. **Advanced Analytics**: Machine learning for demand forecasting and price optimization
4. **Multi-location Support**: If business expands to multiple shops
5. **Integration with Accounting Software**: Direct sync with QuickBooks, Sage, etc.
6. **Automated Notifications**: SMS/Email alerts for various events
7. **Digital Signatures**: For invoice approval and customer acceptance
8. **Advanced Time Tracking**: Clock in/out system with biometric authentication
9. **3D Design Integration**: CAD software integration for jewelry design
10. **Virtual Try-On**: AR features for customer engagement

---

## Conclusion

This roadmap provides a comprehensive guide for developing a full-featured jewelry shop management system. The modular approach allows for iterative development and testing, ensuring each component works correctly before moving to the next. The system addresses all core requirements: inventory management, production workflow, worker portal, sales, Tunisian-compliant billing, and comprehensive reporting.

By following this roadmap, an AI coding agent can systematically build the system from database design through deployment, with clear checkpoints and deliverables at each phase.
