import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  auth,
  db,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import { UserProfile, UserRole } from '../types';

export interface SignUpPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: 'customer' | 'provider';
  college?: string;
  area?: string;
}

interface AuthContextValue {
  firebaseUser: User | null;
  profile: UserProfile | null;
  loading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signUpWithEmail: (payload: SignUpPayload) => Promise<void>;
  signInWithEmail: (email: string, password: string, rememberMe: boolean) => Promise<void>;
  signInWithGoogle: (preferredRole?: 'customer' | 'provider') => Promise<void>;
  sendResetEmail: (email: string) => Promise<void>;
  resendVerification: () => Promise<void>;
  refreshUserState: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function mapAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  const msg = err instanceof Error ? err.message : String(err);

  if (code === 'auth/email-already-in-use') {
    return 'An account with this email already exists. Please sign in instead.';
  }
  if (code === 'auth/invalid-email') {
    return 'Please enter a valid email address.';
  }
  if (code === 'auth/weak-password') {
    return 'Password should be at least 6 characters long.';
  }
  if (
    code === 'auth/invalid-credential' ||
    code === 'auth/wrong-password' ||
    code === 'auth/user-not-found'
  ) {
    return 'Invalid email or password. Please check your credentials and try again.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many failed attempts. Please wait a moment or reset your password.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Email/Password sign-in is not yet enabled in Firebase Console (Authentication -> Sign-in method -> Email/Password). Enable it there or use Google Sign-In below.';
  }
  if (code === 'auth/popup-closed-by-user') {
    return 'Sign-in popup was closed before completing.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Network error while connecting to authentication service.';
  }
  return msg || 'Authentication failed. Please try again.';
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadOrBootstrapProfile = async (
    user: User,
    fallbackRole: 'customer' | 'provider' = 'customer'
  ): Promise<UserProfile | null> => {
    const path = `users/${user.uid}`;
    try {
      const userRef = doc(db, 'users', user.uid);
      const snap = await getDoc(userRef);

      const isBootstrapAdmin =
        user.email === ADMIN_BOOTSTRAP_EMAIL && user.emailVerified === true;

      if (snap.exists()) {
        const existingData = snap.data() as UserProfile;
        if (isBootstrapAdmin && existingData.role !== 'admin') {
          await setDoc(
            doc(db, 'admins', user.uid),
            { uid: user.uid, email: user.email, createdAt: serverTimestamp() },
            { merge: true }
          );
          await setDoc(
            userRef,
            { role: 'admin', isVerified: true, updatedAt: serverTimestamp() },
            { merge: true }
          );
          return { ...existingData, role: 'admin', isVerified: true };
        }
        return existingData;
      }

      // First-time user document creation (e.g. Google Sign-In or bootstrap admin)
      const assignedRole: UserRole = isBootstrapAdmin ? 'admin' : fallbackRole;
      const newProfile: UserProfile = {
        uid: user.uid,
        name: user.displayName || user.email?.split('@')[0] || 'Rajpriya User',
        email: user.email || '',
        phone: user.phoneNumber || '9800000000',
        college: '',
        area: 'Prem Nagar',
        role: assignedRole,
        profileImage: user.photoURL || '',
        bio: '',
        isVerified: isBootstrapAdmin,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      if (isBootstrapAdmin) {
        await setDoc(
          doc(db, 'admins', user.uid),
          { uid: user.uid, email: user.email, createdAt: serverTimestamp() },
          { merge: true }
        );
      }

      await setDoc(userRef, newProfile);
      const freshSnap = await getDoc(userRef);
      return freshSnap.exists() ? (freshSnap.data() as UserProfile) : newProfile;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setProfile(null);
        setLoading(false);
        return;
      }
      try {
        const p = await loadOrBootstrapProfile(user);
        setProfile(p);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    });
    return () => unsub();
  }, []);

  const clearAuthError = () => setAuthError(null);

  const signUpWithEmail = async (payload: SignUpPayload) => {
    setAuthError(null);
    try {
      const cred = await createUserWithEmailAndPassword(auth, payload.email, payload.password);
      await updateProfile(cred.user, { displayName: payload.name.trim() });

      try {
        await sendEmailVerification(cred.user);
      } catch {
        // Non-fatal if verification email dispatch throttles
      }

      const path = `users/${cred.user.uid}`;
      try {
        const safeRole: 'customer' | 'provider' =
          payload.role === 'provider' ? 'provider' : 'customer';

        const profileDoc: UserProfile = {
          uid: cred.user.uid,
          name: payload.name.trim(),
          email: payload.email.trim(),
          phone: payload.phone.trim(),
          college: payload.college?.trim() || '',
          area: payload.area?.trim() || '',
          role: safeRole,
          profileImage: '',
          bio: '',
          isVerified: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };

        await setDoc(doc(db, 'users', cred.user.uid), profileDoc);
        const saved = await getDoc(doc(db, 'users', cred.user.uid));
        setProfile(saved.exists() ? (saved.data() as UserProfile) : profileDoc);
      } catch (fsError) {
        handleFirestoreError(fsError, OperationType.CREATE, path);
      }
    } catch (err) {
      const message = mapAuthError(err);
      setAuthError(message);
      throw new Error(message);
    }
  };

  const signInWithEmail = async (email: string, password: string, rememberMe: boolean) => {
    setAuthError(null);
    try {
      await setPersistence(
        auth,
        rememberMe ? browserLocalPersistence : browserSessionPersistence
      );
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const loaded = await loadOrBootstrapProfile(cred.user);
      setProfile(loaded);
    } catch (err) {
      const message = mapAuthError(err);
      setAuthError(message);
      throw new Error(message);
    }
  };

  const signInWithGoogle = async (preferredRole: 'customer' | 'provider' = 'customer') => {
    setAuthError(null);
    try {
      const provider = new GoogleAuthProvider();
      const cred = await signInWithPopup(auth, provider);
      const loaded = await loadOrBootstrapProfile(cred.user, preferredRole);
      setProfile(loaded);
    } catch (err) {
      const message = mapAuthError(err);
      setAuthError(message);
      throw new Error(message);
    }
  };

  const sendResetEmail = async (email: string) => {
    setAuthError(null);
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err) {
      const message = mapAuthError(err);
      setAuthError(message);
      throw new Error(message);
    }
  };

  const resendVerification = async () => {
    if (!auth.currentUser) return;
    try {
      await sendEmailVerification(auth.currentUser);
    } catch (err) {
      const message = mapAuthError(err);
      setAuthError(message);
      throw new Error(message);
    }
  };

  const refreshUserState = async () => {
    if (!auth.currentUser) return;
    await reload(auth.currentUser);
    const updatedUser = auth.currentUser;
    setFirebaseUser({ ...updatedUser } as User);
    const loaded = await loadOrBootstrapProfile(updatedUser);
    setProfile(loaded);
  };

  const refreshProfile = async () => {
    if (!auth.currentUser) return;
    const loaded = await loadOrBootstrapProfile(auth.currentUser);
    setProfile(loaded);
  };

  const logout = async () => {
    await signOut(auth);
    setProfile(null);
    setFirebaseUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        loading,
        authError,
        clearAuthError,
        signUpWithEmail,
        signInWithEmail,
        signInWithGoogle,
        sendResetEmail,
        resendVerification,
        refreshUserState,
        refreshProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
