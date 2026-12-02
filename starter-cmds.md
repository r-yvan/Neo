# Neo — starter commands

Copy-paste commands to run the **backend** (`api/`, NestJS + PostgreSQL) and the
**mobile app** (`android-ios/`, Flutter) on an Android emulator, in Chrome, and
on a real phone.

> Run every command from the repository root (the folder that holds `api/` and
> `android-ios/`) unless a step says otherwise.

---

## 0. One-time prerequisites

| Tool | Check | Notes |
| --- | --- | --- |
| Node.js 20+ | `node -v` | Backend runtime |
| PostgreSQL 14+ | `pg_isready` | Must be running locally |
| Flutter (stable) | `flutter --version` | Mobile app |
| Android SDK + emulator | `flutter doctor` | For emulator / real Android device |
| Google Chrome | `google-chrome --version` | For the web build |

```bash
flutter doctor            # fix anything marked ✗ before continuing
```

---

## 1. Backend (API)

### 1.1 First-time setup

```bash
cd api
npm install

# Environment: copy the template, then edit DATABASE_URL and the JWT secrets
cp .env.example .env

# Create the database (name must match DATABASE_URL), apply migrations, seed demo data
createdb neo-db                 # skip if it already exists
npx prisma generate
npx prisma migrate deploy       # applies every migration in prisma/migrations
npm run prisma:seed             # demo users, listings and map data
cd ..
```

> `npm run db:setup` (`prisma migrate dev`) also works, but it needs to create a
> temporary *shadow* database. If Postgres reports *"template database template1
> has a collation version mismatch"*, use `migrate deploy` as above. Only run
> `migrate dev` when you are **authoring** a new migration.

Local Postgres over the Unix socket with no password (Linux) looks like:

```bash
DATABASE_URL="postgresql://<your-linux-user>@localhost/neo-db?host=/var/run/postgresql&schema=public"
```

### 1.2 Start the API

```bash
cd api
npm run start:dev               # watch mode — restarts on every change
```

Production-style run instead:

```bash
cd api
npm run build && npm run start:prod
```

The API listens on **all interfaces, port 3000**:

| What | URL |
| --- | --- |
| REST base | http://localhost:3000/api/v1 |
| Swagger docs | http://localhost:3000/docs |
| Health check | http://localhost:3000/api/v1/system/health |
| Uploaded images | http://localhost:3000/uploads/… |

```bash
curl http://localhost:3000/api/v1/system/health      # → {"status":"ok",…}
```

### 1.3 Seeded demo accounts

Password for all: **`Password123!`** (in the app, type the phone as `07…`)

| Role | Phone |
| --- | --- |
| Admin (+ owner, renter) | `0780000001` |
| Owner | `0780000002` |
| Renter | `0780000003` |

Extra map demo accounts (same password):

| Who | Phone | On the map as |
| --- | --- | --- |
| Eric Events Ltd | `0780000004` | Lender (Kimihurura) |
| Kicukiro Power Rentals | `0780000005` | Lender (Niboye) |
| Grace Uwase | `0780000006` | Borrower (Nyamirambo) |
| Patrick Mugisha | `0780000007` | Borrower (Kibagabaga) |

Bob (`0780000003`) is also a visible borrower near Remera.

OTP codes are printed in the API terminal in development.

### 1.4 Useful backend commands

```bash
cd api
npm test                        # unit tests
npm run test:e2e                # end-to-end tests
npx prisma studio               # browse the database in the browser
npm run prisma:seed             # re-seed demo data
npx prisma migrate reset        # ⚠ wipes the DB, re-applies migrations and seeds
```

---

## 2. Mobile app — shared setup

```bash
cd android-ios
flutter pub get
flutter devices                 # lists Chrome, emulators and connected phones
```

The app picks the API address automatically when no override is given:

