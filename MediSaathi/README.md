# MediSaathi

A medicine companion for elderly people in India, with a safety net for the family member who looks after them. Built in 24 hours for the Microland hackathon.

- **Patient (Android app):** today's doses with large buttons, reminders that ring with the app closed and offline, a **Taken** button on the notification itself, fingerprint sign-in and app lock, English and Hindi, and a medical history.
- **AI assistant:** say or type *"I take Telma 40 for BP, Glycomet 500 and Ecosprin 75"* and it proposes a schedule built around your meal times, flagging known drug interactions. Nothing is saved until you approve it (with your fingerprint when the app lock is on).
- **Caregiver (Android app or web):** live view of each linked patient. A dose still not taken 30 minutes after its time raises a red alert and a **push notification** on the caregiver's phone, as does low stock.

> MediSaathi helps you remember your medicines. It does not give medical advice. Always confirm any medicine decision with your doctor or pharmacist.

## How it fits together

```
Android app (React + Capacitor)  ──Firestore (offline cache)──►  Firebase Auth + Firestore
        │  local reminders, fingerprint, FCM                           ▲
        └──HTTPS──►  API (Express, laptop) ──firebase-admin────────────┘
                       ├─ /api/agent/*   Gemini, propose → approve (the only server write path)
                       ├─ /api/drugs/*   seed brand list + DDInter interaction pairs
                       ├─ /api/caregiver/* invite codes, linking
                       └─ 60 s job: missed doses → alert + FCM push; refill alerts → push
```

| Folder | What's in it |
|---|---|
| `shared/` | Pure logic used by both sides: schedule from meal times, dose IDs, zod schemas (`@ms/shared`) |
| `server/` | Express 5 API, AI agent with safety guards, missed-dose/refill jobs, FCM |
| `client/` | React 18 + Vite + Tailwind v4 web app, wrapped as an Android app with Capacitor 8 |
| `firestore.rules` | Security rules (each user reads and writes only their own data; caregivers read their patients') |

Design notes and the full plan are in `../PLAN.md`.

## Run it

Needs Node 20+, a Firebase project (Email/Password auth + Firestore) and a Gemini API key.

```bash
npm install                                   # all workspaces
cp server/.env.example server/.env            # fill in GEMINI_API_KEY, FIREBASE_PROJECT_ID, JOBS_SECRET
                                              # and put the service-account JSON at server/service-account.json
cp client/.env.example client/.env.local      # Firebase web config + VITE_API_BASE_URL=http://localhost:8080
npm run dev -w server                         # API on :8080 (also runs the 60 s missed-dose job)
npm run dev -w client                         # web app on :5173
npm test                                      # shared + server unit tests
```

Firestore setup (once): `npm run rules:deploy -w server`, then create the two composite indexes in `firestore.indexes.json` (the console link appears in the server log the first time a job needs one).

### Android app

```bash
source ~/.local/android-dev/env.sh            # JDK 21 + Android SDK
# Phone on USB:  adb reverse tcp:8080 tcp:8080  and  VITE_API_BASE_URL=http://localhost:8080
# No cable:      cloudflared tunnel --url http://localhost:8080  and put the https URL in client/.env.android.local
npm run android:sync -w client                # vite build --mode android + cap sync
cd client/android && ./gradlew assembleDebug  # app/build/outputs/apk/debug/app-debug.apk
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

Needs `client/android/app/google-services.json` from a Firebase Android app with package `com.medisaathi.app` (gitignored).

**Xiaomi / Redmi / POCO phones:** turn on **Autostart** for MediSaathi and set battery saver to **No restrictions**. Otherwise MIUI stops the app when it's swiped away, and reminders and pushes don't show.

## Demo

```bash
npm run seed:demo -w server -- --reset        # Ramesh (72) + Priya (caregiver), linked
npm run seed:demo -w server -- --trigger-missed   # during the demo: a missed dose → push to Priya within ~1 min
```

| Account | Role | What it shows |
|---|---|---|
| `ramesh@medisaathi.test` | Patient | Telma 40, Glycomet 500 (low stock), Ecosprin 75; a week of history; one missed dose today; a reminder 2 min after seeding; health record |
| `priya@medisaathi.test` | Caregiver | Ramesh's live card with the missed-dose and refill alerts |

Passwords are generated on the first run and saved in `server/scripts/demo-accounts.local.json` (gitignored). Open the app as Ramesh once while online after seeding so the reminder is scheduled on the phone.

## Safety and privacy

- The AI agent has no write tools. It only proposes; the approve endpoint re-validates and writes. Guards outside the LLM block duplicates, unknown drugs and dosing advice, and every interaction warning ends with "confirm with your doctor or pharmacist". Emergency words ("chest pain", "सीने में दर्द") skip the LLM and show a call-108 card.
- Secrets stay on the server; logs carry no medicine names, patient names or tokens.
- Prototype trade-off: fingerprint sign-in keeps the password in the Android Keystore. A production build would store a revocable token instead.

## Data and credits

- Drug interactions: a seed subset of **DDInter 2.0** (CC BY-NC-SA 4.0), marked `SEED` in `server/data/`. Not a complete or clinical database.
- Indian brand names: a hand-made seed list of about 40 common brands.
