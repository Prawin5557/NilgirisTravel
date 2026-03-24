# Mock Data Reference Guide

## Overview
The Nilgiris Travel App includes comprehensive mock data for testing all sections and features. Demo mode is enabled by default and uses localStorage to persist data during user sessions.

## Demo Mode Credentials

### Admin Account
- **Email:** `admin@gmail.com`
- **Password:** `admin123`
- **Role:** Admin

### Partner Account
- **Email:** `partner@nilgiris.com`
- **Password:** `partner123`
- **Role:** Partner/Business

### Regular User Accounts
- **Email:** `user@nilgiris.com` | **Password:** `user123`
- **Email:** `rajesh.kumar@gmail.com` | **Password:** `password123`
- **Email:** `priya.singh@gmail.com` | **Password:** `password123`

---

## Mock Data Sections

### 1. Cabs (5 Options)
**File:** `src/services/demoTravelData.js` (`demoCabOptions`)

- **Economy Sedan** - ₹1,200 | 4 seats, 2 bags | Best Value
- **Premium SUV** - ₹2,500 | 6 seats, 4 bags | Top Rated
- **Luxury Crossover** - ₹4,200 | 4 seats, 3 bags | Premium
- **XL Van** - ₹3,800 | 8 seats, 6 bags | Best for Groups
- **Compact Hatchback** - ₹850 | 4 seats, 1 bag | Budget

**Routes:** Ooty, Coonoor, Kotagiri, Mettupalayam
**Trip Types:** Outstation, Local, Airport

---

### 2. Packages (6 Packages)
**File:** `src/services/demoTravelData.js` (`demoPackages`)

| Package | Category | Duration | Price | Rating |
|---------|----------|----------|-------|--------|
| Ooty Misty Mountains | Family | 3D/2N | ₹8,499 | 4.9⭐ |
| Coonoor Tea Estate Escape | Honeymoon | 2D/1N | ₹12,999 | 4.8⭐ |
| Nilgiris Adventure Combo | Adventure | 4D/3N | ₹6,999 | 5.0⭐ |
| Solo Traveler's Paradise | Solo | 5D/4N | ₹5,499 | 4.7⭐ |
| Family Fun Getaway | Family | 3D/2N | ₹9,999 | 4.9⭐ |
| Photography Retreat | Adventure | 4D/3N | ₹11,499 | 4.6⭐ |

---

### 3. Adventures (10 Activities)
**File:** `src/services/demoTravelData.js` (`demoAdventures`)

| Activity | Category | Duration | Difficulty | Price | Rating |
|----------|----------|----------|-----------|-------|--------|
| Misty Peak Trekking | Trekking | 6 Hours | Moderate | ₹1,200 | 4.9⭐ |
| Starlight Camping | Camping | Overnight | Easy | ₹3,500 | 4.8⭐ |
| Pykara Lake Boating | Water | 45 Mins | Easy | ₹800 | 4.7⭐ |
| Tea Trail Cycling | Cycling | 3 Hours | Hard | ₹1,500 | 4.6⭐ |
| Hidden Valley Tour | Sightseeing | 5 Hours | Easy | ₹2,200 | 5.0⭐ |
| Wild Photography | Photography | 4 Hours | Moderate | ₹1,100 | 4.9⭐ |
| Mountain Biking Extreme | Cycling | 4 Hours | Hard | ₹2,000 | 4.8⭐ |
| Paragliding Adventure | Sightseeing | 30 Mins | Easy | ₹4,500 | 4.95⭐ |
| Waterfall Trek & Bath | Trekking | 3.5 Hours | Moderate | ₹950 | 4.7⭐ |
| Bird Watching Sunrise | Photography | 3 Hours | Easy | ₹800 | 4.6⭐ |

---

### 4. Hotels & Accommodations (5 Properties)
**File:** `src/services/demoService.js` (`seededProperties`)

| Property | Type | Location | Price Range | Rating | Rooms |
|----------|------|----------|------------|--------|-------|
| Misty Valley Resort | Hotel | Ooty | ₹3,200-7,200 | 4.8⭐ | 3 |
| Coonoor Heritage Villa | Villa | Coonoor | ₹4,500-6,300 | 4.7⭐ | 2 |
| Kotagiri Peak Homestay | Homestay | Kotagiri | ₹3,500 | 4.5⭐ | 1 |
| The Nilgiri Tea House | Hotel | Ooty | ₹2,800-5,000 | 4.6⭐ | 2 |
| Kurinji Valley Resort | Resort | Coonoor | ₹8,500-15,000 | 4.9⭐ | 3 |

**Room Types:** Standard, Deluxe, Suite, Villa
**Amenities:** WiFi, Parking, Breakfast, Pool, Gym, Spa, AC, Security

---

### 5. Buses (6 Bus Services)
**File:** `src/services/demoService.js` (`seededBuses`)

| Bus Service | Route | Type | Price | Rating |
|------------|-------|------|-------|--------|
| SRS Travels | Ooty → Chennai | A/C Sleeper (2+1) | ₹1,250 | 4.5⭐ |
| Orange Tours | Ooty → Chennai | A/C Sleeper (2+1) | ₹1,650 | 4.8⭐ |
| KPN Travels | Ooty → Bangalore | Non A/C Seater | ₹980 | 3.8⭐ |
| SRS Express | Coonoor → Bangalore | A/C Sleeper (2+2) | ₹1,100 | 4.7⭐ |
| Green Hills Transport | Mettupalayam → Chennai | A/C Seater | ₹1,450 | 4.6⭐ |
| Premium Nilgiris | Ooty → Coimbatore | A/C Seater | ₹550 | 4.4⭐ |

