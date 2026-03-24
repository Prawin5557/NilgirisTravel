# Quick Reference & Best Practices Guide

## 🚀 Quick Start Examples

### 1. Using Validators

```javascript
import { validators, validateBookingData } from '../utils/validators';

// Single field validation
const emailCheck = validators.email(userEmail);
if (!emailCheck.valid) {
  toast.error(emailCheck.message);
}

// Phone validation
const phoneCheck = validators.phone(userPhone);

// Password strength
const passCheck = validators.password(password);

// Name validation
const nameCheck = validators.name(fullName);

// Location validation
const locCheck = validators.location('Ooty');

// Date in future
const dateCheck = validators.futureDate(bookingDate);

// Number in range
const paxCheck = validators.numberRange(passengers, 1, 8);

// Currency amount
const amountCheck = validators.amount(totalPrice);

// Batch validation
const result = validateBookingData({
  email: 'user@example.com',
  phone: '9876543210',
  name: 'John Doe',
  travelDate: '2026-03-25T10:00',
  passengers: 2,
  amount: 5000
});

if (!result.valid) {
  Object.entries(result.errors).forEach(([field, message]) => {
    console.error(`${field}: ${message}`);
  });
}
```

### 2. Error Handling Pattern

```javascript
import { 
  parseApiError, 
  logError, 
  getUserFriendlyMessage,
  safeExecute 
} from '../utils/errorHandler';

// Pattern 1: Try-Catch
try {
  const data = await fetchData();
} catch (error) {
  const appError = parseApiError(error);
  logError(appError, { context: 'fetchData', userId: 123 });
  const message = getUserFriendlyMessage(appError);
  toast.error(message);
}

// Pattern 2: Safe Execute
const result = await safeExecute(
  () => fetchData(),
  null // fallback value
);

// Pattern 3: Retry with Backoff
import { retryWithBackoff } from '../utils/errorHandler';

const data = await retryWithBackoff(
  () => fetchData(),
  3, // max retries
  1000 // base delay in ms
);
```

### 3. API Utilities

```javascript
import {
  buildQueryParams,
  buildHeaders,
  cachedRequest,
  retryRequest
} from '../utils/apiUtils';

// Build query parameters
const query = buildQueryParams({
  location: 'Ooty',
  price_min: 3000,
  price_max: 10000
});
// Output: "?location=Ooty&price_min=3000&price_max=10000"

// Build headers
const headers = buildHeaders({
  'X-Custom-Header': 'value'
});

// Cached request (5 min TTL)
const featured = await cachedRequest(
  'featured_properties',
  () => getFeaturedProperties(),
  5 * 60 * 1000
);

// Retry request
const data = await retryRequest(() => fetchWithError(), 3);
```

### 4. Formatting Helpers

```javascript
import {
  formatDateIND,
  formatCurrency,
  calculateDuration,
  formatTime12h,
  debounce
} from '../utils/helpers';

// Format date
const displayDate = formatDateIND('2026-03-25'); // 25 Mar 2026
const withTime = formatDateIND('2026-03-25T14:30', true); // 25 Mar 2026, 02:30 PM

// Format currency
const price = formatCurrency(15000); // ₹15,000

// Calculate duration
const duration = calculateDuration('14:00', '18:30'); // 4 hr 30 min

// Format time
const time12h = formatTime12h('14:30'); // 02:30 PM

// Debounced search
const handleSearch = debounce((query) => {
  searchProperties(query);
}, 300);
```

### 5. Authentication

```javascript
import { loginUser, registerUser } from '../services/authService';

// Login user
try {
  const { token, user, expiresIn } = await loginUser({
    email: 'user@example.com',
    password: 'SecurePassword123!'
  });
  
  // Store token
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
  
} catch (error) {
  const message = getUserFriendlyMessage(error);
  toast.error(message); // "Email or password is incorrect."
}

// Register user
try {
  const { token, user, message } = await registerUser({
    name: 'John Doe',
    email: 'john@example.com',
    phone: '9876543210',
    password: 'SecurePass123!',
    accountType: 'Customer'
  });
} catch (error) {
  // Handle registration error
}
```

### 6. Bookings Management

```javascript
import {
  createBooking,
  getUserBookings,
  cancelUserBooking,
  downloadInvoice
} from '../services/bookingService';

// Create booking
const booking = await createBooking({
  type: 'Cab',
  title: 'Premium SUV',
  location: 'Ooty to Coonoor',
  travelDate: '2026-03-25T14:00',
  travelers: 2,
  totalAmount: 2500,
  billing: {
    name: 'John Doe',
    email: 'john@example.com',
    phone: '9876543210',
    address: 'Ooty, Tamil Nadu'
  },
  traveler: {
    name: 'John Doe',
    email: 'john@example.com',
    phone: '9876543210'
  }
});

// Get user's bookings
const myBookings = await getUserBookings({ type: 'Cab', status: 'Confirmed' });

// Cancel booking
await cancelUserBooking(bookingId);

// Download invoice
const invoiceBlob = await downloadInvoice(bookingId);
```

### 7. Travel Services

```javascript
import {
  getCabOptions,
  getPackagesCatalog,
  getAdventuresCatalog
} from '../services/travelCatalogService';

// Get cabs with filters
const cabs = await getCabOptions({
  category: 'Luxury',
  minPrice: 2000,
  maxPrice: 5000
});

// Get packages
const packages = await getPackagesCatalog({
  destination: 'Ooty',
  category: 'Honeymoon',
  minPrice: 8000,
  maxPrice: 15000,
  minRating: 4,
  sortBy: 'rating'
});

// Get adventures
const adventures = await getAdventuresCatalog({
  category: 'Trekking',
  difficulty: 'Moderate',
  sortBy: 'price-asc'
});
```

