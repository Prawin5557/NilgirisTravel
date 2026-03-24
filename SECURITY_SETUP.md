# 🏔️ Nilgiris Travel App - Security & Setup Guide

## 🔐 **SECURITY IMPROVEMENTS IMPLEMENTED**

### ✅ Fixed Issues:

#### 1. **Authentication & Authorization**
- ✅ Removed hardcoded credentials from Login.jsx
- ✅ Implemented API-based authentication (calls `/api/auth/login`)
- ✅ Added Bearer token interceptor to all API requests (axios.js)
- ✅ Added role-based access control to ProtectedRoute
- ✅ Protected AdminDashboard with role verification
- ✅ Auto-logout on 401 (token expiration)

#### 2. **API Integration**
- ✅ Booking.jsx now makes real API calls to `/api/bookings/confirm`
- ✅ Login.jsx calls `/api/auth/login` instead of hardcoded check
- ✅ All API requests include Authorization header
- ✅ Error handling for 401, 403, 409, 400 responses
- ✅ Response interceptor handles session expiration

#### 3. **Data Protection**
- ✅ Updated BookingContext to sync with backend
- ✅ MyBookings pulls real data from context + backend
- ✅ Removed dummy/mock data where possible
- ✅ Environment variables for sensitive config

#### 4. **Access Control**
- ✅ Admin dashboard checks `user.role === 'admin'`
- ✅ Partner dashboard checks `user.role === 'partner'`
- ✅ Routes protected by ProtectedRoute with role validation
- ✅ Proper 403 error pages for unauthorized access

---

## 🚀 **SETUP INSTRUCTIONS**

### Prerequisites
- Node.js v18+
- npm or pnpm
- Backend API running on `http://localhost:5000`

### Installation

```bash
# Install dependencies
npm install
# or
pnpm install

# Create environment file
cp .env.example .env.local

# Update .env.local with your backend URL
# VITE_API_BASE_URL=http://localhost:5000/api

# Start development server
npm run dev
```

### Environment Configuration

Create `.env.local`:
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_DEV_SERVER_PORT=5173
VITE_ENV=development
```

---

## 🔑 **BACKEND API REQUIREMENTS**

Your backend must implement these endpoints:

### Authentication
```
POST /api/auth/login
Expected body: { email, password, role }
Expected response: { token, user: { id, name, email, role } }
```

### Bookings
```
POST /api/bookings/confirm
Authorization: Bearer {token}
Expected body: {
  hotelId,
  hotelTitle,
  checkIn,
  checkOut,
  guests,
  totalPrice,
  userId,
  guestDetails
}
Response: { id, ...bookingData }
```

### Auth Interceptor (Auto-Applied)
All requests include:
```
Authorization: Bearer <token>
WithCredentials: true
```

---

## 🔒 **SECURITY BEST PRACTICES**

### Do's ✅
- ✅ Store tokens in `localStorage` (frontend) - backend validates
- ✅ Always use HTTPS in production
- ✅ Validate user.role on both frontend AND backend
- ✅ Include token in Authorization header for protected routes  
- ✅ Handle 401 errors by clearing localStorage and redirecting to login
- ✅ Use environment variables for all config values

### Don'ts ❌
- ❌ Don't hardcode credentials in source code
- ❌ Don't store sensitive data in localStorage (only token)
- ❌ Don't trust frontend role checks alone - always validate backend
- ❌ Don't commit .env.local to git
- ❌ Don't send passwords over non-HTTPS connections
- ❌ Don't skip API validation/error handling

---

## 📋 **COMPREHENSIVE FIX CHECKLIST**

### Phase 1: Critical Fixes ✅
- [x] Auth interceptor added to axios.js
- [x] Booking.jsx API integration implemented
- [x] Login.jsx uses API instead of hardcoded checks
- [x] ProtectedRoute validates roles
- [x] AdminDashboard role protection added
- [x] Fixed Login.jsx import typo (soner → sonner)

### Phase 2: Data Flow ✅
- [x] BookingContext properly integrated
- [x] MyBookings reads from context
- [x] Booking data persists across page reloads (localStorage + backend)

### Phase 3: Environment & Config ✅
- [x] Created .env.example
- [x] Created .env.local.example
- [x] Added API configuration

---

## 🧪 **TESTING CHECKLIST**

Test these flows:

### Authentication Flow
```
1. Go to /login
2. Enter email/password
3. App calls /api/auth/login
4. Token saved to localStorage
5. Redirect to appropriate dashboard
6. Try accessing /admin-dashboard as non-admin → should show access denied
```

### Booking Flow
```
1. Go to /hotels
2. Select a hotel
3. Go to /booking
4. Confirm booking
5. App calls /api/bookings/confirm
6. Booking appears in /my-bookings
7. Refresh page → booking still visible (persisted)
```

### Token Expiration
```
1. Manually clear token from localStorage
2. Try accessing /my-bookings
3. Should redirect to /login
4. Or if token returns 401 from API
5. Auto-logout and redirect to /login
```

### Role-Based Access
```
1. Login as user → can access /
2. Login as partner → can access /partner-dashboard
3. Login as admin → can access /admin-dashboard
4. Try accessing /admin-dashboard as user → access denied page
```

---

## 📁 **KEY FILES MODIFIED**

| File | Changes | Impact |
|------|---------|--------|
| `src/api/axios.js` | Added auth interceptor | All API calls include token |
| `src/pages/Login.jsx` | Removed hardcoded auth | Real API authentication |
| `src/pages/Booking.jsx` | Added API call | Bookings persist on backend |
| `src/components/layout/ProtectedRoute.jsx` | Role validation | Routes protected by role |
| `src/pages/AdminDashboard.jsx` | Role check | Admin access only |
| `src/context/BookingContext.jsx` | Enhanced | Works with backend |
| `.env.example` | Created | Config template |

---

## 🐛 **ERROR HANDLING**

### API Errors Handled:

| Status | Scenario | Action |
|--------|----------|--------|
| 400 | Invalid request | Show error toast |
| 401 | Unauthorized/Expired | Clear storage, redirect to login |
| 403 | Forbidden (role check) | Show access denied page |
| 404 | Not found | Show "not found" message |
| 409 | Conflict (double booking) | Show "unavailable" message |
| 500+ | Server error | Show generic error, retry option |

---

## 🚨 **CRITICAL: BACKEND IMPLEMENTATION**

For the app to fully work, your `.NET` backend must:

1. **Implement `/api/auth/login`**
   - Verify email/password
   - Return JWT token
   - Include user role

2. **Implement `/api/bookings/confirm`**
   - Validate Authorization header
   - Check room availability
   - Save booking to database
   - Return booking ID

3. **Add JWT verification**
   - Validate token on each request
   - Return 401 if invalid/expired
   - Check user role for authorization

4. **Setup CORS**
   ```
   Allow-Origin: http://localhost:5173 (dev)
   Allow-Credentials: true
   Allow-Methods: GET, POST, PUT, DELETE
   Allow-Headers: Authorization, Content-Type
   ```

---

## 📞 **SUPPORT**

For issues:
1. Check browser console for errors
2. Check network tab for API responses
3. Verify backend is running on `localhost:5000`
4. Check `.env.local` configuration
5. Ensure token is in localStorage after login

---

**Last Updated:** March 24, 2026
**Version:** 1.0 - Full Security Audit & API Integration
