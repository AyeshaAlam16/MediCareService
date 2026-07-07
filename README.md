# MediCareService

MediCareService is a comprehensive web application for managing medicare items, sales orders, purchase orders, and user authentication. It consists of a high-performance **ASP.NET Core Web API** backend and a modern **React** frontend client.

---

## Tech Stack
- **Backend**:
  - Framework: .NET 10.0 Web API
  - Database: MS SQL Server
  - ORM: Entity Framework Core (EF Core)
  - Documentation: OpenAPI (Swagger) & Scalar API
  - Security: JWT Bearer Authentication
- **Frontend**:
  - Framework: React (v19)
  - Packages: React Router, Axios, Standard CSS

---

## Folder Structure
```text
MediCareService/
│
├── MediCareService/              # ASP.NET Core Web API Backend
│   ├── Controllers/             # API Endpoints (Auth, Items, Orders)
│   ├── Data/                    # DbContext configurations
│   ├── Entities/                # Database entities
│   ├── Migrations/              # Entity Framework migrations
│   ├── Program.cs               # App entrypoint & middleware configuration
│   └── appsettings.json         # Settings & database connection strings
│
└── MediCareServiceClient/        # React Frontend Client
    └── medicaresrviceclient/    # React app codebase
```

---

## Backend Setup & Configuration

### 1. Prerequisites
- **.NET 10 SDK** installed.
- **SQL Server** instance running locally or remotely (e.g. SQL Express).
- Global EF Core CLI tool installed:
  ```bash
  dotnet tool install --global dotnet-ef
  ```
  *(If already installed, make sure it is updated: `dotnet tool update --global dotnet-ef`)*

### 2. Configuration
Open `MediCareService/appsettings.json` and configure:
1. **Connection String**: Update the connection string under `ConnectionStrings:MediCareServiceDB` to point to your SQL Server instance:
   ```json
   "ConnectionStrings": {
     "MediCareServiceDB": "Server=YOUR_SERVER_NAME;Database=MediCareServiceDB;Trusted_Connection=True;TrustServerCertificate=true;"
   }
   ```
2. **JWT AppSettings**: Modify the Token and details for JWT token signing if necessary:
   ```json
   "AppSettings": {
     "Token": "YourSuperSecretLongKey...",
     "Issuer": "MyAwesomeApp",
     "Audience": "MyAwesomeAudience"
   }
   ```

### 3. Entity Framework Core Migration Commands
Run these commands from the **root** of the workspace (`c:\Myprojects\MediCareService`):

*   **Apply existing migrations and create/update the database schema**:
    ```bash
    dotnet ef database update --project MediCareService
    ```
*   **Add a new migration** (if you make changes to Entities in `Entities/`):
    ```bash
    dotnet ef migrations add MigrationName --project MediCareService
    ```
*   **Remove the last migration** (if it has not been applied yet):
    ```bash
    dotnet ef migrations remove --project MediCareService
    ```
*   **Drop the database** (use with caution):
    ```bash
    dotnet ef database drop --project MediCareService
    ```

### 4. Running the Backend
From the root workspace directory, run:
```bash
dotnet run --project MediCareService
```
Once running, you can explore the API documentation at:
- **Scalar API Docs**: `https://localhost:7290/scalar/v1` or `http://localhost:5242/scalar/v1`
- **OpenAPI Json**: `https://localhost:7290/openapi/v1.json`

---

## Frontend Setup & Configuration

### 1. Prerequisites
- **Node.js** (v18+ recommended) and **npm** installed.

### 2. Installation
Navigate to the frontend application directory:
```bash
cd MediCareServiceClient/medicaresrviceclient
```
Install the package dependencies:
```bash
npm install
```

### 3. Running the Frontend
Start the React development server:
```bash
npm start
```
This runs the app in development mode at `http://localhost:3000`. The browser will open the page automatically.

---

## API Endpoints Overview
- **Authentication (`/api/Auth`)**:
  - `POST /api/Auth/register`: Register a new user.
  - `POST /api/Auth/login`: Authenticate and receive a JWT token.
- **Users (`/api/Users`)**:
  - CRUD operations on users.
- **Items (`/api/Item`)**:
  - Manage medicare inventory items.
- **Sales Orders (`/api/SalesOrder`)**:
  - Create and retrieve sales orders.
- **Purchase Orders (`/api/PurchaseOrder`)**:
  - Manage supplier purchase orders.