### 8. Bus Booking

```javascript
import { getBuses, bookBus, getBusSeats } from '../services/busService';

// Search buses
const buses = await getBuses({
  from: 'Ooty',
  to: 'Chennai',
  date: '2026-03-25',
  sortBy: 'rating'
});

// Get available seats
const seats = await getBusSeats(busId);

// Book bus
const booking = await bookBus({
  busId: 201,
  seats: ['A1', 'A2'],
  passenger: [
    { name: 'John Doe', age: 30, gender: 'M' },
    { name: 'Jane Doe', age: 28, gender: 'F' }
  ]
});
```

---

## 🔒 Security Best Practices

### ✅ Do's

```javascript
// ✅ Validate all inputs
const emailResult = validators.email(userInput);
if (!emailResult.valid) {
  throw new Error(emailResult.message);
}

// ✅ Use HTTPS only
const apiClient = axios.create({
  baseURL: 'https://api.example.com'
});

// ✅ Store token securely
localStorage.setItem('token', secureToken);

// ✅ Sanitize outputs
const safeData = sanitizeResponse(apiResponse);

// ✅ Handle auth errors
if (error.response?.status === 401) {
  clearStoredAuth();
  redirectToLogin();
}

// ✅ Log errors properly
logError(error, { context: 'operation', userId });

// ✅ Use rates limiting
await retryWithBackoff(operation, 3, 1000);
```

### ❌ Don'ts

```javascript
// ❌ Don't trust user input
const data = req.body; // Without validation

// ❌ Don't store sensitive data
localStorage.setItem('password', password);
localStorage.setItem('cardNumber', card);

// ❌ Don't expose error details
toast.error(error.response.data.sql); // SQL queries

// ❌ Don't make requests without validation
apiClient.post('/transaction', unvalidatedData);

// ❌ Don't ignore token expiry
// Always check with validators.futureDate()

// ❌ Don't make unbounded requests
while (true) { await fetchData(); } // Without limit

// ❌ Don't trust browser-only storage
// For sensitive data, use secure HTTP-only cookies
```

---

## 🎯 Common Use Cases

### Search with Validation

```javascript
const [searchQuery, setSearchQuery] = useState('');
const [error, setError] = useState('');

const handleSearch = useCallback((query) => {
  // Validate
  const locCheck = validators.location(query);
  if (!locCheck.valid) {
    setError(locCheck.message);
    return;
  }

  // Search
  setError('');
  performSearch(query);
}, []);
```

### Form with Batch Validation

```javascript
const handleSubmit = async (formData) => {
  // Validate all fields
  const validation = validateBookingData(formData);
  
  if (!validation.valid) {
    // Show field errors
    setFieldErrors(validation.errors);
    return;
  }

  // Proceed
  try {
    const result = await createBooking(formData);
    toast.success('Booking created!');
  } catch (error) {
    const msg = getUserFriendlyMessage(error);
    toast.error(msg);
  }
};
```

### API with Caching

```javascript
const useProperties = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const props = await cachedRequest(
          'all_properties',
          () => getProperties(),
          10 * 60 * 1000 // 10 min cache
        );
        setData(props);
      } catch (error) {
        logError(error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return { data, loading };
};
```

### List with Sorting & Filtering

```javascript
const filtered = useMemo(() => {
  let results = items;

  // Filter
  if (filters.category) {
    results = results.filter(
      (item) => item.category === filters.category
    );
  }

  // Sort
  if (sortBy === 'price') {
    results.sort((a, b) => a.price - b.price);
  }

  return results;
}, [items, filters, sortBy]);
```

---

## 📊 Performance Tips

1. **Memoize expensive calculations**
   ```javascript
   const result = useMemo(() => {
     return complexCalculation(data);
   }, [data]);
   ```

2. **Debounce search inputs**
   ```javascript
   const handleChange = debounce((query) => {
     search(query);
   }, 300);
   ```

3. **Cache API responses**
   ```javascript
   const data = await cachedRequest(key, fetchFn, ttl);
   ```

4. **Lazy load components**
   ```javascript
   const Component = lazy(() => import('./Component'));
   ```

5. **Optimize with useMemo/useCallback**
   ```javascript
   const handler = useCallback(() => {}, []);
   ```

---

## 🧪 Testing Examples

```javascript
// Test validation
describe('validators', () => {
  it('validates email', () => {
    const result = validators.email('test@example.com');
    expect(result.valid).toBe(true);
  });

  it('rejects invalid email', () => {
    const result = validators.email('invalid');
    expect(result.valid).toBe(false);
  });
});

// Test formatting
describe('formatCurrency', () => {
  it('formats to Indian Rupees', () => {
    expect(formatCurrency(1000)).toBe('₹1,000');
  });
});
```

---

## 📚 Documentation Files

- `src/utils/validators.js` - Validation functions
- `src/utils/errorHandler.js` - Error management
- `src/utils/apiUtils.js` - API utilities
- `src/utils/helpers.js` - General helpers
- `src/services/authService.js` - Authentication
- `src/services/bookingService.js` - Booking operations
- `IMPLEMENTATION_GUIDE.md` - Full implementation details

---

**Always refer to the JSDoc comments in each file for the most up-to-date documentation.**

