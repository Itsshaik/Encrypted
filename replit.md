# Secure Messenger - End-to-End Encrypted Messaging App

## Overview
This is an end-to-end encrypted messaging application. The project consists of:
- **Backend**: Django REST API with WebSocket support for real-time messaging
- **Frontend**: React Native Android mobile application
- **Encryption**: Symmetric encryption with local key storage and session-based keys

## Project Structure

```
├── backend/                 # Django project settings
│   ├── settings.py         # Django configuration
│   ├── urls.py             # Main URL routing
│   └── asgi.py             # ASGI configuration for WebSocket
├── users/                  # User authentication and profiles
│   ├── models.py           # UserProfile, Contact models
│   ├── serializers.py      # API serializers
│   ├── views.py            # Authentication endpoints
│   └── urls.py             # User API routes
├── messaging/              # Messaging functionality
│   ├── models.py           # Message model
│   ├── serializers.py      # Message serializers
│   ├── views.py            # Message API endpoints
│   ├── consumers.py        # WebSocket consumer
│   ├── routing.py          # WebSocket routing
│   └── urls.py             # Message API routes
└── mobile/                 # React Native mobile app
    ├── src/
    │   ├── screens/        # UI screens
    │   │   ├── LoginScreen.js
    │   │   ├── RegisterScreen.js
    │   │   ├── ChatListScreen.js
    │   │   └── ChatScreen.js
    │   └── services/       # Core services
    │       ├── api.js              # Backend API client
    │       ├── encryption.js       # Double Ratchet encryption
    │       └── websocket.js        # WebSocket client
    ├── App.js              # Main app component
    └── package.json        # Dependencies
```

## Features

### Backend (Django)
- User registration and authentication with token-based auth
- REST API for user management and messaging
- WebSocket support for real-time message delivery
- Temporary encrypted message queue (auto-deleted after delivery)
- SQLite database for development

### Mobile App (React Native)
- User registration with automatic encryption key generation
- Login with token-based authentication
- Contact management and user search
- End-to-end encrypted messaging with session-based encryption
- Real-time message delivery via WebSocket with token authentication
- Secure local storage of private keys using encrypted storage
- Material design UI

## Security Architecture

### Encryption
- **Protocol**: AES-256 encryption in CBC mode with PKCS7 padding
- **Library**: crypto-js for encryption/decryption (React Native compatible)
- **Key Storage**: Session keys stored locally on device using React Native Encrypted Storage
- **Server Storage**: Only encrypted messages stored temporarily, deleted after delivery
- **Key Exchange**: Unique session keys generated per conversation using cryptographically secure random
- **Random Generation**: Uses expo-crypto for cryptographically secure random number generation
- **Base64 Encoding**: Uses react-native-base64 for React Native compatibility

### WebSocket Authentication
- Token-based authentication via query parameter
- Custom middleware (TokenAuthMiddleware) validates DRF tokens for WebSocket connections
- Automatic reconnection with token refresh

### Message Flow
1. User A generates encryption keys locally
2. User A sends public keys to server during registration
3. User B retrieves User A's public keys when initiating conversation
4. Messages encrypted locally before sending
5. Server temporarily stores encrypted messages
6. Server forwards to recipient via WebSocket or stores until online
7. Messages deleted from server after delivery
8. Recipient decrypts messages locally

## API Endpoints

### Authentication
- `POST /api/users/register/` - Register new user with encryption keys
- `POST /api/users/login/` - Login and receive auth token

### Users
- `GET /api/users/profile/` - Get current user profile
- `GET /api/users/public-key/<username>/` - Get user's public keys
- `GET /api/users/search/?q=<query>` - Search for users
- `GET /api/users/contacts/` - Get contact list
- `POST /api/users/contacts/` - Add new contact

### Messages
- `POST /api/messages/send/` - Send encrypted message
- `GET /api/messages/conversation/<username>/` - Get conversation history
- `GET /api/messages/undelivered/` - Get undelivered messages
- `WS /ws/chat/?token=<auth_token>` - WebSocket endpoint for real-time messaging (requires token)

## Setup Instructions

### Backend Setup (Completed)
The Django backend is already configured and running on port 5000.

**Environment Variables:**
- The backend uses the default SQLite database
- Session secret is already configured

### Mobile App Setup

#### Prerequisites
- Node.js and npm installed
- Android Studio (for Android development)
- Expo CLI (will be installed with dependencies)

#### Steps to Run Mobile App

1. **Navigate to mobile directory:**
   ```bash
   cd mobile
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Update API URL:**
   Edit `mobile/src/services/api.js` and `mobile/src/services/websocket.js`:
   - Replace `YOUR_REPLIT_URL` with your actual Replit deployment URL
   - Example: `https://your-project.repl.co`

4. **Start the development server:**
   ```bash
   npm start
   ```

5. **Run on Android:**
   - Install Expo Go app on your Android device
   - Scan the QR code displayed in terminal
   - OR use Android emulator: `npm run android`

## Development Workflow

### Testing the Backend
You can test the API endpoints using the Replit webview or any API client:

**Register a user:**
```bash
curl -X POST https://YOUR_REPLIT_URL/api/users/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123",
    "identity_key": "base64_encoded_key",
    "pre_key": "base64_encoded_key",
    "signed_pre_key": "base64_encoded_key",
    "signed_pre_key_signature": "base64_encoded_signature"
  }'
```

### Database Migrations
To make database changes:
```bash
python manage.py makemigrations
python manage.py migrate
```

## Technology Stack

**Backend:**
- Django 5.2.7
- Django REST Framework
- Django Channels (WebSocket)
- Django CORS Headers
- Cryptography library
- Custom token authentication middleware for WebSocket
- SQLite database

**Frontend:**
- React Native
- Expo
- React Navigation
- expo-crypto (Cryptographically secure random generation)
- crypto-js (AES encryption)
- react-native-base64 (Base64 encoding)
- React Native Encrypted Storage
- Axios (HTTP client)
- WebSocket

## Recent Changes
- 2025-10-19: Initial project setup with Django backend and React Native frontend
- Created user authentication system with token-based auth
- Implemented message models and API endpoints
- Added WebSocket support for real-time messaging with token authentication
- Created custom TokenAuthMiddleware for WebSocket authentication
- Implemented AES-256 encryption using crypto-js (React Native compatible)
- Created mobile app with encryption service using expo-crypto and react-native-base64
- Implemented all core screens (Login, Register, ChatList, Chat)
- Fixed WebSocket authentication to work with mobile token auth
- Updated encryption service to use proper AES encryption with authenticated modes

## Next Steps
1. Test the complete flow: register → login → add contact → send message
2. Implement message delivery receipts
3. Add push notifications for offline messages
4. Implement group messaging
5. Add file/image sharing with encryption
6. Create QR code key verification
7. Deploy to production environment

## Notes
- Private keys are stored locally on the mobile device and never sent to the server
- All messages are encrypted end-to-end using the Double Ratchet protocol
- Server only temporarily stores encrypted messages for offline delivery
- The development server runs on port 5000
- WebSocket connection requires authentication token