**Amenities:** WiFi, Plugs, Water, Snacks, Phone Chargers, TV

---

### 6. Users (8 Demo Users)
**File:** `src/services/demoService.js` (`seededUsers`)

| User | Email | Role | Status |
|------|-------|------|--------|
| Admin User | admin@gmail.com | Admin | Active |
| Partner Host | partner@nilgiris.com | Partner | Active |
| Traveler Guest | user@nilgiris.com | User | Active |
| Rajesh Kumar | rajesh.kumar@gmail.com | User | Active |
| Priya Singh | priya.singh@gmail.com | User | Active |
| Amit Patel | amit.patel@business.com | Partner | Active |
| Deepak Gupta | deepak.gupta@business.com | Partner | Pending |
| Admin Support | support@admin.com | Admin | Active |

---

### 7. Sample Bookings (4 Hotel Bookings)
**File:** `src/services/demoService.js` (`seededBookings`)

| Booking | Property | Guest | Check-in | Check-out | Status | Amount |
|---------|----------|-------|----------|-----------|--------|--------|
| 10001 | Misty Valley Resort | User (ID:3) | 2026-03-28 | 2026-03-30 | Confirmed | ₹9,600 |
| 10002 | Coonoor Heritage Villa | Rajesh Kumar | 2026-04-01 | 2026-04-03 | Confirmed | ₹12,600 |
| 10003 | The Nilgiri Tea House | Priya Singh | 2026-03-25 | 2026-03-26 | Confirmed | ₹5,000 |
| 10004 | Kurinji Valley Resort | User (ID:3) | 2026-04-05 | 2026-04-08 | Pending | ₹36,000 |

---

## How to Test Each Section

### Testing Cabs
1. Navigate to **Cabs** page
2. Enter pickup and drop locations (e.g., Ooty → Coonoor)
3. Select trip type (Outstation/Local/Airport)
4. Choose passengers and baggage
5. View 5 different cab options with pricing

### Testing Packages
1. Navigate to **Packages** page
2. Filter by category (All/Family/Honeymoon/Adventure/Solo)
3. Set departure date and travelers
4. Select any of 6 packages
5. View detailed information and pricing

### Testing Adventures
1. Navigate to **Adventures** page
2. Browse 10 different adventure activities
3. Filter by category (Trekking/Camping/Water/Cycling/Sightseeing/Photography)
4. Select date and travelers
5. Book any activity

### Testing Hotels
1. Navigate to **Hotels** page
2. Set check-in/check-out dates
3. View 5 featured properties
4. Click property to see rooms and amenities
5. Book a room

### Testing Buses
1. Navigate to **Bus** page
2. Select From/To (e.g., Ooty → Chennai)
3. Choose date
4. View 6 different bus services
5. Select seats and book

### Testing Admin Dashboard
1. Login as `admin@gmail.com` / `admin123`
2. View **Admin Dashboard** to see:
   - Total users: 8
   - Total properties: 5
   - Total bookings: 4
   - Total revenue calculation
   - User management (Active/Pending/Suspended)
   - Property management
   - Booking management

### Testing Partner Dashboard
1. Login as `partner@nilgiris.com` / `partner123`
2. View **Partner Dashboard** to see:
   - Owned properties: 5
   - Managed rooms: 11
   - Partner-specific bookings
   - Revenue from bookings

### Testing User Bookings
1. Login as `user@nilgiris.com` / `user123`
2. Navigate to **My Bookings** to see:
   - Hotel bookings (2 confirmed, 1 pending)
   - Edit/Cancel options
   - Download invoices
   - Booking history

---

## Demo Services Structure

### Main Demo Files
- **`demoService.js`** - User, Property, Booking, Bus management
- **`demoTravelData.js`** - Cabs, Packages, Adventures catalog
- **`demoBookingService.js`** - Unified booking system for all types

### Key Features
- ✅ localStorage persistence
- ✅ Realistic data generation
- ✅ Proper role-based access
- ✅ Booking status management
- ✅ Invoice generation
- ✅ Seat booking for buses
- ✅ Room availability tracking

---

## Resetting Mock Data

To reset all mock data and start fresh:

1. Open browser DevTools (F12)
2. Go to **Application** → **Local Storage**
3. Delete keys starting with `nilgiris_demo_`
4. Refresh the page

All mock data will be regenerated on next load.

---

## Notes

- Demo mode is controlled by `VITE_ENABLE_DEMO_MODE` environment variable
- All data is stored in browser localStorage (not server)
- Bookings created via UI are added to the demo data
- Bus seat allocation is dynamic and updates in real-time
- Partner can only see their own properties
- Admin can see all data

---

## Testing Checklist

- [ ] Cabs - All 5 options display correctly
- [ ] Packages - All 6 packages available with filtering
- [ ] Adventures - All 10 activities available
- [ ] Hotels - All 5 properties with room details
- [ ] Buses - All 6 bus services with seat booking
- [ ] Admin Dashboard - Stats and user management work
- [ ] Partner Dashboard - Property and booking management work
- [ ] User Bookings - MyBookings displays user's bookings
- [ ] Login/Register - All demo credentials work
- [ ] Booking Creation - Can book any service and see it in bookings
