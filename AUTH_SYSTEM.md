## Authentication System Documentation

### Overview

The dashboard now features a complete authentication system that:
- Requires organization email (@myhq.in) to sign in/up
- Provides Sign-In and Sign-Up pages with professional UI
- Stores user sessions locally (production: use backend auth)
- Shows user info in dashboard header with Sign-Out button
- Validates email domain and password requirements

### Features

**Sign-In Page**
- Email and password fields
- Validates @myhq.in email domain
- Shows demo credentials (demo@myhq.in / demo123)
- Switch to Sign-Up page
- Real-time error messages

**Sign-Up Page**
- Full Name, Email, Password, Confirm Password
- @myhq.in email domain validation
- Minimum 6 character password
- Password confirmation matching
- Terms & conditions acknowledgment

**Dashboard Integration**
- User info displays in top-right header
- Shows user name and email
- Red "Sign Out" button for logout
- Session persists on page refresh

### Demo Credentials

Email: `demo@myhq.in`
Password: `demo123`

### File Structure

```
src/
├── authStore.ts              # Zustand auth store with sign-in/up logic
├── pages/
│   ├── SignIn.tsx           # Sign-in page component
│   └── SignUp.tsx           # Sign-up page component
├── hooks/
│   └── useAuthInit.ts       # Initialize demo account
├── components/
│   └── DashboardLayout.tsx   # Updated with user info & sign-out
└── App.tsx                   # Updated with auth routing
```

### How It Works

1. **App.tsx** checks `isAuthenticated` from auth store
2. If NOT authenticated → Show Sign-In/Sign-Up pages
3. If authenticated → Show dashboard
4. User data stored in localStorage (myhq_users)
5. Sessions persist via Zustand persist middleware

### Sign-In Flow

```
SignIn Component
  ↓
Email/Password Input
  ↓
validate @myhq.in email
  ↓
useAuthStore.signIn()
  ↓
Check localStorage credentials
  ↓
Create user session
  ↓
Update auth store (isAuthenticated = true)
  ↓
Redirect to Dashboard
```

### Sign-Up Flow

```
SignUp Component
  ↓
Name, Email, Password Input
  ↓
validate @myhq.in email
  ↓
validate password (min 6 chars)
  ↓
useAuthStore.signUp()
  ↓
Check if email exists
  ↓
Store in localStorage
  ↓
Create user session
  ↓
Redirect to Dashboard
```

### API Reference

**useAuthStore()**

```typescript
{
  // State
  user: AuthUser | null        // Current user object
  isAuthenticated: boolean     // Auth status
  isLoading: boolean          // Loading state
  error: string | null        // Error message

  // Methods
  signIn(email, password)     // Sign in with credentials
  signUp(email, password, name) // Create new account
  signOut()                   // Logout user
  clearError()                // Clear error message
}
```

**AuthUser Interface**

```typescript
{
  email: string              // User email (@myhq.in)
  name: string              // User full name
  organization: string      // Organization (myHQ)
}
```

### Validation Rules

**Email**
- Must end with @myhq.in
- Case-insensitive
- Required

**Password**
- Minimum 6 characters
- Must match confirm password (on signup)
- Required

**Name**
- Cannot be empty
- Trimmed of whitespace
- Required (signup only)

### Storage

**localStorage Key:** `myhq-auth`

**User Database:** `myhq_users`
```json
{
  "demo@myhq.in": {
    "password": "demo123",
    "name": "Demo User"
  }
}
```

### Customization

**Change demo credentials** (in `src/hooks/useAuthInit.ts`):
```typescript
users['your@myhq.in'] = {
  password: 'yourpassword',
  name: 'Your Name',
}
```

**Require different email domain** (in `src/authStore.ts`):
```typescript
// Change from @myhq.in to your domain
const validateMyhqEmail = (email: string): boolean => {
  return email.toLowerCase().endsWith('@yourdomain.com')
}
```

**Production Implementation**

For production, replace localStorage with:
- Backend API authentication (Express, Django, etc.)
- JWT tokens for session management
- Password hashing (bcrypt)
- Email verification
- Multi-factor authentication

Replace `signIn()` and `signUp()` methods in `authStore.ts` with API calls.

### Security Notes

**Current Implementation**
- For demonstration only
- Passwords stored in plain text (localStorage)
- No encryption
- No backend validation

**For Production**
- Use secure backend authentication
- Hash passwords with bcrypt
- Implement JWT tokens
- Use HTTPS only
- Add CSRF protection
- Rate limit login attempts
- Enable 2FA if needed
- Audit login attempts

### Troubleshooting

**Can't sign in**
- Verify email ends with @myhq.in
- Check localStorage isn't cleared
- Check browser console for errors

**Sign-up fails**
- Ensure password is at least 6 characters
- Confirm email ends with @myhq.in
- Check that passwords match

**Lost session**
- Sessions persist until you sign out
- Clearing localStorage will erase session
- Hard refresh won't affect session

### Testing

Demo account available:
- Email: demo@myhq.in
- Password: demo123

Create test accounts in Sign-Up page with @myhq.in emails.
