# BlanketRun – Frontend

**Connecting clothing donors with communities in need.**

## Overview

BlanketRun is a social-impact platform designed to connect clothing donors with shelters and NGOs that need essential winter supplies, including blankets and jackets.

This repository contains the frontend application, providing the user interface for exploring available stock, discovering shelters, managing pickup requests, and accessing AI-assisted features.

## Features

- **Dashboard:** View platform activity and key information.
- **User Authentication:** Login and registration interfaces.
- **Stock Management:** View, filter, and manage available stock.
- **Pickup Management:** Browse pickup opportunities and claim pickups.
- **Shelter Discovery:** Explore shelter information.
- **AI-Assisted Features:** Request parsing, matching suggestions, match explanations, and insights.
- **Reusable UI Components:** Component-based architecture for organized and maintainable development.

## Technology Stack

| Technology | Purpose |
|---|---|
| React 19 | Frontend library |
| Vite 8 | Development server and build tool |
| JavaScript | Application programming |
| Tailwind CSS 4 | Styling |
| React Router 7 | Application routing |
| Axios | HTTP requests |
| Recharts | Data visualization |
| Lucide React | Icons |
| React Hot Toast | Notifications |

## Project Structure

```text
frontend/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── ai/
│   │   ├── common/
│   │   ├── layout/
│   │   ├── pickups/
│   │   ├── shelters/
│   │   └── stock/
│   ├── context/
│   ├── data/
│   ├── hooks/
│   ├── pages/
│   ├── services/
│   ├── utils/
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm

### 1. Clone the Repository

```bash
git clone https://github.com/Ujjvl-hub/BlanketRun_App.git
```

### 2. Navigate to the Frontend Directory

```bash
cd BlanketRun_App/frontend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

Open the local development URL displayed in your terminal.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Creates a production build |
| `npm run lint` | Runs ESLint checks |
| `npm run preview` | Previews the production build |

## Application Architecture

The frontend follows a component-based architecture:

- **Pages:** Application screens and routes.
- **Components:** Reusable interface elements organized by functionality.
- **Context:** Shared application state and authentication context.
- **Hooks:** Reusable application logic.
- **Services:** API communication and service handling.
- **Data:** Application constants and mock data.
- **Utils:** Helper functions and formatting utilities.

## Backend Integration

The frontend includes a service layer for backend communication.

Relevant files:

- `src/services/api.js`
- `src/services/authService.js`
- `src/services/mockApi.js`

Mock data and API utilities are also included for development. Backend connectivity depends on the API configuration and deployment environment.

## Main Repository

**GitHub:** https://github.com/Ujjvl-hub/BlanketRun_App

The repository contains the project implementation.

## Project

Developed collaboratively for **AWS Winter Hacks**.

**BlanketRun – Connecting generosity with communities in need.**
