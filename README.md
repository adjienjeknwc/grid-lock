<div align="center">

# ⚡ Grid-Lock
### EV Charging Platform

**A full-stack MERN application connecting EV drivers with home charging station hosts — GPS discovery, live booking, wallet payments, and real-time price bidding.**

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Socket.io](https://img.shields.io/badge/Socket.io-010101?style=for-the-badge&logo=socketdotio&logoColor=white)](https://socket.io/)
[![Leaflet](https://img.shields.io/badge/Leaflet_Maps-199900?style=for-the-badge&logo=leaflet&logoColor=white)](https://leafletjs.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://grid-lock-vert.vercel.app)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat-square)](CONTRIBUTING.md)

**[⚡ View Live App](https://grid-lock-vert.vercel.app)**

</div>

---

## 📖 Overview

**Grid-Lock** is a full-stack **MERN** marketplace that connects EV drivers with everyday people who host home charging stations. Drivers can locate nearby chargers on a live map, reserve time slots for cars or bikes, pay through an integrated wallet, and leave reviews — while hosts get a dashboard to list and manage their own stations. A **Socket.io** real-time layer powers live price bidding, so charging costs can flex dynamically instead of being fixed.


<img width="1278" height="677" alt="Screenshot 2026-07-15 at 2 27 28 PM" src="https://github.com/user-attachments/assets/421bd7da-ddf9-4d4e-8c6d-2d1f439cacc3" />
<img width="1248" height="666" alt="Screenshot 2026-07-15 at 2 28 07 PM" src="https://github.com/user-attachments/assets/94493013-5fd1-4394-96f8-a206ac872a4c" />

---

## 🚀 Features

| Feature | Description |
|---|---|
| 📍 **Live GPS Tracking** | Find chargers near your real-time location on an interactive map |
| 🗓️ **Booking System** | Reserve time slots for **Cars** or **Bikes** |
| 💳 **Wallet & Payments** | Integrated dummy payment gateway with an in-app wallet system |
| 🏠 **Host Dashboard** | Users can deploy and manage their own charging stations |
| 🔄 **Real-Time Updates** | Socket.io-powered live price bidding on charging slots |
| ⭐ **Reviews** | Drivers can rate and review stations after use |

---

## 🏗️ Architecture

```
                        ┌───────────────────────────┐
                        │   React Client (Vite/CRA)   │
                        │   Leaflet Maps · Tailwind     │
                        └──────────────┬──────────────┘
                                       │  REST API + WebSocket
                                       ▼
                        ┌───────────────────────────┐
                        │   Express.js Server           │
                        │   (Node.js runtime)             │
                        └──────┬─────────────┬────────┘
                              │             │
                REST/CRUD    │             │  Real-time events
                              ▼             ▼
                ┌───────────────────┐  ┌───────────────────┐
                │      MongoDB          │  │    Socket.io          │
                │  (Users, Stations,     │  │  (Live price bidding,  │
                │   Bookings, Wallet)     │  │   booking updates)      │
                └───────────────────┘  └───────────────────┘
```

---

## 🛠️ Tech Stack

<div align="center">

| Layer | Technologies |
|---|---|
| **Frontend** | React.js · Leaflet Maps · Tailwind CSS |
| **Backend** | Node.js · Express.js |
| **Database** | MongoDB |
| **Real-Time** | Socket.io |
| **Deployment** | Vercel |

</div>

---

## 📦 Getting Started

### Prerequisites

- Node.js 18+
- npm
- A running MongoDB instance (local or Atlas)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/adjienjeknwc/grid-lock-ev-platform.git
cd grid-lock-ev-platform

# 2. Install client dependencies
cd client && npm install

# 3. Install server dependencies
cd ../server && npm install
```

### Running Locally

```bash
# Terminal 1: Start the server
cd server && node index.js

# Terminal 2: Start the client
cd client && npm start
```

The client will typically run on **`http://localhost:3000`**, connecting to the Express server for REST calls and real-time Socket.io events.

Or skip local setup entirely and try the **[⚡ Live App](https://grid-lock-vert.vercel.app)**.

---

## 🔄 How It Works

1. **Discover** — the driver opens the app and sees nearby charging stations plotted live on a Leaflet map based on GPS location.
2. **Book** — the driver selects a station, chooses a vehicle type (car or bike), and reserves an available time slot.
3. **Bid** — Socket.io streams live price updates for slots where hosts have enabled dynamic bidding.
4. **Pay** — payment is settled through the integrated wallet and dummy payment gateway.
5. **Review** — after charging, the driver leaves a rating and review for the station.
6. **Host** — station owners manage their listings, pricing, and bookings through a dedicated host dashboard.

---

## 🗺️ Roadmap

- [ ] Real payment gateway integration (Razorpay/Stripe)
- [ ] Push notifications for booking confirmations & bidding updates
- [ ] Host payout & earnings dashboard
- [ ] Route-based charger suggestions (not just proximity)
- [ ] Mobile app (React Native)

---

## ⚠️ Disclaimer

Grid-Lock is a **portfolio / demonstration project**. The payment gateway is a dummy implementation for demo purposes only — no real financial transactions are processed.

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](../../issues).

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

**Built with ⚡ to keep EVs charged and drivers moving.**

</div>
