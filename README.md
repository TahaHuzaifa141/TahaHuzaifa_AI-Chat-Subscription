# AI Chat & Subscription Management System

A Clean Architecture implementation of an AI Chat system with subscription-based quota management, built with TypeScript, Express.js, PostgreSQL, and TypeORM.

## 🏗️ Architecture

This project follows **Clean Architecture (Domain-Driven Design)** principles with clear separation of concerns:

```
src/
├── shared/                    # Shared kernel across modules
│   ├── domain/               # Domain entities, value objects, errors
│   ├── infrastructure/       # Database, DI container
│   └── presentation/         # Middleware, admin controllers
├── modules/
│   ├── chat/                 # AI Chat Module
│   │   ├── domain/          # ChatMessage, MonthlyUsage entities
│   │   ├── application/     # Use cases, DTOs
│   │   ├── infrastructure/  # Repositories, MockedOpenAI service
│   │   └── presentation/    # Controllers, routes
│   └── subscriptions/        # Subscription Bundle Module
│       ├── domain/          # SubscriptionBundle entity
│       ├── application/     # Use cases, DTOs
│       ├── infrastructure/  # Repositories
│       └── presentation/    # Controllers, routes
└── config/                   # App and database configuration
```

## ✨ Features

### Chat Module
- ✅ Send messages to mocked OpenAI service with simulated delay (500-2000ms)
- ✅ Track tokens usage per message
- ✅ 3 free messages per user per month
- ✅ Auto-deduct from active subscriptions when free quota exceeded
- ✅ Smart quota management (use limited bundles before Enterprise)
- ✅ Monthly quota reset (automated via cron job)

### Subscription Module
- ✅ Three tiers: Basic (10 messages), Pro (100 messages), Enterprise (unlimited)
- ✅ Billing cycles: Monthly or Yearly
- ✅ Auto-renewal with simulated payment processing (20% failure rate)
- ✅ Subscription cancellation (ends at cycle end, preserves history)
- ✅ Multiple active bundles per user support
- ✅ Daily renewal processing (automated via cron job)

### User Management Module
- ✅ Create new users with email (auto-generates UUID)
- ✅ View all existing users with their UUIDs
- ✅ Email-to-UUID mapping for easy identification
- ✅ Check for duplicate emails before user creation
- ✅ RESTful API endpoints for user operations

### Web Interface
- ✅ Interactive HTML interface at `http://localhost:3000`
- ✅ User creation form with instant UUID generation
- ✅ One-click UUID copying to clipboard
- ✅ Real-time server status indicator
- ✅ Visual API testing without external tools
- ✅ Complete CRUD operations for all modules
- ✅ Formatted JSON response display
- ✅ Error handling with user-friendly messages

## 🚀 Getting Started

### Prerequisites
- Node.js >= 18.x
- PostgreSQL >= 14.x
- npm or yarn

### Installation

1. **Clone and install dependencies:**
```bash
npm install
```

2. **Setup database:**
Create a PostgreSQL database and update `.env` file:
```bash
cp .env.example .env
```

Edit `.env` with your database credentials:
```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_DATABASE=ai_chat_subscription
```

3. **Run migrations:**
```bash
npm run migration:run
```

4. **Start the development server:**
```bash
npm run dev
```

The server will start on `http://localhost:3000`

### Seed Test Data (Optional)

To create sample users and subscriptions for testing:
```bash
npm run seed
```

This creates 3 test users:
- `user1@example.com` - Basic subscription (10 messages)
- `user2@example.com` - Pro subscription (100 messages)  
- `user3@example.com` - Enterprise subscription (unlimited)

**Note:** The seed script outputs user UUIDs in the terminal. Save these for API testing.

### Build for Production

```bash
npm run build
npm start
```

## 📡 API Endpoints

### User Management Module

#### Get All Users
```http
GET /api/users
```

**Response (200):**
```json
{
  "users": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "user@example.com",
      "createdAt": "2025-11-29T10:00:00Z"
    }
  ]
}
```

#### Create New User
```http
POST /api/users
Content-Type: application/json

{
  "email": "newuser@example.com"
}
```

**Response (201):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "newuser@example.com",
  "createdAt": "2025-11-29T10:00:00Z"
}
```

**Error (400 - User Exists):**
```json
{
  "error": {
    "code": "USER_EXISTS",
    "message": "User with this email already exists",
    "user": {
      "id": "existing-user-uuid",
      "email": "newuser@example.com",
      "createdAt": "2025-11-28T10:00:00Z"
    }
  }
}
```

### Chat Module

#### Send Message
```http
POST /api/chat/messages
Content-Type: application/json

{
  "userId": "uuid",
  "question": "Your question here"
}
```

**Response (200):**
```json
{
  "id": "message-uuid",
  "question": "Your question",
  "answer": "Mocked AI response",
  "tokens": 150,
  "createdAt": "2025-11-29T10:00:00Z"
}
```

**Error (429 - Quota Exceeded):**
```json
{
  "error": {
    "code": "QUOTA_EXCEEDED",
    "message": "You have exceeded your free message quota. Please purchase a subscription to continue."
  }
}
```

### Subscription Module

#### Create Subscription
```http
POST /api/subscriptions
Content-Type: application/json

