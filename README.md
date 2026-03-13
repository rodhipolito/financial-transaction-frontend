# 🏦 Financial Transaction Frontend

A modern React dashboard for managing financial accounts and transactions, connected to the [Financial Transaction API](https://github.com/rodhipolito/Financial-Transaction-API).

🚀 **Live Demo:** https://financial-transaction-frontend-six.vercel.app
🔗 **API:** https://financial-transaction-api-production-3651.up.railway.app/swagger

---

## ✨ Features

- 🔐 Login and Register with JWT authentication
- 🏦 View and create financial accounts
- 💸 Deposit, Withdraw and Transfer funds
- 📋 Transaction history per account
- 🚪 Automatic logout on expired session

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18 |
| Routing | React Router DOM |
| HTTP Client | Axios |
| Auth | JWT (localStorage) |
| Deploy | Vercel |

---

## 🚀 Getting Started

1. Clone the repository
```bash
git clone https://github.com/rodhipolito/financial-transaction-frontend.git
cd financial-transaction-frontend
```

2. Install dependencies
```bash
npm install
```

3. Start the app
```bash
npm start
```

4. Open [http://localhost:3000](http://localhost:3000)

---

## 📁 Project Structure
```
src/
├── context/
│   └── AuthContext.js    # Global auth state (token, login, logout)
├── pages/
│   ├── Login.js          # Login and Register page
│   └── Dashboard.js      # Main dashboard with accounts and transactions
├── services/
│   └── api.js            # Axios instance with JWT interceptor
└── App.js                # Routes configuration
```

---

## 👨‍💻 Author

**Rodrigo Hipolito** — [GitHub](https://github.com/rodhipolito) · [LinkedIn](https://www.linkedin.com/in/rodrigo-hipolito-silva/pt/)