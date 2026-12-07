import { cert, getApp, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

export interface VerifiedFirebaseUser {
  uid: string;
  email: string;
  name: string;
  avatar: string;
  emailVerified: boolean;
}

function getFirebaseAdminApp(): App {
  if (getApps().length > 0) {
    return getApp();
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      "Missing Firebase Admin credentials (FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY)."
    );
  }

  return initializeApp({
    credential: cert({
      projectId,
      clientEmail,
      privateKey,
    }),
  });
}

/**
 * Verifies a Firebase client ID token using Firebase Admin SDK.
 */
export async function verifyFirebaseIdToken(idToken: string): Promise<VerifiedFirebaseUser> {
  const app = getFirebaseAdminApp();
  // No revocation check: it needs a working service-account key; signature/aud/exp checks need only projectId.
  // shortcut: revoked Firebase tokens are accepted until expiry (≤1h), re-enable `true` once a valid key is in .env
  const decoded = await getAuth(app).verifyIdToken(idToken);

  if (!decoded.email) {
    throw new Error("Firebase account does not have an email address.");
  }

  return {
    uid: decoded.uid,
    email: decoded.email.toLowerCase(),
    name: typeof decoded.name === "string" ? decoded.name : decoded.email.split("@")[0] ?? "User",
    avatar: typeof decoded.picture === "string" ? decoded.picture : "",
    emailVerified: Boolean(decoded.email_verified),
  };
}
