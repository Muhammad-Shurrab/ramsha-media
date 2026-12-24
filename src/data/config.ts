const env = import.meta.env;

export const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  appId: env.VITE_FIREBASE_APP_ID as string | undefined,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
};

/** Without Firebase keys the site runs on this browser's storage and says so on screen. */
export const isDemo = !(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId);
export const useStorage = env.VITE_USE_STORAGE === 'true' && Boolean(firebaseConfig.storageBucket);
/** Local Firebase emulators, for trying the Firebase mode without a real project. Never part of a build. */
export const useEmulators = env.DEV && env.VITE_EMULATORS === 'true';
export const recaptchaKey = (env.VITE_RECAPTCHA_KEY as string | undefined) || '';
