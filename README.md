# ResQFlow Mobile

Mobile-first conversion of the original ResQFlow Flask website into an Expo React Native app.

## What is included

- Landing screen with dispatcher, driver, and monitor role access
- Role-aware login flow
- Dispatcher console to create a new emergency mission
- Driver dashboard with mission progression and action buttons
- Monitor dashboard with station status, traffic load, and timeline
- Mock mode for demo use
- Backend adapter matching the original Flask API shape

## Run

```bash
npm install
npm start
```

Then scan the QR code with Expo Go or run on an Android emulator.

## Backend integration

By default, the app runs in mock mode so it works without the Flask server.

To hook it to the original backend, update `src/services/api.js`:

- Set `useMockData` to `false`
- Replace `baseUrl` with your reachable Flask server URL

Expected endpoints:

- `POST /dispatch_action`
- `POST /driver_start_mission`
- `POST /driver_leave_scene`
- `GET /get_status`
- `GET /api/traffic_heatmap`

## Notes

- The current mobile app recreates the core ResQFlow experience with native UI instead of reusing the web templates.
- Map rendering was intentionally kept dependency-light for this pass so the app remains easy to run and extend.
- A future pass can add React Native Maps and live GPS routing once the backend is exposed to mobile clients.
