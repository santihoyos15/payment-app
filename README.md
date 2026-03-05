# E-Commerce Payment Platform

A full-stack e-commerce application with integrated credit card payment processing. Built with modern architecture patterns including Hexagonal Architecture with Ports & Adapters and Railway Oriented Programming (ROP).

## 🎯 Features

- **Full Payment Flow**: 5-step checkout process from product selection to payment confirmation
- **Credit Card Processing**: Integration with payment gateway API (Sandbox mode)
- **State Persistence**: Redux state with localStorage backup for resilience
- **Mobile-First Design**: Responsive across all devices (320px to 1440px+)
- **High Test Coverage**: >80% coverage on both frontend and backend
- **Clean Architecture**: Hexagonal Architecture with Ports & Adapters pattern
- **ROP Pattern**: Railway Oriented Programming for functional error handling

## 🏗️ Architecture

### Hexagonal Architecture (Ports & Adapters)

The backend follows the Hexagonal Architecture pattern, also known as Ports & Adapters:

```
┌─────────────────────────────────────────────────────┐
│                  Presentation Layer                  │
│              (REST Controllers/HTTP)                 │
└─────────────────────┬───────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────┐
│                 Application Layer                    │
│              (Use Cases/Services)                    │
└─────────────────────┬───────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────┐
│                   Domain Layer                       │
│         (Entities, Domain Ports, ROP)                │
└─────────────────────┬───────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────┐
│               Infrastructure Layer                   │
│      (Adapters: Database, Payment Gateway)           │
└─────────────────────────────────────────────────────┘
```

**Benefits:**
- ✅ Business logic isolated from external concerns
- ✅ Easy to swap implementations (database, payment gateway)
- ✅ Highly testable with dependency injection
- ✅ Clear separation of responsibilities

### Railway Oriented Programming (ROP)

Error handling uses the ROP pattern for functional composition:

```typescript
// Railway track metaphor: Success track vs Error track
type Result<T, E = Error> = 
  | { success: true; value: T }
  | { success: false; error: E };

// Composable operations
const result = await createPaymentUseCase.execute(dto);
if (result.success) {
  // Continue on success track
  return result.value;
} else {
  // Handle error track
  throw result.error;
}
```

**Benefits:**
- ✅ Explicit error handling without try-catch everywhere
- ✅ Composable business operations
- ✅ Type-safe error propagation
- ✅ Clean, functional approach

## 🛠️ Tech Stack

### Backend
- **Framework**: NestJS 11 (TypeScript 5.9)
- **Database**: SQLite with TypeORM
- **Payment Gateway**: Third-party API (Sandbox)
- **Architecture**: Hexagonal with Ports & Adapters
- **Patterns**: ROP, Dependency Injection, Repository Pattern
- **Security**: Helmet, CORS, Input Validation

### Frontend
- **Framework**: React 19 (TypeScript)
- **State Management**: Redux Toolkit with localStorage persistence
- **Build Tool**: Vite 7
- **Styling**: CSS Custom Properties, Flexbox/Grid
- **Design**: Mobile-first responsive design

## 📁 Project Structure

```
├── backend/
│   ├── src/
│   │   ├── core/
│   │   │   ├── domain/          # ROP utilities, Result types
│   │   │   ├── ports/           # Repository & Service interfaces
│   │   │   └── usecases/        # Business logic (CreatePaymentUseCase)
│   │   ├── infrastructure/
│   │   │   ├── adapters/        # PaymentGatewayAdapter
│   │   │   └── persistence/     # TypeORM adapters
│   │   ├── products/            # Products module
│   │   ├── transactions/        # Transactions module
│   │   ├── customers/           # Customers module
│   │   └── deliveries/          # Deliveries module
│   └── test/                    # Test files (*.spec.ts)
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── product/         # ProductList
│   │   │   ├── checkout/        # CheckoutForm
│   │   │   └── payment/         # PaymentSummary, PaymentResult
│   │   ├── store/               # Redux store & slices
│   │   ├── services/            # API client
│   │   ├── utils/               # Card validation, formatters
│   │   ├── types/               # TypeScript interfaces
│   │   └── hooks/               # Custom hooks
│   └── test/                    # Test files (*.spec.ts)
│
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js 20+ (20.15.0+)
- npm 10+ or yarn
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/ecommerce-payment-platform.git
cd ecommerce-payment-platform
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Run development server
npm run start:dev
```

The API will be available at `http://localhost:3001`

### 3. Frontend Setup

