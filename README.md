# BlanketRun ❄️

### Connecting warmth with those who need it.

BlanketRun is a social-impact platform designed to connect clothing donors with shelters and NGOs that need essential winter supplies, such as blankets and jackets.

It aims to make winter donations more organized by bringing donation availability, shelter requirements, and pickup coordination into one platform.

## 🌍 The Problem

During winter, many people lack access to essential warm clothing. At the same time, donors may not know which shelters need supplies, what they need, or how to coordinate delivery.

This creates a gap between available donations and actual community needs.

## 💡 Our Solution

BlanketRun provides a centralized platform where donors and shelters can coordinate winter donations, manage available stock, and organize pickup requests, with AI-assisted workflows supporting the process.

## ✨ Key Features

- **Dashboard:** Overview of platform activity and key statistics.
- **Donation & Stock Management:** View and manage available winter supplies.
- **Shelter Management:** Explore shelter information and requirements.
- **Pickup Management:** View and manage donation pickup requests.
- **AI-Assisted Matching:** Support matching available supplies with shelter requirements.
- **AI Request Assistance:** Support structured processing of shelter requests.
- **User Authentication:** Login and registration interfaces.

## 📸 Project Preview

### Dashboard Overview
![BlanketRun Dashboard Overview]<img width="1907" height="940" alt="image" src="https://github.com/user-attachments/assets/5c98bb4f-b8d7-43db-b789-3aeda8f74a3d" />

### Dashboard Insights & Alerts
![BlanketRun Dashboard Insights]<img width="1911" height="957" alt="image" src="https://github.com/user-attachments/assets/3d0e6a2b-6737-4531-9d12-416db5d91d2e" />

### Stock Management
![BlanketRun stock Management]<img width="1911" height="966" alt="image" src="https://github.com/user-attachments/assets/1f4f5f98-9167-418e-bed0-f47c30c40190" />


### AI-Assisted Features
![BlanketRun AI Desk]<img width="1911" height="966" alt="AI desk" src="https://github.com/user-attachments/assets/6abac3e8-f0c6-4e81-805a-ddd30b65e87c" />



## 🛠️ Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| UI & Routing | Lucide React, React Router |
| API Integration | Axios |
| Backend | Node.js, AWS Lambda |
| API Layer | Amazon API Gateway |
| Database | Amazon DynamoDB |
| Infrastructure | AWS SAM |
| Frontend Hosting | AWS Amplify |
| Version Control | Git and GitHub |

## 🏗️ Architecture Overview

```text
Users
  |
  v
React + Vite Frontend
  |
  v
Amazon API Gateway
  |
  v
AWS Lambda Functions
  |
  v
Amazon DynamoDB

AI-assisted workflows support request processing
and donation matching.
```

## 📁 Repository Structure

```text
BlanketRun_App/
│
├── frontend/       # React application
├── backend/        # Serverless backend and Lambda functions
├── genAi/          # Reserved for future AI components
├── deployment/     # Deployment documentation
├── docs/           # Project documentation and screenshots
│
└── .gitignore
```

## 🚀 Getting Started

### Prerequisites

- Node.js and npm
- AWS CLI
- AWS SAM CLI
- AWS credentials configured (for backend deployment)

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### Backend Setup

```bash
cd backend
npm install
sam validate
sam build
```

To deploy the backend, configure your AWS credentials and deployment settings, then run:

```bash
sam deploy --guided
```

Refer to the `deployment/` and `backend/` documentation for additional setup and deployment details.

## ☁️ AWS Services

The project uses AWS services to support its serverless architecture:

- **AWS Amplify:** Frontend hosting.
- **Amazon API Gateway:** API entry point.
- **AWS Lambda:** Serverless backend functions.
- **Amazon DynamoDB:** Data storage.
- **AWS SAM:** Backend infrastructure build and deployment.

## 👥 Team Contributions

- **Frontend & Data:** Frontend interface, UI components, API integration, and data presentation.
- **Backend & AI:** Backend services, serverless functions, and AI-assisted functionality.

## 🎯 Project Information

- **Event:** AWS Winter Hacks
- **Category:** Social Impact / Community Support
- **Repository:** [BlanketRun_App](https://github.com/Ujjvl-hub/BlanketRun_App)

---

*Built to help make winter donations more accessible, organized, and impactful.*
