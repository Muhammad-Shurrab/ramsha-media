import { type FirebaseApp, initializeApp } from 'firebase/app';
import { firebaseConfig, recaptchaKey } from './config';

export const app: FirebaseApp = initializeApp(firebaseConfig);

/** Resolves once App Check is on (when a key is set), so the first request already carries a token. */
export const appReady: Promise<void> = recaptchaKey
  ? import('firebase/app-check').then(({ initializeAppCheck, ReCaptchaV3Provider }) => {
      initializeAppCheck(app, { provider: new ReCaptchaV3Provider(recaptchaKey), isTokenAutoRefreshEnabled: true });
    })
  : Promise.resolve();
