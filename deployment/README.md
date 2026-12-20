# BlanketRun – Deployment

## 1. Overview

BlanketRun is a social-impact platform that connects clothing donors with shelters and NGOs that need essential winter supplies, including blankets and jackets.

This directory contains deployment documentation for the complete application, covering frontend hosting and backend infrastructure.

## 2. Deployment Architecture

BlanketRun uses AWS services for frontend hosting and backend deployment.

| Application Layer | Technology | Purpose |
|---|---|---|
| Frontend | React + Vite | User interface |
| Frontend Hosting | AWS Amplify | Build and host the frontend application |
| API Layer | Amazon API Gateway | Expose backend API endpoints |
| Backend | AWS Lambda | Execute serverless functions |
| Database | Amazon DynamoDB | Store application data |
| Infrastructure | AWS SAM | Define and deploy backend resources |

### Architecture Flow

```text
                 BlanketRun
                     |
              +------+------+
              |             |
           Frontend      Backend
              |             |
         AWS Amplify    API Gateway
                            |
                       AWS Lambda
                            |
                       DynamoDB
```

## 3. Project Structure

Deployment configuration and application code are maintained in their respective directories.

```text
BlanketRun_App/
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── src/
│   ├── template.yaml
│   ├── package.json
│   └── samconfig.toml
│
├── deployment/
│   └── README.md
│
├── docs/
└── .gitignore
```

**Important deployment files:**

- `frontend/package.json` – Frontend dependencies and build scripts.
- `backend/template.yaml` – AWS SAM infrastructure definition.
- `backend/samconfig.toml` – Local SAM deployment configuration, if present.
- `deployment/README.md` – Deployment instructions.

## 4. Prerequisites

Before deployment, ensure the following are available:

- AWS account with appropriate permissions.
- Node.js and npm.
- AWS CLI.
- AWS SAM CLI.
- Configured AWS credentials.
- Access to the project repository.

Verify installations:

```bash
node --version
npm --version
aws --version
sam --version
```

## 5. Frontend Deployment – AWS Amplify

The frontend application is built using React and Vite and can be hosted through AWS Amplify.

### Build Configuration

**Application directory:** `frontend`

**Build command:**

```bash
npm run build
```

**Build output directory:**

```text
dist
```

### Deployment Steps

1. Open the AWS Amplify Console.
2. Connect the GitHub repository.
3. Select the appropriate repository and branch.
4. Configure the frontend application build settings.
5. Set the application root directory to `frontend`.
6. Configure the build command as `npm run build`.
7. Set the build output directory to `dist`.
8. Review the configuration and deploy.

After a successful deployment, Amplify provides a hosted application URL.

**Note:** Configure the frontend API base URL to point to the deployed backend API endpoint. Use appropriate environment variables and do not expose secrets in frontend code.

## 6. Backend Deployment – AWS SAM

The backend infrastructure is defined in:

```text
backend/template.yaml
```

### Deployment Steps

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Validate the SAM template:

```bash
sam validate
```

Build the backend:

```bash
sam build
```

For the initial deployment:

```bash
sam deploy --guided
```

Configure the required deployment parameters, including:

- CloudFormation stack name.
- AWS region.
- Required IAM permissions.
- Deployment confirmation settings.

For subsequent deployments, use:

```bash
sam build
sam deploy
```

After successful deployment, retrieve the API endpoint and other resource outputs from the CloudFormation stack.

## 7. Post-Deployment Verification

After deploying both application layers:

- Verify the frontend application through its Amplify URL.
- Confirm that the backend CloudFormation stack deployed successfully.
- Check the API Gateway endpoint.
- Verify the expected Lambda functions.
- Check the DynamoDB resources.
- Test frontend-to-backend API communication.
- Review Amazon CloudWatch logs if errors occur.

## 8. Security and Configuration

- Never commit AWS access keys, secret keys, passwords, or tokens.
- Keep sensitive environment variables out of version control.
- Review IAM permissions before deployment.
- Verify the AWS region and target CloudFormation stack.
- Keep deployment-specific configuration secure.
- Configure CORS appropriately for the deployed frontend domain.

## 9. Useful Resources

- [AWS Amplify Documentation](https://docs.aws.amazon.com/amplify/)
- [AWS SAM Documentation](https://docs.aws.amazon.com/serverless-application-model/)
- [AWS Lambda Documentation](https://docs.aws.amazon.com/lambda/)
- [Amazon API Gateway Documentation](https://docs.aws.amazon.com/apigateway/)
- [Amazon DynamoDB Documentation](https://docs.aws.amazon.com/dynamodb/)

## 10. Project Information

**Project:** BlanketRun

**Category:** Social Impact / Community Support

**Purpose:** Connecting blanket and jacket donors with shelters and NGOs.

**Event:** AWS Winter Hacks

**Repository:** [Ujjvl-hub/BlanketRun_App](https://github.com/Ujjvl-hub/BlanketRun_App)

---

**BlanketRun – Connecting generosity with communities in need.**
