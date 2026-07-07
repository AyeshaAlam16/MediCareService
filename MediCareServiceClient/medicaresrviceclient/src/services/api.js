/**
 * api.js - Medicare Authentication API Client
 * 
 * This module provides clean wrappers for interfacing with the .NET backend authentication endpoints.
 * It manages token storage, handles JWT decoding (extracting user roles, ID, and expiration),
 * and implements a production-grade interceptor pattern to automatically renew expired tokens.
 */

// Define the backend API base URL. Adjust if your IIS/dotnet run configuration details differ.
export const API_BASE_URL = 'https://localhost:7049/api';

/**
 * Decodes the JWT access token payload to extract claims such as roles,
 * user ID, and expiration timestamp.
 * 
 * @param {string} token - The raw JWT token string
 * @returns {object|null} - Decoded claims object or null if invalid
 */
export function decodeToken(token) {
  if (!token) return null;
  try {
    const base64Url = token.split('.')[1];
    if (!base64Url) return null;
    
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      window.atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    
    const decoded = JSON.parse(jsonPayload);
    
    // Extract claims (mapping standard .NET XML schema URIs to simple keys)
    const username = decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"] || decoded.unique_name || decoded.name || "";
    const role = decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] || decoded["http://schemas.xmlsoap.org/ws/2008/06/identity/claims/role"] || decoded.role || "";
    const userId = decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"] || decoded.nameid || decoded.sub || "";
    const expiry = decoded.exp ? decoded.exp * 1000 : 0; // Convert seconds to milliseconds
    
    return {
      username,
      role,
      userId,
      expiry,
      raw: decoded
    };
  } catch (error) {
    console.error("Failed to decode token:", error);
    return null;
  }
}

/**
 * Saves access and refresh tokens to local storage.
 * @param {object} tokens - Object containing accessToken and refreshToken
 */
export function saveSession(tokens) {
  if (tokens && tokens.accessToken && tokens.refreshToken) {
    localStorage.setItem('accessToken', tokens.accessToken);
    localStorage.setItem('refreshToken', tokens.refreshToken);
    
    // Decode user details and cache them
    const decoded = decodeToken(tokens.accessToken);
    if (decoded) {
      localStorage.setItem('userClaims', JSON.stringify(decoded));
    }
  }
}

/**
 * Retrieves the current session info from local storage.
 * @returns {object|null} - Session tokens and decoded user details
 */
export function getSession() {
  const accessToken = localStorage.getItem('accessToken');
  const refreshToken = localStorage.getItem('refreshToken');
  const claimsStr = localStorage.getItem('userClaims');
  
  if (!accessToken || !refreshToken) return null;
  
  return {
    accessToken,
    refreshToken,
    user: claimsStr ? JSON.parse(claimsStr) : decodeToken(accessToken)
  };
}

/**
 * Clears local storage session data.
 */
export function clearSession() {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('userClaims');
}

/**
 * Sends a registration request to the backend.
 * 
 * @param {string} username - User login ID
 * @param {string} password - User password
 * @param {string} email - Optional user email
 * @param {string} phone - Optional user phone
 * @returns {Promise<object>} - Registered user model
 */
export async function register(username, password, email, phone) {
  const response = await fetch(`${API_BASE_URL}/Auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password, email, phone })
  });
  
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || 'Registration failed');
  }
  
  return await response.json();
}

/**
 * Sends a login request, retrieves JWT and refresh tokens, and saves them.
 * 
 * @param {string} username - User login ID
 * @param {string} password - User password
 * @returns {Promise<object>} - Decoded session details
 */
export async function login(username, password) {
  const response = await fetch(`${API_BASE_URL}/Auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || 'Invalid username or password');
  }
  
  const tokens = await response.json(); // returns { accessToken, refreshToken }
  saveSession(tokens);
  return getSession();
}

/**
 * Invokes the backend refresh-token endpoint to generate a new access token.
 * 
 * @returns {Promise<object>} - Newly generated tokens
 */
