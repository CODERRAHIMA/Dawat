
# 🍽️ Dawat - A Catering Service Management Platform

Dawat is a full-stack catering management platform that connects customers with catering businesses. It allows customers to explore catering packages, book events, track bookings, and make payments, while catering managers can manage their businesses and admins can monitor and control the entire platform.

---
## 🌐 Live Website

🔗 https://dawat-eta.vercel.app

---

## ✨ Key Features

### 🔐 Authentication & Authorization
- Email and password registration and login.
- Google social sign-in.
- Secure session and JWT-based API authentication.
- Role-based access for Customers, Managers, and Admins.
- Protected routes and dashboards.
- Admin-controlled manager approval system.

### 🌐 Public Website
- Responsive homepage with featured catering content.
- Browse and search catering packages.
- Category and price filtering with sorting and pagination.
- Detailed package pages with image galleries and menus.
- About and Contact pages.
- Public customer testimonials and reviews.

### 👤 Customer Dashboard
- Dashboard overview with booking summaries and recent activities.
- Explore packages and submit booking requests.
- View booking details and track booking status.
- Cancel eligible pending bookings.
- Make payments through Stripe.
- View payment history and transaction details.
- Manage personal profile.
- Submit reviews after completed events.

### 🏢 Catering Manager Dashboard
- Dashboard overview with booking and revenue statistics.
- Create and manage catering business profiles.
- View business approval status.
- Create, edit, activate, and delete catering packages.
- Manage package menus, pricing, images, and guest limits.
- Accept or reject booking requests.
- Update event progress and booking status.
- Monitor payments, transactions, and customer reviews.
- Manage personal profile information.

### 🛡️ Admin Dashboard
- Platform-wide dashboard and analytics.
- Manage customers and user accounts.
- Approve and manage catering managers.
- Approve catering businesses.
- Manage catering categories and packages.
- Monitor and moderate all bookings.
- Track payments and transactions.
- Update user roles and account statuses.
- View platform activity and performance statistics.

### 📅 Booking & Payment System
- Customers can request bookings for published packages.
- Managers can accept or reject booking requests.
- Track event progress from confirmation to completion.
- Stripe checkout for completed events.
- Secure payment verification through Stripe webhooks.
- Store transaction records and payment statuses.

### ⭐ Reviews & Analytics
- Customer ratings and reviews after eligible completed events.
- Public testimonials section.
- Customer, Manager, and Admin dashboard analytics.
- Booking, revenue, package, and transaction statistics.

### 🤖 Dawat AI Assistant
- Interactive AI-powered chat assistant.
- Answers catering, package, booking, and platform-related questions.
- Google Gemini API integration.
- Conversation history support.
- Rate limiting for assistant requests.

---

## 🛠️ Technology Stack

🎨 **Frontend** - Next.js | React | TypeScript | Tailwind CSS | Shadcn/ui | Framer Motion | Recharts

⚙️ **Backend** - Node.js | Express.js | TypeScript | CORS | dotenv

🗄️ **Database** - MongoDB | Mongoose

🔐 **Authentication** - Better Auth | MongoDB Adapter | JWT | Role-Based Authentication

💳 **Payment Gateway** - Stripe | Stripe Webhooks

🤖 **AI Integration** - Google Gemini API

🖼️ **Image Hosting** - ImgBB

🚀 **Deployment** - Vercel

---

## 📦 NPM Packages Used

### 🌐 Web (Frontend)

- `next`
- `react`
- `react-dom`
- `typescript`
- `tailwindcss`
- `tw-animate-css`
- `framer-motion`
- `lucide-react`
- `react-icons`
- `recharts`
- `better-auth`
- `@better-auth/mongo-adapter`
- `@base-ui/react`
- `class-variance-authority`
- `shadcn`
- `zod`
- `react-hot-toast`
- `mongodb`

### ⚙️ API (Backend)

- `express`
- `mongoose`
- `better-auth`
- `@better-auth/mongo-adapter`
- `@google/genai`
- `stripe`
- `jose`
- `cors`
- `dotenv`
- `multer`

---

## 👥 User Roles

| Role | Responsibilities |
|:---|:---|
| 👤 Customer | Explore packages, book events, make payments, and submit reviews. |
| 🏢 Manager | Manage catering businesses, packages, bookings, and transactions. |
| 🛡️ Admin | Manage users, approve managers, moderate bookings, and monitor the platform. |

---

## 🔄 Booking Workflow

1. Customer explores and selects a catering package.
2. Customer submits a booking request with event details.
3. Catering Manager reviews and accepts or rejects the request.
4. Accepted bookings move through the event preparation stages.
5. Manager updates the event status until completion.
6. Customer completes the payment through Stripe.
7. Customer can submit a review after the event is completed.

---

## 🚀 Deployment

- **Frontend:** Vercel
- **Backend:** Vercel
- **Database:** MongoDB Atlas
- **Image Hosting:** ImgBB
- **Payment Processing:** Stripe

---

**Dawat — Making Every Event Memorable!** 🍽️✨
