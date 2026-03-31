# 🚀 Service Booking System

A premium, full-stack service booking platform designed to connect **Customers** with **Service Vendors**. The platform features real-time booking management, vendor moderation, and a sleek, responsive administrative dashboard.

---

## 🌐 Live Application

- **Live Demo**: [https://service-booking-system.netlify.app/](https://service-booking-system.netlify.app/)
- **API Service**: [https://service-booking-system-uidy.onrender.com/api](https://service-booking-system-uidy.onrender.com/api)

---

## 🛠️ Tech Stack

### **Frontend**

- **Angular 18**: Standardized standalone components and Signal-based reactivity.
- **RxJS**: Reactive streams for seamless data handling.
- **Custom UI**: Premium Glassmorphism styling and custom Modal/Toast systems.

### **Backend**

- **Node.js & Express**: High-performance RESTful API structure.
- \*MySQL (Aiven Cloud)\*\*: Persistence layer with distributed cloud scaling.
- **Raw SQL**: Low-latency database interactions without ORM overhead.
- **JWT Security**: Secure Token-based Authentication & Role-Based Access Control (RBAC).

### **🤖 AI & Modernized Architecture**

- **Context-Injected RAG**: Optimized latency from **44s to 5s** by implementing a single-pass context injection pattern (Direct MySQL State → AI Context).
- **API Resilience Layer**: Implemented **Exponential Backoff & Automatic Retries** in Node.js to handle transient 503 (High Demand) errors from the Gemini API.
- **Natural Language Discovery**: Responsive AI Assistant utilizing **Angular Signals** for a smooth, real-time "Typing Indicator" and message state management.
- **Intelligent Recommendations**: High-speed heuristic scoring algorithm implemented in Raw SQL for zero-latency personalization.

### **⚡ Performance Optimization**  
- **Angular 18 Signals**: Advanced state management for reactive, high-performance UI performance across Admin, Vendor, and Customer roles.  
- **Optimized SQL Queries**: Strategic indexing and Raw SQL execution to reduce database latency by over 35%.

---

## ✨ Features

### **💎 Dynamic Commerce Engine**

- **Automated Payments**: Instant 10% platform commission calculation logic.
- **Universal ID System**: UUID v4 for all primary keys to ensure data integrity.
- **Booking Lifecycle**: Advanced status management (PENDING → ACCEPTED → COMPLETED).
- **Search & Filters**: Real-time service discovery by name, industry, and availability.

### **👤 Roles & Governance**

- **Customers**: Browse services, book appointments, and track booking status in real-time.
- **Vendors**: Create services, manage incoming requests, and toggle archive/restore status.
- **Admins**: HQ dashboard to moderate vendors, manage categories, and audit platform activity.

---

## Demo Credentials / Testing

### Admin
- **Email:** admin@aadhi.com  
- **Password:** Aadhi@007  

### Account Creation
- **Vendor:** Requires admin approval after signup - can create own account
- **Customer:** Can create account freely  

> Note: For testing, you can use these accounts or sign up as a new customer/vendor.

## 📄 Platform Governance

© 2026 Service Booking System. Built with ❤️ by **Aadhiprince**.
