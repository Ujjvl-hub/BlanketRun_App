# BlanketRun – Backend

## About the Project

BlanketRun is a social-impact platform designed to connect people willing to donate blankets and jackets with shelters and NGOs that need warm clothing.

The backend powers the application's core operations, handles API requests, processes application data, and connects the frontend with AWS services.

## Backend Technologies

- **Node.js 24.x** – Backend runtime
- **AWS Lambda** – Serverless backend execution
- **Amazon API Gateway** – API management and HTTP communication
- **AWS SAM** – Serverless application deployment
- **JavaScript** – Backend programming language

## Backend Architecture

The backend follows a serverless architecture.

1. The frontend sends HTTP requests.
2. Amazon API Gateway receives the requests.
3. AWS Lambda executes the corresponding backend functions.
4. The functions process the requests and return responses.
5. The frontend displays the results to users.

## Project Structure

```text
backend/
├── (Backend function folders)
├── (API and service files)
└── README.md
```

The exact folder structure depends on the implemented backend modules.

## Getting Started

### Prerequisites

- Node.js 24.x
- npm
- AWS CLI
- AWS SAM CLI
- An AWS account

### Installation

Clone the repository:

```bash
git clone https://github.com/ypjuri1728/BlanketRun_App.git
```

Navigate to the project:

```bash
cd BlanketRun_App
```

Install backend dependencies in the relevant backend function directories using npm.

### AWS Deployment

The project uses AWS Serverless Application Model (SAM).

From the directory containing `template.yaml`, run:

```bash
sam build
```

Deploy the application:

```bash
sam deploy
```

Configure AWS credentials and deployment parameters before deploying.

## Frontend Integration

The frontend communicates with the backend through API Gateway endpoints.

The API base URL should be configured in the frontend environment settings.

Do not commit private API credentials, access keys, or other secrets to GitHub.

## Deployment

BlanketRun uses AWS serverless infrastructure to deploy and run its backend services.

## Project Information

**Project:** BlanketRun

**Category:** Social Impact / Community Support

**Purpose:** Connecting blanket and jacket donors with shelters and NGOs.

**Repository:** [BlanketRun_App](https://github.com/Ujjvl-hub/BlanketRun_App)

---

Built with ❤️ for AWS Winter Hacks.
