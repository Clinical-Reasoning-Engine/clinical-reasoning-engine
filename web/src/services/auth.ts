// Service layer: sign-in for the UI. Hides Firebase behind plain functions.

export { firebaseReady as googleSignInAvailable, signInWithGooglePopup, signOutOfGoogle, watchGoogleUser, type GoogleUser } from "@/data/auth-gateway";
export { firstName, safeNextPath, signInErrorMessage } from "@/domain/auth-rules";