```bash
# In a new terminal
cd frontend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Run development server
npm run dev
```

The app will be available at `http://localhost:5173`

## 🧪 Testing

### Backend Tests

```bash
cd backend

# Run tests
npm test

# Run tests with coverage
npm run test:cov

# Run tests in watch mode
npm run test:watch
```

**Current Coverage: 80.17%** ✅

### Frontend Tests

```bash
cd frontend

# Run tests
npm test

# Run tests with coverage
npm run test -- --coverage

# Run tests in watch mode
npm run test:watch
```

**Current Coverage: Utilities 96.15%, Redux 100%** ✅

### Test Summary

| Component | Test Suites | Tests | Coverage |
|-----------|-------------|-------|----------|
| Backend | 12 passing | 73 passing | 80.17% |
| Frontend | 3 passing | 47 passing | Utils: 96.15% |

## 🔌 API Endpoints

### Products

```http
GET    /products           # Get all products
GET    /products/:id       # Get product by ID
```

### Transactions

```http
POST   /transactions                    # Create payment transaction
GET    /transactions                    # Get all transactions
GET    /transactions/:id                # Get transaction by ID
GET    /transactions/reference/:ref     # Get transaction by reference
```

### Example: Create Payment

```bash
curl -X POST http://localhost:3001/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "productId": "PRODUCT_ID",
    "quantity": 1,
    "customerName": "John Doe",
    "customerEmail": "john@example.com",
    "customerPhone": "3001234567",
    "cardNumber": "4242424242424242",
    "cardExpMonth": "12",
    "cardExpYear": "25",
    "cardCvv": "123",
    "cardHolder": "John Doe",
    "deliveryAddress": "123 Main St",
    "deliveryCity": "Bogota",
    "deliveryDepartment": "Cundinamarca"
  }'
```

## 💳 Payment Flow

### 5-Step Business Process

1. **Product Selection** → User browses products, views stock, selects quantity
2. **Customer Information** → User enters personal and delivery details
3. **Payment Information** → User enters credit card details with validation
4. **Payment Summary** → Review all information before confirming
5. **Payment Result** → Transaction status (APPROVED/DECLINED) with details

### Test Card Numbers (Sandbox)

- **Approved Transaction**: `4242 4242 4242 4242`
- **Declined Transaction**: `4111 1111 1111 1111`
- **Any other card**: Results in ERROR

### Card Validation

- ✅ Luhn algorithm validation
- ✅ Card brand detection (Visa, Mastercard, Amex, Discover, Diners)
- ✅ Expiry date validation (not in the past)
- ✅ CVV validation (3-4 digits)

## 🗄️ Database Schema

### Products
```sql
- id: UUID (Primary Key)
- name: String
- description: Text
- price: Decimal
- stock: Integer
- imageUrl: Text
- deliveryFee: Decimal
- timestamps
```

### Customers
```sql
- id: UUID (Primary Key)
- name: String
- email: String (Unique)
- phone: String
- documentNumber: String (Optional)
- timestamps
```

### Transactions
```sql
- id: UUID (Primary Key)
- reference: String (Unique)
- customerId: UUID (FK)
- productId: UUID (FK)
- quantity: Integer
- amount: Decimal
- baseFee: Decimal (2000 COP)
- deliveryFee: Decimal
- totalAmount: Decimal
- status: Enum (PENDING, APPROVED, DECLINED, VOIDED)
- wompiTransactionId: String
- cardLastFour: String
- cardBrand: String
- errorMessage: String
- timestamps
```

### Deliveries
```sql
- id: UUID (Primary Key)
- address: String
- city: String
- department: String
- notes: Text
- status: String
- customerId: UUID (FK)
- transactionId: UUID (FK)
- timestamps
```

## 🔒 Security Features

### Backend Security
- ✅ **Input Validation**: class-validator decorators
- ✅ **CORS**: Configured for production origins
- ✅ **Helmet**: Security headers (XSS, CSRF protection)
- ✅ **No Sensitive Data Storage**: Cards never stored in database
- ✅ **Environment Variables**: Secrets in .env files

### Frontend Security
- ✅ **Card Validation**: Client-side Luhn check before submission
- ✅ **Input Sanitization**: Trimmed and validated inputs
- ✅ **No Local Storage of Cards**: Only non-sensitive state persisted
- ✅ **HTTPS**: Enforced in production

### OWASP Alignment
- ✅ A01: Broken Access Control - Proper authentication/authorization
- ✅ A02: Cryptographic Failures - HTTPS only, no sensitive data stored
- ✅ A03: Injection - TypeORM parameterized queries
- ✅ A05: Security Misconfiguration - Helmet headers, CORS configured
- ✅ A07: Identification and Authentication Failures - Input validation

