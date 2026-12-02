# Firebase setup — Gangudupalli admin dashboard

This project uses the existing Firebase project `gangudupalli-in-website`.

## 1. Create the Firestore database

1. Open [Firebase Console](https://console.firebase.google.com/).
2. Select `gangudupalli-in-website`.
3. Open **Build → Firestore Database** and create a **Native mode** database.
4. Choose a region close to your users (for example, asia-south1 if available). The database location cannot be changed later.

## 2. Enable administrator sign-in

1. Open **Build → Authentication → Sign-in method**.
2. Enable **Email/Password**.
3. Do not enable public Google sign-in or anonymous accounts for administration.
4. The only Firestore administrator allowed by the rules is `kamasanirevanth@gmail.com`, and the account must have a verified email address.

## 3. Register the Firebase web app

1. In Project settings → General → Your apps, add a Web app if one does not already exist.
2. Copy its Firebase web configuration.
3. Add the following GitHub repository **Actions variables** (Settings → Secrets and variables → Actions → Variables):
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_APP_ID`

The API key and Firebase web app configuration are public client identifiers, not administrator credentials. Restrict the API key in Google Cloud Console to the production website HTTP referrers and only the Firebase APIs required by the app. Never put a service-account JSON key in Vite variables.

For local development, copy `.env.example` to `.env.local` and enter the same four values.

## 4. Deploy Firestore security rules

From the repository's `Gangudupalli` directory, with Firebase CLI installed and authenticated to the project owner account, run:

```bash
firebase use gangudupalli-in-website
firebase deploy --only firestore:rules
```

The rules in `firestore.rules` allow public reads of the published Sarpanch records and navigation, restrict content writes and audit logs to the verified allowlisted admin, and constrain the visitor aggregate to increments of exactly one with a server timestamp.

Do not launch the admin dashboard before deploying these rules. Never use open test-mode rules in production.

## 5. Create the first administrator

1. Wait for the next successful GitHub Actions deployment after adding the four repository variables.
2. Open `https://gangudupalli.in/admin` (or your configured Hosting domain followed by `/admin`).
3. Choose **Create the admin account**, use `kamasanirevanth@gmail.com`, and set a strong unique password.
4. Verify the email using the Firebase message, then sign in.
5. In the dashboard, publish the six starter Sarpanch records. Check the names and years against Panchayat records before adding further details.

## Visitor counter behaviour

The counter stores only an aggregate total and the latest server timestamp. It counts at most once per browser's local calendar day using local storage; it does not store IP addresses, names, email addresses, or location. This is a lightweight approximate counter, not bot-proof analytics. Public writes are constrained by Firestore rules but a determined client can still automate increments. If tamper-resistant analytics become a requirement, move counting behind a rate-limited Cloud Function or use a dedicated analytics product (which may require a billing plan).
