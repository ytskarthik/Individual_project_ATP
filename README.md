# Indian Tax & Expense Planner

A full-stack MERN application to help users track income, expenses, and calculate Indian income taxes.

## Features

- **Authentication**: Secure user registration and login with JWT
- **Expense Tracking**: Track and categorize expenses
- **Income Management**: Record multiple income sources
- **Tax Calculation**: Calculate taxes for both old and new regimes
- **Budget Planning**: Set and monitor budgets
- **Dashboard**: Visual representation of financial data
- **Reports**: Generate and export financial reports
- **Analytics**: Charts and analytics for spending patterns

## Tech Stack

### Frontend
- React
- React Router
- Axios
- Zustand (State Management)
- Tailwind CSS
- Recharts (Charts & Analytics)

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Bcrypt

## Project Structure

```
.
├── Backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── server.js
│   └── package.json
│
└── Frountend/
    ├── src/
    │   ├── api/
    │   ├── components/
    │   ├── pages/
    │   ├── store/
    │   ├── layouts/
    │   ├── hooks/
    │   ├── utils/
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## Getting Started

### Backend Setup

1. Navigate to the Backend directory:
```bash
cd Backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file based on `.env.example`:
```bash
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
PORT=5000
```

4. Start the server:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to the Frountend directory:
```bash
cd Frountend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file based on `.env.example`

4. Start the development server:
```bash
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (protected)

### Expenses
- `GET /api/expenses` - Get all expenses
- `POST /api/expenses` - Create new expense
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense

### Income
- `GET /api/income` - Get all income records
- `POST /api/income` - Add income

### Tax
- `POST /api/tax/calculate` - Calculate tax
- `GET /api/tax/history` - Get tax history

### Budget
- `GET /api/budget` - Get budgets
- `POST /api/budget` - Create budget
- `PUT /api/budget/:id` - Update budget

## Database Models

### User
- name
- email
- password (hashed)
- panNumber
- annualIncome
- taxRegime
- age
- savingsGoal

### Expense
- userId
- title
- amount
- category
- date
- paymentMethod
- notes

### Income
- userId
- source
- amount
- date
- taxable
- frequency

### Budget
- userId
- category
- limit
- month/year
- spent

### TaxReport
- userId
- fiscalYear
- totalIncome
- deductions
- taxableIncome
- taxAmount
- taxRegime

## Development Phases

### Phase 1: Setup & Authentication ✅
- Project structure
- Database connection
- User authentication (JWT)

### Phase 2: Expense & Income Modules
- CRUD operations
- Data validation

### Phase 3: Dashboard & Charts
- Visual data representation
- Analytics

### Phase 4: Tax Calculator
- Tax calculation logic
- Both regimes support

### Phase 5: Budget Planner
- Budget creation
- Spending alerts

### Phase 6: Reports & Export
- PDF/Excel export
- Report generation

### Phase 7: Deployment
- Deploy frontend to Vercel
- Deploy backend to Render/Railway
- MongoDB Atlas

## Security Features

- Password hashing with bcryptjs
- JWT authentication
- CORS configuration
- Input validation with express-validator
- Helmet.js for security headers

## Contributors

Team 10 - Individual Project (ATP)

## License

MIT
