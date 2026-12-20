# 🛍️ ShopEase – E-Commerce Web Application

ShopEase is a full-stack E-Commerce Web Application that allows users to explore products, manage shopping carts, place orders, and track their purchases. It also provides an Admin Dashboard for product and order management.

## 🚀 Features

### 👤 User Features
- User Registration and Login
- Secure Password Hashing
- Browse Product Catalog
- Search Products
- Add Products to Cart
- Update and Remove Cart Items
- Checkout and Place Orders
- View Order History
- Track Order Status
- Logout Functionality

### 🔐 Admin Features
- Role-Based Access Control
- Admin Dashboard
- Add New Products
- Edit Existing Products
- Delete Products
- View All Customer Orders
- Update Order Status

## 💻 Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Lucide React
- React Router DOM

### Backend
- Node.js
- Express.js
- REST API

### Database
- MySQL

### Authentication & Security
- JSON Web Token (JWT)
- bcryptjs

### Development Tools
- Visual Studio Code
- Git
- GitHub
- MySQL Workbench
- Postman

## 📂 Project Structure

```text
ShopEase/
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Cart.jsx
│   │   │   ├── Orders.jsx
│   │   │   ├── Admin.jsx
│   │   │   └── AdminOrders.jsx
│   │   ├── App.jsx
│   │   ├── Home.jsx
│   │   ├── App.css
│   │   └── index.css
│   └── package.json
│
├── backend/
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── products.js
│   │   ├── cart.js
│   │   └── orders.js
│   ├── db.js
│   ├── server.js
│   ├── .env
│   └── package.json
│
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Configure your database credentials and JWT secret in the `.env` file.

Start the backend server:

```bash
npm run dev
```

Backend runs at:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

### 4. Database Setup

1. Open MySQL Workbench.
2. Create a database named `shopease_db`.
3. Create the required tables: users, products, cart, orders, and order_items.
4. Configure your MySQL credentials in the backend configuration.

## 🔑 Application Modules

| Module | Description |
|---|---|
| Authentication | User registration and login |
| Products | Product listing and search |
| Shopping Cart | Add, update, and remove products |
| Checkout | Place customer orders |
| Order History | View previous purchases |
| Admin Dashboard | Manage products |
| Order Management | View orders and update status |

## 🎯 Project Objective

The objective of ShopEase is to develop a user-friendly online shopping platform with secure authentication, product management, shopping cart functionality, and order tracking using full-stack web development technologies.

## 👨‍💻 Developed By

**Surya Karthikeyan**

B.Tech – Artificial Intelligence and Data Science

## 📄 License

This project was developed for educational and internship purposes.