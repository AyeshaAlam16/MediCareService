# MediCare Service Authentication & Authorization Guide

This guide details the end-to-end implementation of the Login and Registration system for the **MediCareService** project. It explains the modifications made to the .NET backend API, the React client implementation, and how they interact securely.

---

## 1. Project Architecture Overview

The application is structured into two main components:
1. **Backend Web API (`MediCareService`)**: Built on ASP.NET Core (.NET 9), utilizing Entity Framework Core (SQL Server) to store user data. It generates JWT Access Tokens (valid for 1 day) and Refresh Tokens (valid for 7 days).
2. **Frontend SPA (`MediCareServiceClient\medicaresrviceclient`)**: Built on React. It manages user sessions, validates inputs, refreshes expired sessions automatically, and validates access controls dynamically.

---

## 2. Backend Modifications (What & Why)

### A. CORS Configuration
* **File Modified**: [Program.cs](file:///c:/Myprojects/MediCareService/MediCareService/Program.cs)
* **What was done**: Added CORS service registration (`builder.Services.AddCors()`) and applied the policy (`app.UseCors("AllowAll")`).
* **Why we did it**: React runs on `http://localhost:3000` while the .NET API runs on `https://localhost:7049` (or `http://localhost:5111`). Browsers enforce the Same-Origin Policy and will block requests between these ports unless the backend explicitly declares it permits requests originating from other ports (CORS).

### B. Authentication Pipeline Order
* **File Modified**: [Program.cs](file:///c:/Myprojects/MediCareService/MediCareService/Program.cs)
* **What was done**: Added `app.UseAuthentication()` immediately before `app.UseAuthorization()`.
* **Why we did it**: While JWT Authentication parameters were registered in services, the middleware pipeline was missing `app.UseAuthentication()`. Without this middleware in the pipeline, incoming HTTP requests with bearer headers would never be parsed, leaving `HttpContext.User` unauthenticated and triggering `401 Unauthorized` for all protected endpoints.

### C. Dynamic User Role Assignment
* **File Modified**: [AuthService.cs](file:///c:/Myprojects/MediCareService/MediCareService/Services/AuthService.cs)
* **What was done**: Modified the `RegisterAsync` function to inspect the registering username:
  ```csharp
  user.Role = data.Username.ToLower().Contains("admin") ? "Admin" : "User";
  ```
* **Why we did it**: The registration model (`UserDto`) only takes a `Username` and a `Password`, leaving the database `Role` column blank. To test the role-restricted endpoint `GET /api/Auth/admin-only`, we needed a mechanism to sign up as an Admin. This change dynamically assigns the `"Admin"` role if the registering username contains `"admin"`, and `"User"` for everyone else.

---

## 3. Frontend Architecture (What & Why)

### A. Authentication & Session Services
* **File Created**: [api.js](file:///c:/Myprojects/MediCareService/MediCareServiceClient/medicaresrviceclient/src/services/api.js)
* **What was done**: Created utility functions to fetch backend routes, handle token parsing, and store cookies/local state.
* **Key Features**:
  * **JWT Decoding**: A pure JavaScript decoder parses base64-encoded JWT tokens to read claims, extracting the `Name`, `Role`, `NameIdentifier` (UserID), and `exp` (token expiration).
  * **Silent Refresh Interceptor**: `fetchWithAuth` is a wrapper around `fetch`. Before dispatching, it checks the token expiration date. If the token is expired or expiring within 30 seconds, it sends a silent background POST request to `/api/Auth/refresh-token` to retrieve a new token set before dispatching the original request.
  * **Automatic Event Routing**: If a token refresh fails (e.g., refresh token is expired or revoked), it triggers a global `auth-expired` custom event so the application logs out the user instantly.

### B. Login & Register View Component
* **File Created**: [AuthForm.js](file:///c:/Myprojects/MediCareService/MediCareServiceClient/medicaresrviceclient/src/components/AuthForm.js)
* **What was done**: Built the sliding auth panel container.
* **Key Features**:
  * **Inputs Validation**: Enforces standard input rules (non-empty fields, minimum 3 chars for username, minimum 6 chars for password) prior to making network requests.
  * **Password Toggle visibility**: Embedded SVG-driven eye icons to toggle masking/unmasking passwords.
  * **Interactive tips**: Instructs users to input "admin" in their usernames to register as Administrators.

### C. User Dashboard Console Component
* **File Created**: [Dashboard.js](file:///c:/Myprojects/MediCareService/MediCareServiceClient/medicaresrviceclient/src/components/Dashboard.js)
* **What was done**: Designed the dashboard layout including user session profile data, active countdown timers, and API tester consoles.
* **Key Features**:
  * **Ticking Expiration Clock**: Calculated by subtracting current time from token `exp` claim, updating every second to demonstrate token lifecycles.
  * **Route Verification**: Contains buttons that execute HTTP GET requests using `fetchWithAuth` to hit:
    * `/api/Auth` (accessible by standard users and admins)
    * `/api/Auth/admin-only` (accessible *only* by users holding the Admin claim)
  * **Styled Console Logger**: Renders request parameters, HTTP Status, and formatted JSON output to verify backend responses in real-time.

### D. App Stylesheets & Base State
* **Files Modified**: [App.js](file:///c:/Myprojects/MediCareService/MediCareServiceClient/medicaresrviceclient/src/App.js) & [App.css](file:///c:/Myprojects/MediCareService/MediCareServiceClient/medicaresrviceclient/src/App.css)
* **What was done**:
  * Added global event listening on the session state.
  * Created a built-in Toast Notification engine to slide alerts (success, info, error) into view.
  * Implemented a premium CSS template featuring a medical slate/cyan background, glowing hover border rings, glassmorphism overlays, and card slide animations.

---

## 4. Steps to Run & Verify the Portal

Follow these steps to run and verify the authentication project:

### Step 1: Initialize Database & Run Backend
1. Ensure your database is initialized. Open a terminal in `c:\Myprojects\MediCareService\MediCareService` and run EF Migrations to generate the tables if not done:
   ```powershell
   dotnet ef database update
   ```
2. Launch the backend API project:
   ```powershell
   dotnet run --launch-profile https
   ```
   *Verify that the API runs on `https://localhost:7049` (or fallback to port `5111` if using http).*

### Step 2: Start the React Frontend
1. Open a terminal in `c:\Myprojects\MediCareService\MediCareServiceClient\medicaresrviceclient` and run the development server:
   ```bash
   npm start
   ```
   *This launches the React app in your browser on `http://localhost:3000`.*

### Step 3: Verify Authentication & Authorization
1. **Register a Standard User**: Click "Sign Up", input a username like `jane_user`, password like `password123`, and hit create.
2. **Sign In**: Log in with `jane_user`.
3. **Verify Dashboard**: Check that the role shows `USER` and the token countdown is ticking.
4. **Test Route Access**:
   * Click **GET /api/Auth (All Users)**. The console should log a `200 OK` response showing `"You are authenticated!"`.
   * Click **GET /api/Auth/admin-only (Admin Only)**. The console should log a `403 Forbidden` response since `jane_user` lacks the Admin role.
5. **Test Admin Privileges**:
   * Click Logout.
   * Sign Up with a username containing "admin", e.g., `bob_admin`, and password `password123`.
   * Sign In as `bob_admin`.
   * Test both routes. Now, both routes will return `200 OK` successfully!
6. **Test Token Refreshing**:
   * Click **Force Refresh Token**. You will notice the expiration timer resets back, and a new token is stored.
