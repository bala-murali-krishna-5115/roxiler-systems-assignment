# Store Rating Web Application

🚀 **Live Demo URL:** [https://bala-murali-krishna-5115.github.io/roxiler-systems-assignment/](https://bala-murali-krishna-5115.github.io/roxiler-systems-assignment/)

A full-stack web application that enables users to view registered stores and submit 1 to 5 star ratings. Features a **Single Authentication System with Role-Based Access Control (RBAC)** supporting **System Administrator**, **Normal User**, and **Store Owner** roles.

---

## Tech Stack

- **Backend:** Node.js & Express.js
- **Database & ORM:** SQLite / PostgreSQL with Prisma ORM
- **Authentication:** JSON Web Tokens (JWT) & bcryptjs password hashing
- **Validation:** `express-validator` (enforcing exact strict rules)
- **Frontend:** React.js (Vite) with React Router DOM v7
- **Styling:** Tailwind CSS v4 & Lucide React Icons
- **HTTP Client:** Axios with request/response interceptors

---

## Strict Input Validation Rules

| Field | Validation Rule |
| --- | --- |
| **Name** | Min 20 characters, Max 60 characters |
| **Address** | Max 400 characters |
| **Password** | 8-16 characters, at least 1 uppercase letter (`A-Z`) & 1 special character (`!@#$%^&*`) |
| **Email** | Standard email format |
| **Rating** | Integer between 1 and 5 |

---

## Demo Credentials (Pre-Seeded)

The database comes pre-seeded with sample accounts complying with all validation rules:

| Role | Email | Password | Details |
| --- | --- | --- | --- |
| **System Admin** | `admin@roxiler.com` | `Password123!` | Full control, user & store creation, stats |
| **Store Owner 1** | `owner1@roxiler.com` | `Password123!` | Manages "Apex Electronics Hub" |
| **Store Owner 2** | `owner2@roxiler.com` | `Password123!` | Manages "Urban Coffee & Bakery" |
| **Normal User 1** | `user1@roxiler.com` | `Password123!` | Store directory search & rating submit/modify |
| **Normal User 2** | `user2@roxiler.com` | `Password123!` | Store directory search & rating submit/modify |

*Note: The login page includes one-click demo login buttons for instant testing!*

---

## Setup & Running Instructions

### 1. Backend Setup
```bash
cd backend
npm install
npx prisma db push
node prisma/seed.js
npm run dev
```
*Backend runs on `http://localhost:5000`*

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
*Frontend runs on `http://localhost:3000`*

---

## Features Overview

###  System Administrator
- Analytics Dashboard: Real-time counts of Total Users, Total Stores, Total Ratings.
- Add Users: Register Admins, Normal Users, or Store Owners with role-aware forms.
- Add Stores: Create stores and assign unassigned Store Owner managers.
- Directory Listings: Search and filter users/stores by Name, Email, Address, Role.
- Sorting: Column sorting (ascending/descending) on all fields.

### Normal User
- Public Sign Up & Single Login Portal.
- Store Directory: View all stores with overall average rating and personal submitted rating.
- Search & Filter: Live search stores by Name and Address.
- Interactive Star Rating: 5-star rating widget to submit new rating or modify existing submitted rating.
- Update Password: Secure password update modal.

### Store Owner
- Dashboard Overview: Assigned store details and average rating.
- Customer Reviews Log: Table displaying users who submitted ratings for their store (Name, Email, Address, Rating value, Submission Date).
- Update Password: Secure password update modal.

### Dear Roxiler Systems
- Why did you gave less time to submit this assignment? Only 2 days of time.