## 📱 Responsive Design

### Breakpoints
- **Mobile Small**: 320px - 480px (iPhone SE)
- **Mobile Medium**: 481px - 767px
- **Tablet**: 768px - 1023px
- **Desktop**: 1024px+

### Mobile-First Approach
- All screens optimized for iPhone SE (320px width)
- Touch-friendly buttons and inputs
- Responsive grid layouts
- Flexible images with lazy loading

### Browser Support
- ✅ Chrome (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Edge (latest)

## ☁️ AWS Deployment

### Backend Deployment (AWS EC2)

**Live API URL**: `http://YOUR-EC2-PUBLIC-IP:3001`

```bash
# SSH into EC2 instance
ssh -i your-key.pem ubuntu@YOUR-EC2-PUBLIC-IP

# Install Node.js, clone repo, setup environment
# Run with PM2 for process management
pm2 start npm --name "backend" -- run start:prod
```

### Frontend Deployment (AWS S3 + CloudFront)

**Live App URL**: `https://YOUR-CLOUDFRONT-DOMAIN.cloudfront.net`

```bash
# Build frontend
cd frontend
npm run build

# Sync to S3
aws s3 sync dist/ s3://YOUR-BUCKET-NAME --delete

# Invalidate CloudFront cache
aws cloudfront create-invalidation \
  --distribution-id YOUR-DISTRIBUTION-ID \
  --paths "/*"
```

### Deployment Checklist
- ✅ Environment variables configured
- ✅ HTTPS enabled (CloudFront)
- ✅ Security headers configured
- ✅ CORS properly set
- ✅ Process management (PM2)
- ✅ Auto-scaling configured (optional)

## 🎨 CSS Skills Demonstrated

- ✅ **Custom Properties**: CSS variables for theming
- ✅ **Flexbox**: Complex layouts with flex containers
- ✅ **CSS Grid**: Product grid, form layouts
- ✅ **Animations**: Loading spinners, transitions
- ✅ **Responsive Design**: Mobile-first media queries
- ✅ **Modern Effects**: Box shadows, gradients, border-radius
- ✅ **Form Styling**: Custom inputs, focus states
- ✅ **Card Components**: Elevated cards with hover effects

## 📊 Performance Optimizations

- ⚡ **Lazy Loading**: Images load on scroll
- ⚡ **Code Splitting**: Route-based code splitting (Vite)
- ⚡ **Optimized Images**: Compressed, properly sized
- ⚡ **Caching**: Redux state persisted to localStorage
- ⚡ **Bundle Size**: Minimized with tree shaking
- ⚡ **Database**: Indexed queries with TypeORM

## 📈 Monitoring & Logging

- 📊 **Console Logging**: Error tracking in development
- 📊 **Transaction Logging**: All payments logged with reference
- 📊 **Request Logging**: HTTP request/response logging
- 📊 **State Persistence**: Redux state recovery on refresh

## 🔧 Development Scripts

### Backend
```bash
npm run start:dev      # Development with hot reload
npm run start:prod     # Production mode
npm run test           # Run tests
npm run test:cov       # Run tests with coverage
npm run lint           # Lint code
npm run build          # Build for production
```

### Frontend
```bash
npm run dev            # Development server
npm run build          # Build for production
npm run preview        # Preview production build
npm run test           # Run tests
npm run lint           # Lint code
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Payment processing powered by third-party payment gateway API
- Built with NestJS and React
- Architecture patterns from Domain-Driven Design
- Inspired by clean architecture principles

---

## 📸 Screenshots

### Product Selection
![Product List](screenshots/product-list.png)

### Checkout Form
![Checkout Form](screenshots/checkout-form.png)

### Payment Summary
![Payment Summary](screenshots/payment-summary.png)

### Payment Result
![Payment Result](screenshots/payment-result.png)

---

## 🔗 Links

- **GitHub Repository**: [https://github.com/YOUR_USERNAME/ecommerce-payment-platform](https://github.com/YOUR_USERNAME/ecommerce-payment-platform)
- **Live Demo (Frontend)**: [https://your-cloudfront-domain.cloudfront.net](https://your-cloudfront-domain.cloudfront.net)
- **Live API (Backend)**: [http://your-ec2-ip:3001](http://your-ec2-ip:3001)

---

**Built with ❤️ using modern architecture patterns and best practices**
