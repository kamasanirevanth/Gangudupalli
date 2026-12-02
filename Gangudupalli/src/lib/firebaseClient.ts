const FIREBASE_CDN = 'https://www.gstatic.com/firebasejs/11.10.0';

type FirebaseModules = {
  app: any;
  auth: any;
  db: any;
  authSdk: Record<string, any>;
  dbSdk: Record<string, any>;
};

let modulesPromise: Promise<FirebaseModules> | null = null;

const env = (import.meta as any).env as Record<string, string | undefined>;
export const ADMIN_EMAIL = 'kamasanirevanth@gmail.com';

export const isFirebaseConfigured = () =>
  Boolean(env.VITE_FIREBASE_API_KEY && env.VITE_FIREBASE_AUTH_DOMAIN &&
    env.VITE_FIREBASE_PROJECT_ID && env.VITE_FIREBASE_APP_ID);

export function loadFirebase(): Promise<FirebaseModules> {
  if (!isFirebaseConfigured()) {
    return Promise.reject(new Error('Firebase is not configured. Add the VITE_FIREBASE_* environment variables.'));
  }
  if (!modulesPromise) {
    modulesPromise = Promise.all([
      import(/* @vite-ignore */ `${FIREBASE_CDN}/firebase-app.js`),
      import(/* @vite-ignore */ `${FIREBASE_CDN}/firebase-auth.js`),
      import(/* @vite-ignore */ `${FIREBASE_CDN}/firebase-firestore.js`)
    ]).then(([appSdk, authSdk, dbSdk]) => {
      const config = {
        apiKey: env.VITE_FIREBASE_API_KEY,
        authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
        projectId: env.VITE_FIREBASE_PROJECT_ID,
        appId: env.VITE_FIREBASE_APP_ID
      };
      const app = appSdk.getApps().length ? appSdk.getApp() : appSdk.initializeApp(config);
      return { app, auth: authSdk.getAuth(app), db: dbSdk.getFirestore(app), authSdk, dbSdk };
    }).catch((error) => {
      modulesPromise = null;
      throw error;
    });
  }
  return modulesPromise;
}
