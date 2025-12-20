# Insyd Inventory POC

> **Live Demo:** [https://insyd-inventory-frontend.vercel.app/](https://insyd-inventory-frontend.vercel.app/)
> **Backend API:** [https://insyd-inventory-backend.onrender.com](https://insyd-inventory-backend.onrender.com)

---

## 🎯 Executive Summary

This repository contains the **frontend Proof of Concept (POC)** built as part of the *Problem Solving Document* for the **Insyd SDE Intern assignment**.

The objective of this POC is to demonstrate a **Single Source of Truth for inventory** that addresses two key operational problems faced by AEC material businesses:

1. **Dead Stock Visibility** – Identifying inventory that has not moved for a defined period, indicating blocked working capital.
2. **Stockout Prevention** – Providing real-time low stock alerts based on predefined reorder thresholds.

The POC focuses on **clarity, actionability, and operational realism**, rather than overengineering.

---

## 🛠 Tech Stack

* **Frontend:** Next.js 14 (App Router), Tailwind CSS
* **Backend:** Node.js, Express.js
* **Database:** PostgreSQL (Neon)
* **ORM:** Prisma
* **Architecture:** Decoupled Client–Server (REST-based)

---

## ✨ Key Features

* 📊 Centralized inventory dashboard
* ➕ SKU creation with automatic inventory initialization
* 🔄 Stock **IN / OUT** operations
* ⚠️ Low stock alerts using reorder thresholds
* 🧱 Dead stock identification (non-moving inventory)
* ⚡ Real-time updates after each operation
* 🎨 Clean, responsive UI optimized for operational use

---

## 🔗 Related Repositories

* **Frontend:** [https://github.com/roshangomes/insyd-inventory-frontend](https://github.com/roshangomes/insyd-inventory-frontend)
* **Backend:** [https://github.com/roshangomes/insyd-inventory-backend](https://github.com/roshangomes/insyd-inventory-backend)

---

## 🚀 How to Run Locally

### Prerequisites

* Node.js (v18+ recommended)
* PostgreSQL database (Neon / Supabase / Local)

---

### 1️⃣ Backend Setup

```bash
cd insyd-inventory-backend
npm install
```

Create a `.env` file:

```env
DATABASE_URL=postgresql://<username>:<password>@<host>:5432/<dbname>
PORT=5000
```

Run database migrations:

```bash
npx prisma migrate dev
```

Start the backend server:

```bash
npm run dev
```

Backend will run on:

```
http://localhost:5000
```

---

### 2️⃣ Frontend Setup

```bash
cd insyd-inventory-frontend
npm install
```

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open:

```
http://localhost:3000
```

---

## 🧠 Design Decisions & Assumptions

* SKU creation is treated as an administrative/onboarding action.
* Every SKU is initialized with zero stock to ensure full inventory visibility.
* SKUs are not hard-deleted to preserve inventory and transaction integrity.
* The POC prioritizes **visibility and operational actions** over advanced forecasting.

---

## 🔮 Future Roadmap (Phase 2)

To keep scope controlled for this assignment, the following features are intentionally deferred:

1. **ABC Classification Engine** – Automatic A/B/C classification based on sales velocity and value.
2. **Digital Gatekeeper (GRN)** – Formal Goods Receipt Note workflow with verification.
3. **Role-Based Access Control** – Separation of warehouse staff and managerial privileges.
4. **Mobile-first Scanning** – QR / barcode-based inventory updates.

---

## 📌 Conclusion

This POC demonstrates how basic process discipline combined with a lightweight, centralized tech system can significantly improve inventory visibility, reduce dead stock, and increase operational confidence for AEC material businesses.

---

**Author:** Roshan Gomes
**Assignment:** Insyd – Inventory Visibility POC