{
  "userId": "uuid",
  "tier": "PRO",
  "price": 29.99,
  "billingCycle": "MONTHLY",
  "autoRenew": true
}
```

**Tiers:** `BASIC`, `PRO`, `ENTERPRISE`  
**Billing Cycles:** `MONTHLY`, `YEARLY`

#### Get User Subscriptions
```http
GET /api/subscriptions?userId=uuid
```

#### Cancel Subscription
```http
PATCH /api/subscriptions/:id/cancel
```

### Admin Module

#### Reset Monthly Quota (Manual)
```http
POST /api/admin/reset-quota
```

#### Process Renewals (Manual)
```http
POST /api/admin/process-renewals
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment | `development` |
| `PORT` | Server port | `3000` |
| `DB_HOST` | PostgreSQL host | `localhost` |
| `DB_PORT` | PostgreSQL port | `5432` |
| `DB_USERNAME` | Database user | `postgres` |
| `DB_PASSWORD` | Database password | `postgres` |
| `DB_DATABASE` | Database name | `ai_chat_subscription` |
| `OPENAI_MIN_DELAY_MS` | Min API delay | `500` |
| `OPENAI_MAX_DELAY_MS` | Max API delay | `2000` |
| `MONTHLY_RESET_CRON` | Cron schedule for quota reset | `0 0 1 * *` |
| `DAILY_RENEWAL_CRON` | Cron schedule for renewals | `0 1 * * *` |

### Cron Jobs

- **Monthly Quota Reset**: Runs at midnight on the 1st of each month
- **Daily Renewal Processing**: Runs at 1 AM every day

## 🧪 Testing

### Using the Web Interface (Recommended)

1. **Open your browser** and navigate to `http://localhost:3000`

2. **Create a New User:**
   - Find the "Create New User" section (green border)
   - Enter an email address (e.g., `john@example.com`)
   - Click "Create User"
   - The system generates a UUID automatically
   - Click the "📋 Copy UUID" button to copy the user ID

3. **Or Load Existing Users:**
   - Click "Load All Users" button
   - View all users with their emails and UUIDs
   - Click "📋 Copy UUID" next to any user

4. **Send a Chat Message:**
   - Paste the UUID into the "User ID" field
   - Enter your question in the text area
   - Click "Send Message"
   - View the mocked AI response with token count

5. **Create a Subscription:**
   - Paste a user UUID
   - Select tier (Basic/Pro/Enterprise)
   - Choose billing cycle (Monthly/Yearly)
   - Set price and auto-renew option
   - Click "Create Subscription"

6. **Test Quota Management:**
   - Send 3 messages using the same user (free quota)
   - 4th message will require an active subscription
   - Create a subscription and continue sending messages

### Manual Testing with API (Alternative)

#### Using cURL or Postman

1. **Create a test user** (or use seed script)
2. **Send 3 free messages** - should work
3. **Send 4th message** - should get quota exceeded error
4. **Create a subscription** - e.g., PRO tier
5. **Send more messages** - should deduct from subscription
6. **Test renewal** - call admin endpoint or wait for cron

## 📊 Database Schema

### Tables
- `users` - User accounts
- `chat_messages` - Chat history with tokens
- `monthly_usage` - Free message tracking per user
- `subscription_bundles` - User subscriptions

### Key Indexes
- `idx_chat_user_created` - Efficient chat history queries
- `idx_sub_user_active` - Fast active subscription lookups
- `idx_sub_renewal` - Optimized renewal processing

## 🛠️ Development

### Linting
```bash
npm run lint
npm run lint:fix
```

### Formatting
```bash
npm run format
npm run format:check
```

### TypeScript Compilation
```bash
npm run build
```

## 📝 Business Rules

1. **Free Quota**: Each user gets 3 free messages per month
2. **Quota Priority**: System uses limited bundles before Enterprise (unlimited)
3. **Multiple Subscriptions**: Users can have multiple active subscriptions
4. **Deduction Strategy**: Highest remaining quota first (DESC order)
5. **Enterprise Tier**: Unlimited messages, never decrements quota
6. **Auto-Renewal**: 20% random payment failure simulation
7. **Cancellation**: Subscription ends at current cycle, no immediate termination

## 🏛️ Clean Architecture Principles

- **Domain Layer**: Pure business logic, no dependencies on frameworks
- **Application Layer**: Use cases orchestrating business logic
- **Infrastructure Layer**: Technical implementations (database, external services)
- **Presentation Layer**: Controllers, routes, middleware
- **Dependency Rule**: Dependencies point inward (domain has no dependencies)

## 📦 Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **ORM**: TypeORM
- **Database**: PostgreSQL
- **Validation**: class-validator, class-transformer
- **Scheduling**: node-cron
- **Architecture**: Clean Architecture (DDD)

## 🤝 Contributing

1. Follow Clean Architecture principles
2. Maintain separation of concerns
3. Write meaningful commit messages
4. Run linting and formatting before commits

## 📄 License

ISC

---

**Built with ❤️ using Clean Architecture principles**
