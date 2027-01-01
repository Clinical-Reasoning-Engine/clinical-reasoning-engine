// Google sign-in through Firebase Auth. The only place outside firebase.ts
// that talks to the Firebase Auth SDK, so the UI never depends on it directly.

import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";

import { inLayer } from "@/shared/layer-error";

import { firebaseAuth, firebaseReady } from "./firebase";

export { firebaseReady };

/** The signed-in Google user, reduced to what the app keeps. */
export type GoogleUser = { uid: string; displayName: string | null };

/** Calls back with the current user (or null) now and on every change. Returns an unsubscribe function. */
export function watchGoogleUser(callback: (user: GoogleUser | null) => void): () => void {
  const auth = firebaseAuth();
  if (!auth) return () => {};
  return onAuthStateChanged(auth, (u) => callback(u ? { uid: u.uid, displayName: u.displayName } : null));
}

/** Proof of who is signed in, for the server to check (id-token.ts). Null when signed out. Firebase renews it about every hour. */
export async function currentIdToken(): Promise<string | null> {
  return (await firebaseAuth()?.currentUser?.getIdToken()) ?? null;
}

export function signInWithGooglePopup(): Promise<void> {
  return inLayer("data", "auth-gateway.signIn", async () => {
    const auth = firebaseAuth();
    if (!auth) throw new Error("Firebase is not set up for this deployment.");
    await signInWithPopup(auth, new GoogleAuthProvider());
  });
}

export function signOutOfGoogle(): Promise<void> {
  return inLayer("data", "auth-gateway.signOut", async () => {
    const auth = firebaseAuth();
    if (auth) await signOut(auth);
  });
}
