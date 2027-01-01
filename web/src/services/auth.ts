// Service layer: sign-in for the UI. Hides Firebase behind plain functions.

export { currentIdToken as getSignInToken, firebaseReady as googleSignInAvailable, signInWithGooglePopup, signOutOfGoogle, watchGoogleUser, type GoogleUser } from "@/data-access/auth-gateway";
export { firstName, safeNextPath, signInErrorMessage } from "@/domain/auth-rules";
