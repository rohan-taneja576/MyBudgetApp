import AsyncStorage from "@react-native-async-storage/async-storage";
import { getApps, initializeApp, type FirebaseApp } from "firebase/app";
import * as FirebaseAuth from "firebase/auth";
import {
  createUserWithEmailAndPassword,
  getAuth,
  initializeAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type Auth,
  type Persistence,
} from "firebase/auth";
import {
  doc,
  getDoc,
  getFirestore,
  setDoc,
  type Firestore,
} from "firebase/firestore";

import { withoutBuiltInStarter } from "@/src/constants/initialBudget";
import type { AppData } from "@/src/types/budget";
import { errorCode } from "@/src/utils/errors";
import { sanitizeAppData } from "@/src/utils/sanitize";

export interface AuthAccount {
  uid: string;
  email: string | null;
}

export interface FirebaseConfigStatus {
  configured: boolean;
  missing: string[];
}

const REQUIRED_KEYS = [
  "EXPO_PUBLIC_FIREBASE_API_KEY",
  "EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN",
  "EXPO_PUBLIC_FIREBASE_PROJECT_ID",
  "EXPO_PUBLIC_FIREBASE_APP_ID",
] as const;

let firebaseApp: FirebaseApp | null = null;
let auth: Auth | null = null;
let firestore: Firestore | null = null;

function readConfigValue(
  name:
    | (typeof REQUIRED_KEYS)[number]
    | "EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET"
    | "EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
): string {
  switch (name) {
    case "EXPO_PUBLIC_FIREBASE_API_KEY":
      return process.env.EXPO_PUBLIC_FIREBASE_API_KEY?.trim() ?? "";

    case "EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN":
      return process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim() ?? "";

    case "EXPO_PUBLIC_FIREBASE_PROJECT_ID":
      return process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID?.trim() ?? "";

    case "EXPO_PUBLIC_FIREBASE_APP_ID":
      return process.env.EXPO_PUBLIC_FIREBASE_APP_ID?.trim() ?? "";

    case "EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET":
      return process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET?.trim() ?? "";

    case "EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID":
      return process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID?.trim() ?? "";
  }
}

export function getFirebaseConfigStatus(): FirebaseConfigStatus {
  const missing = REQUIRED_KEYS.filter((key) => !readConfigValue(key));
  return { configured: missing.length === 0, missing: [...missing] };
}

export function isFirebaseConfigured(): boolean {
  return getFirebaseConfigStatus().configured;
}

function getFirebaseApp(): FirebaseApp {
  if (firebaseApp) return firebaseApp;
  const status = getFirebaseConfigStatus();
  if (!status.configured) {
    throw new Error(
      "Add your Firebase keys to the .env file before using cloud backup.",
    );
  }
  const config = {
    apiKey: readConfigValue("EXPO_PUBLIC_FIREBASE_API_KEY"),
    authDomain: readConfigValue("EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN"),
    projectId: readConfigValue("EXPO_PUBLIC_FIREBASE_PROJECT_ID"),
    storageBucket: readConfigValue("EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET"),
    messagingSenderId: readConfigValue(
      "EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
    ),
    appId: readConfigValue("EXPO_PUBLIC_FIREBASE_APP_ID"),
  };
  firebaseApp = getApps()[0] ?? initializeApp(config);
  return firebaseApp;
}

function reactNativePersistence(): Persistence {
  const authModule = FirebaseAuth as typeof FirebaseAuth & {
    getReactNativePersistence?: (storage: typeof AsyncStorage) => Persistence;
  };
  if (!authModule.getReactNativePersistence) {
    throw new Error("Firebase auth persistence is unavailable in this build.");
  }
  return authModule.getReactNativePersistence(AsyncStorage);
}

function getFirebaseAuth(): Auth {
  if (auth) return auth;
  const app = getFirebaseApp();
  try {
    auth = initializeAuth(app, {
      persistence: reactNativePersistence(),
    });
  } catch (error) {
    if (errorCode(error) !== "auth/already-initialized") throw error;
    auth = getAuth(app);
  }
  return auth;
}

function getDb(): Firestore {
  if (firestore) return firestore;
  firestore = getFirestore(getFirebaseApp());
  return firestore;
}

function withTimeout<T>(promise: Promise<T>, ms = 20_000): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(
        new Error(
          "The request took too long. Check your connection and try again.",
        ),
      );
    }, ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

export function mapAuthError(error: unknown): string {
  switch (errorCode(error)) {
    case "auth/invalid-email":
      return "Enter a valid email address.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Email or password is incorrect.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Sign in instead.";
    case "auth/weak-password":
      return "Use a password with at least 6 characters.";
    case "auth/network-request-failed":
      return "You appear to be offline. Check your connection and try again.";
    case "auth/too-many-requests":
      return "Too many attempts. Wait a moment and try again.";
    default:
      return error instanceof Error && error.message
        ? error.message
        : "Something went wrong. Please try again.";
  }
}

export function mapCloudError(error: unknown): string {
  const code = errorCode(error);
  if (
    code === "unavailable" ||
    code === "auth/network-request-failed" ||
    code === "deadline-exceeded"
  ) {
    return "You appear to be offline. Backup and restore need an internet connection.";
  }
  if (code === "permission-denied") {
    return "Cloud access was denied. Deploy the Firestore rules so each person can only open their own backup.";
  }
  return error instanceof Error && error.message
    ? error.message
    : "Cloud backup could not be completed.";
}

export function subscribeToAuth(
  listener: (account: AuthAccount | null) => void,
): () => void {
  if (!isFirebaseConfigured()) {
    listener(null);
    return () => undefined;
  }
  try {
    return onAuthStateChanged(getFirebaseAuth(), (user) => {
      listener(user ? { uid: user.uid, email: user.email } : null);
    });
  } catch {
    listener(null);
    return () => undefined;
  }
}

export async function signUpWithEmail(
  email: string,
  password: string,
): Promise<void> {
  try {
    await createUserWithEmailAndPassword(
      getFirebaseAuth(),
      email.trim(),
      password,
    );
  } catch (error) {
    throw new Error(mapAuthError(error));
  }
}

export async function signInWithEmail(
  email: string,
  password: string,
): Promise<void> {
  try {
    await signInWithEmailAndPassword(getFirebaseAuth(), email.trim(), password);
  } catch (error) {
    throw new Error(mapAuthError(error));
  }
}

export async function signOutAccount(): Promise<void> {
  try {
    await signOut(getFirebaseAuth());
  } catch (error) {
    throw new Error(mapAuthError(error));
  }
}

export async function backupToCloud(
  data: AppData,
  userId: string,
): Promise<void> {
  try {
    await withTimeout(
      setDoc(doc(getDb(), "users", userId, "backups", "latest"), {
        app: "MyBudget",
        version: 1,
        updatedAt: data.updatedAt,
        data,
      }),
    );
  } catch (error) {
    throw new Error(mapCloudError(error));
  }
}

export async function fetchCloudBackup(userId: string): Promise<AppData> {
  try {
    const snapshot = await withTimeout(
      getDoc(doc(getDb(), "users", userId, "backups", "latest")),
    );
    if (!snapshot.exists())
      throw new Error("No cloud backup was found for this account.");
    const payload = snapshot.data() as { data?: unknown };
    const restored = sanitizeAppData(payload.data);
    if (!restored) throw new Error("This backup could not be read.");
    return withoutBuiltInStarter(restored);
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.startsWith("No cloud") ||
        error.message.startsWith("This backup"))
    ) {
      throw error;
    }
    throw new Error(mapCloudError(error));
  }
}