| Target | Default API URL |
| --- | --- |
| Chrome (web) | `http://localhost:3000/api/v1` |
| Android emulator | `http://10.0.2.2:3000/api/v1` (the emulator's alias for your computer) |
| iOS simulator | `http://localhost:3000/api/v1` |
| **Real phone** | **must be passed with `--dart-define`** (see section 5) |

Any target can be pointed somewhere else with
`--dart-define=API_BASE_URL=http://HOST:3000/api/v1`.

> Keep the backend (step 1.2) running in its own terminal while you use the app.

---

## 3. Android emulator

```bash
# List and start an emulator (example AVD name: Pixel_10_Pro)
flutter emulators
flutter emulators --launch Pixel_10_Pro
# …or directly: "$ANDROID_HOME/emulator/emulator" -avd Pixel_10_Pro
#   (on this machine ANDROID_HOME is ~/.android/sdk)

# Run the app on it (the API is reached through 10.0.2.2 automatically)
cd android-ios
flutter run -d emulator-5554     # use the id shown by `flutter devices`
```

While `flutter run` is attached: `r` = hot reload · `R` = hot restart · `q` = quit.

---

## 4. Chrome (web)

```bash
cd android-ios
flutter run -d chrome
```

Fixed port, handy for bookmarking:

```bash
flutter run -d chrome --web-port 5000
```

Release build served locally:

```bash
cd android-ios
flutter build web --release
cd build/web && python3 -m http.server 8088      # open http://localhost:8088
```

> Camera capture on the web depends on the browser. Gallery uploads work everywhere.

---

## 5. Real device (Android phone)

A phone cannot reach `localhost`, so it needs your computer's **LAN IP**, and both
devices must be on the **same Wi-Fi**.

### 5.1 Find your computer's LAN IP

```bash
hostname -I | awk '{print $1}'          # Linux   (e.g. 192.168.1.97)
ipconfig getifaddr en0                  # macOS
ipconfig                                # Windows → "IPv4 Address"
```

### 5.2 Allow port 3000 through the firewall (if enabled)

```bash
sudo ufw allow 3000/tcp                 # Ubuntu/Debian with ufw
```

Check from the phone's browser: `http://<LAN_IP>:3000/api/v1/system/health`.

### 5.3 Connect the phone

1. On the phone: **Settings → About phone → tap "Build number" 7×** to unlock
   Developer options.
2. **Developer options → USB debugging: ON**, plug in the USB cable and accept the
   "Allow USB debugging" prompt.

```bash
adb devices                             # phone should be listed as "device"
```

Wireless instead of USB (Android 11+): **Developer options → Wireless debugging → Pair
device with pairing code**, then:

```bash
adb pair <PHONE_IP>:<PAIR_PORT>          # enter the 6-digit code
adb connect <PHONE_IP>:<PORT>
```

### 5.4 Run on the phone

```bash
cd android-ios
flutter run -d <DEVICE_ID> \
  --dart-define=API_BASE_URL=http://<LAN_IP>:3000/api/v1
```

Example on this machine:

```bash
flutter run -d <DEVICE_ID> --dart-define=API_BASE_URL=http://192.168.1.97:3000/api/v1
```

### 5.5 Install a standalone APK (no cable needed afterwards)

```bash
cd android-ios
flutter build apk --release \
  --dart-define=API_BASE_URL=http://<LAN_IP>:3000/api/v1
adb install -r build/app/outputs/flutter-apk/app-release.apk
# or copy build/app/outputs/flutter-apk/app-release.apk to the phone and open it
```

### iPhone (macOS + Xcode only)

```bash
cd android-ios/ios && pod install && cd ..
open ios/Runner.xcworkspace              # set your Team under Signing & Capabilities once
flutter run -d <IPHONE_ID> --dart-define=API_BASE_URL=http://<LAN_IP>:3000/api/v1
```

---

## 6. Nearby map (lenders & borrowers)

Open it from **Explore → map button** (next to filters), **Near you → Map**, or
**Profile → Nearby map**.

- **Lenders**: owners with live listings, one pin per area their gear is in.
- **Borrowers**: renters who chose **Show me on the map**. Others only see an
  approximate area (about 1 km). The pin disappears after 30 days unless refreshed.
- The app asks for location permission. If it's refused, the map centres on Kigali.

### Location on each target

| Target | How location works |
| --- | --- |
| Real phone | GPS. Accept the permission prompt. |
| Chrome | The browser asks for permission (served on `localhost`, so it is allowed). |
| Android emulator | The default fake position is Mountain View (USA). Set a Kigali position as below. |

Android emulator: put the device in Kigali (Remera) using Android's test location
provider:

```bash
adb shell appops set com.android.shell android:mock_location allow
for p in gps fused network; do
  adb shell cmd location providers add-test-provider $p
  adb shell cmd location providers set-test-provider-enabled $p true
  adb shell cmd location providers set-test-provider-location $p --location -1.9480,30.0860 --accuracy 10
done
```

Then tap **My location** (target icon) on the map. On emulators with a working
GPS you can instead use `adb emu geo fix 30.0860 -1.9480` (longitude first), or
the emulator window's **⋯ → Location** panel.

### Map tiles

The app uses the public OpenStreetMap tiles, recoloured to the app's greys. That's
fine for development. OSM only allows light use, so for a release build use a
tile provider you have an account with:

```bash
flutter build apk --release \
  --dart-define=API_BASE_URL=https://api.your-domain.rw/api/v1 \
  --dart-define=MAP_TILES_LIGHT='https://api.maptiler.com/maps/dataviz/{z}/{x}/{y}.png?key=YOUR_KEY' \
  --dart-define=MAP_TILES_DARK='https://api.maptiler.com/maps/dataviz-dark/{z}/{x}/{y}.png?key=YOUR_KEY' \
  --dart-define=MAP_ATTRIBUTION='© MapTiler © OpenStreetMap contributors'
```

---

## 7. Quality checks

```bash
cd android-ios
flutter analyze                          # static analysis
flutter test                             # widget + model tests
flutter build apk --debug                # make sure Android compiles

cd ../api
npm run build && npm test
```

---

## 8. Troubleshooting

| Symptom | Fix |
| --- | --- |
| App shows "network error" on the emulator | Make sure the API is running; the emulator must use `10.0.2.2`, not `localhost`. |
| Real phone can't connect | Same Wi-Fi? Correct `--dart-define` IP? Port 3000 open in the firewall? Test the health URL in the phone's browser. |
| `Can't reach database server` | Start PostgreSQL and check `DATABASE_URL` in `api/.env`. |
| `P1000: Authentication failed … credentials for USER` | `api/.env` still has the `.env.example` placeholder. Put your real `DATABASE_URL` in it (see 1.1). |
| `template database "template1" has a collation version mismatch` | Use `npx prisma migrate deploy` instead of `migrate dev` (see 1.1). |
| Map is centred on the USA in the emulator | Set the emulator's location (section 6). |
| Map shows no people | Run `npm run prisma:seed`, try a wider radius, or tap **Search this area** after panning. |
| Login says "Invalid credentials" for demo users | Re-seed: `cd api && npm run prisma:seed`. |
| Photos don't upload | The API stores files in `api/uploads/` (max 5 MB, JPEG/PNG/WEBP/HEIC). |
| Strange build errors after pulling | `cd android-ios && flutter clean && flutter pub get` |
| Port 3000 already in use | `lsof -i :3000` then stop that process, or change `PORT` in `api/.env` (and the app URL). |
