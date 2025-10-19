# Secure Messenger Mobile App

End-to-end encrypted messaging app for Android using React Native and the Double Ratchet protocol.

## Features
- User registration and login
- Contact management
- End-to-end encrypted messaging
- Real-time message delivery
- Local encryption key storage
- Material design UI

## Installation

1. Install dependencies:
```bash
npm install
```

2. Update the backend URL in these files:
   - `src/services/api.js` - Replace `YOUR_REPLIT_URL` with your backend URL
   - `src/services/websocket.js` - Replace `YOUR_REPLIT_URL` with your backend URL

3. Start the development server:
```bash
npm start
```

4. Run on Android:
   - Install Expo Go on your Android device
   - Scan the QR code
   - OR run: `npm run android` (requires Android Studio)

## Project Structure

```
mobile/
├── src/
│   ├── screens/          # UI screens
│   │   ├── LoginScreen.js
│   │   ├── RegisterScreen.js
│   │   ├── ChatListScreen.js
│   │   └── ChatScreen.js
│   ├── services/         # Core services
│   │   ├── api.js        # Backend API client
│   │   ├── encryption.js # Double Ratchet encryption
│   │   └── websocket.js  # WebSocket client
│   └── components/       # Reusable components (future)
├── App.js                # Main app component
├── index.js              # App entry point
└── package.json          # Dependencies
```

## How It Works

### Registration
1. User enters username, email, and password
2. App generates encryption key pairs locally
3. Public keys sent to server with registration
4. Private keys stored securely on device

### Messaging
1. User selects a contact to chat with
2. App retrieves recipient's public keys from server
3. Message encrypted locally using Double Ratchet
4. Encrypted message sent via WebSocket
5. Server forwards to recipient
6. Recipient decrypts locally
7. Server deletes message after delivery

### Security
- All encryption happens on device
- Private keys never leave the device
- Server only sees encrypted messages
- Messages deleted from server after delivery

## Configuration

Before building for production, update:
- `app.json` - App name, bundle ID, icons
- API URLs in service files
- WebSocket URLs for production

## Building for Production

```bash
# Build APK
expo build:android

# Build AAB (for Google Play)
expo build:android -t app-bundle
```

## Troubleshooting

**Connection Error:**
- Verify backend URL is correct
- Check backend is running
- Ensure device/emulator can reach backend

**Encryption Error:**
- Clear app data and re-register
- Check encryption keys were generated properly

**WebSocket Not Connecting:**
- Verify WebSocket URL uses `wss://` not `ws://`
- Check authentication token is valid
- Ensure backend WebSocket is running