export async function refreshSession() {
  const session = getSession();
  if (!session || !session.user || !session.user.userId) {
    throw new Error('No active session to refresh');
  }
  
  const response = await fetch(`${API_BASE_URL}/Auth/refresh-token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId: session.user.userId,
      refreshToken: session.refreshToken
    })
  });
  
  if (!response.ok) {
    clearSession();
    throw new Error('Refresh token session has expired or is invalid. Please log in again.');
  }
  
  const newTokens = await response.json();
  saveSession(newTokens);
  return getSession();
}

/**
 * Custom fetch wrapper that automatically appends the Bearer token
 * and handles token refresh if the access token has expired.
 * 
 * @param {string} endpoint - The relative API path (e.g. '/Auth')
 * @param {object} options - Fetch options
 * @returns {Promise<Response>} - Fetch response
 */
export async function fetchWithAuth(endpoint, options = {}) {
  let session = getSession();
  if (!session) {
    throw new Error('Unauthorized: No active session');
  }
  
  // Check if token has expired or is about to expire within 30 seconds
  const bufferTime = 30 * 1000; // 30 seconds buffer
  const isExpired = session.user && (Date.now() + bufferTime >= session.user.expiry);
  
  if (isExpired) {
    console.log("Access token expired or close to expiry. Attempting silent refresh...");
    try {
      session = await refreshSession();
    } catch (error) {
      console.warn("Silent refresh failed. User must re-authenticate:", error);
      clearSession();
      // Redirect or notify application level
      window.dispatchEvent(new CustomEvent('auth-expired'));
      throw new Error('Session expired. Please log in again.');
    }
  }
  
  // Set headers
  options.headers = {
    ...options.headers,
    'Authorization': `Bearer ${session.accessToken}`
  };
  
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;
  let response = await fetch(url, options);
  
  // Handle edge case where server rejects token even if client thought it was valid (e.g. server clock skew)
  if (response.status === 401) {
    console.warn("Received 401 Unauthorized. Retrying one-time token refresh...");
    try {
      session = await refreshSession();
      options.headers['Authorization'] = `Bearer ${session.accessToken}`;
      response = await fetch(url, options);
    } catch (error) {
      clearSession();
      window.dispatchEvent(new CustomEvent('auth-expired'));
      throw new Error('Session expired. Please log in again.');
    }
  }
  
  return response;
}

/**
 * Request to check general authentication claims status (Requires authorization)
 */
export async function testAuthenticatedRoute() {
  const response = await fetchWithAuth('/Auth');
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Status ${response.status}: ${text || 'Forbidden'}`);
  }
  return await response.json();
}

/**
 * Request to check Admin status (Requires role: Admin)
 */
export async function testAdminOnlyRoute() {
  const response = await fetchWithAuth('/Auth/admin-only');
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Status ${response.status}: ${text || 'Forbidden'}`);
  }
  return await response.json();
}

/**
 * Retrieves all users (Requires Admin/SuperAdmin role)
 */
export async function getUsers() {
  const response = await fetchWithAuth('/Users');
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || 'Failed to fetch users');
  }
  return await response.json();
}

/**
 * Creates a new user (Requires Admin/SuperAdmin role)
 */
export async function createUser(userData) {
  const response = await fetchWithAuth('/Users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData)
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || 'Failed to create user');
  }
  return await response.json();
}

/**
 * Updates an existing user (Requires Admin/SuperAdmin role)
 */
export async function updateUser(id, userData) {
  const response = await fetchWithAuth(`/Users/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData)
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || 'Failed to update user');
  }
  return await response.json();
}

/**
 * Deletes an existing user (Requires Admin/SuperAdmin role)
 */
export async function deleteUser(id) {
  const response = await fetchWithAuth(`/Users/${id}`, {
    method: 'DELETE'
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || 'Failed to delete user');
  }
  return await response.json();
}

/**
 * Retrieves all items
 */
export async function getItems() {
  const response = await fetchWithAuth('/Item');
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || 'Failed to fetch items');
  }
  return await response.json();
}

/**
 * Creates a new item
 */
export async function createItem(itemData) {
  const response = await fetchWithAuth('/Item', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(itemData)
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || 'Failed to create item');
  }
  return await response.json();
}

/**
 * Updates an item
 */
export async function updateItem(id, itemData) {
  const response = await fetchWithAuth(`/Item/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(itemData)
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || 'Failed to update item');
  }
  return await response.json();
}

/**
 * Deletes an item
 */
export async function deleteItem(id) {
  const response = await fetchWithAuth(`/Item/${id}`, {
    method: 'DELETE'
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || 'Failed to delete item');
  }
  return await response.json();
}

/**
 * Retrieves all sales orders
 */
export async function getSalesOrders() {
  const response = await fetchWithAuth('/SalesOrder');
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || 'Failed to fetch sales orders');
  }
  return await response.json();
}

/**
 * Retrieves a sales order by ID
 */
export async function getSalesOrderById(id) {
  const response = await fetchWithAuth(`/SalesOrder/${id}`);
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || 'Failed to fetch sales order details');
  }
  return await response.json();
}

/**
 * Creates a new sales order
 */
export async function createSalesOrder(orderData) {
  const response = await fetchWithAuth('/SalesOrder', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderData)
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || 'Failed to create sales order');
  }
  return await response.json();
}

/**
 * Updates an existing sales order
 */
export async function updateSalesOrder(id, orderData) {
  const response = await fetchWithAuth(`/SalesOrder/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderData)
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || 'Failed to update sales order');
  }
  return await response.json();
}

/**
 * Deletes an existing sales order
 */
export async function deleteSalesOrder(id) {
  const response = await fetchWithAuth(`/SalesOrder/${id}`, {
    method: 'DELETE'
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || 'Failed to delete sales order');
  }
  return await response.json();
}
