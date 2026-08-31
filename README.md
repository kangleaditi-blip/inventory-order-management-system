# 📦 Inventory & Order Management System

A full-stack enterprise inventory management platform built with **Java Spring Boot** and **React**, featuring role-based access control, real-time stock validation, and complete order processing workflows.

![Java](https://img.shields.io/badge/Java-21-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3.2-brightgreen)
![React](https://img.shields.io/badge/React-18-blue)
![MySQL](https://img.shields.io/badge/MySQL-8-blue)
![License](https://img.shields.io/badge/license-MIT-lightgrey)

---

## 🖼️ Screenshots

![Dashboard](screenshots/dashboard.png)
![Products](screenshots/products.png)
![Purchase Orders](screenshots/purchase-orders.png)
![Sales Order Validation](screenshots/sales-order-validation.png)
![Swagger Docs](screenshots/swagger.png)

## 📖 Overview

This system models how a real business tracks inventory — from purchasing stock through suppliers, to organizing products by category, to fulfilling customer sales orders with **live stock validation** that prevents overselling.

Unlike a typical CRUD demo project, this system implements real business logic:
- Sales orders are validated against live stock before they're allowed to complete
- Purchase orders automatically increase stock when marked as received
- Every create/update/delete action is recorded in an audit log
- Role-based access ensures only Admins can modify data, while Staff have read/create access

---

## ✨ Features

### 🔐 Authentication & Authorization
- JWT-based stateless authentication
- Role-based access control (**ADMIN** / **STAFF**)
- Protected API endpoints and frontend routes

### 📊 Dashboard
- Real-time business metrics: total revenue, catalog size, low stock alerts, customer/supplier counts
- Recent sales and purchase order activity feed

### 🗂️ Core Management
- **Categories** — organize products into catalog groups
- **Suppliers** — manage vendor contacts and details
- **Customers** — maintain a customer directory
- **Products** — full catalog with pricing, cost tracking, and stock levels

### 🧾 Order Processing
- **Purchase Orders** — record incoming stock from suppliers; marking an order "Received" automatically increases product stock
- **Sales Orders** — process customer sales with **live inventory validation** — the system blocks any order that would exceed available stock, both on the frontend (instant feedback) and backend (enforced at the API level)

### 🛡️ Production-Quality Backend
- Global exception handling with consistent, structured error responses
- Audit logging — tracks who did what and when across the system
- Input validation at both the DTO and database level
- Swagger/OpenAPI documentation for all endpoints

---

## 🛠️ Tech Stack

**Backend**
- Java 21, Spring Boot 3.3.2
- Spring Security + JWT
- Spring Data JPA / Hibernate
- MySQL 8
- Maven
- Springdoc OpenAPI (Swagger UI)
- Lombok

**Frontend**
- React 18 (Vite)
- Tailwind CSS
- React Router v6
- Axios
- React Hook Form
- Recharts
- React Hot Toast
- Lucide React (icons)

---

## 🚀 Getting Started

### Prerequisites
- Java 21 (JDK)
- Maven
- Node.js (LTS)
- MySQL Server

### 1. Clone the repository
```bash
git clone https://github.com/kangleaditi-blip/inventory-order-management-system.git
cd inventory-order-management-system
```

### 2. Set up the database
```sql
CREATE DATABASE inventory_management;
```

### 3. Configure the backend
Edit `backend/src/main/resources/application.yml` with your MySQL credentials.

### 4. Run the backend
```bash
cd backend
mvn spring-boot:run
```
Backend runs at `http://localhost:8080`
Swagger docs available at `http://localhost:8080/swagger-ui.html`

### 5. Run the frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`

---

## 📚 API Documentation

Full interactive API documentation is available via Swagger UI once the backend is running:

http://localhost:8080/swagger-ui.html


### Key Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|--------------|--------|
| POST | `/api/auth/register` | Register a new user | Public |
| POST | `/api/auth/login` | Login, returns JWT | Public |
| GET | `/api/products` | List products (search/filter) | ADMIN, STAFF |
| POST | `/api/products` | Create product | ADMIN |
| POST | `/api/sales-orders` | Create sales order (validates stock) | ADMIN, STAFF |
| PUT | `/api/purchase-orders/{id}/receive` | Mark PO received (increases stock) | ADMIN |
| GET | `/api/dashboard/summary` | Dashboard statistics | ADMIN, STAFF |
| GET | `/api/audit-logs` | View audit trail | ADMIN |

---

## 📁 Project Structure

inventory-management-system/
├── backend/
│ └── src/main/java/com/inventory/management/
│ ├── config/ # Security & OpenAPI configuration
│ ├── controller/ # REST API endpoints
│ ├── service/ # Business logic
│ ├── repository/ # Data access layer
│ ├── entity/ # JPA entities
│ ├── dto/ # Request/response objects
│ ├── security/ # JWT utilities & filters
│ └── exception/ # Global exception handling
└── frontend/
└── src/
├── pages/ # Page components
├── components/ # Reusable UI components
├── context/ # Auth context
└── services/ # API client


---

## 🔮 Roadmap

- [ ] Reports page with revenue/sales trend charts
- [ ] PDF invoice generation for orders
- [ ] Purchase order approval workflow
- [ ] Deployment (Render/Railway + Vercel)

---

## 👤 Author

**Aditi Kangle**
Full Stack Developer | [LinkedIn](https://linkedin.com/in/aditi-kangle-38585b302) | kangleaditi@gmail.com

---

## 📄 License

This project is licensed under the MIT License.