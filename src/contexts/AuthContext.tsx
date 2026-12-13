import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
    onAuthStateChanged,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signInWithPopup,
    signOut,
    updateProfile as firebaseUpdateProfile,
    User as FirebaseUser,
} from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import { api } from '../lib/api';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface MongoProfile {
    _id: string;
    firebaseUid: string;
    email: string;
    name?: string;
    phone?: string;
    role: 'user' | 'operator' | 'admin';
    status: 'active' | 'suspended';
    isOperatorApproved: boolean;
    verified: boolean;
    createdAt: string;
    /** Populated only when role === 'operator'; null otherwise */
    operator?: {
        _id: string;
        status: 'pending' | 'active' | 'approved' | 'rejected' | 'suspended';
        companyName?: string;
        licenseNumber?: string;
        rejectionReason?: string;
        suspensionReason?: string;
        approvedAt?: string;
    } | null;
}

interface AuthContextValue {
    firebaseUser: FirebaseUser | null;
    profile: MongoProfile | null;
    loading: boolean;
    error: string | null;
    adminAuthenticated: boolean;
    login: (email: string, password: string) => Promise<void>;
    signup: (name: string, email: string, password: string) => Promise<void>;
    signupAsOperator: (data: {
        email: string; password: string; name: string;
        phone: string; companyName: string; licenseNumber: string; contactPerson?: string;
    }) => Promise<void>;
    loginWithGoogle: () => Promise<void>;
    adminLogin: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    refreshProfile: () => Promise<void>;
}

// ─── Context ──────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
    const [profile, setProfile] = useState<MongoProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    // Admin session flag — stored in sessionStorage so it survives page refresh
    // but clears when the browser tab is closed.
    const [adminAuthenticated, setAdminAuthenticated] = useState<boolean>(false);

    // Sync Firebase user to MongoDB and load profile
    const syncProfile = useCallback(async (user: FirebaseUser) => {
        try {
            // Force-refresh the Firebase ID token so the backend always receives
            // a token that reflects the latest custom claims.
            await user.getIdToken(true);

            // api.getMe() returns { user, operator } — operator is null for non-operators
            const { user: mongoUser, operator } = await api.getMe();

            // Always clear operator data for non-operator roles to prevent stale state
            const safeOperator = mongoUser.role === 'operator' ? (operator ?? null) : null;

            setProfile({ ...mongoUser, operator: safeOperator });
        } catch (err: unknown) {
            console.error('[Auth] Failed to sync profile:', err);
            // Don't block login if profile sync fails
        }
    }, []);

    // Listen to Firebase auth state
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            setFirebaseUser(user);
            if (user) {
                await syncProfile(user);
            } else {
                setProfile(null);
            }
            setLoading(false);
        });
        return unsubscribe;
    }, [syncProfile]);

    const login = async (email: string, password: string) => {
        setError(null);
        try {
            const cred = await signInWithEmailAndPassword(auth, email, password);
            await syncProfile(cred.user);
        } catch (err: unknown) {
            const msg = (err as { message?: string })?.message || 'Login failed';
            setError(friendlyAuthError(msg));
            throw err;
        }
    };

    /**
     * Admin-only login: Firebase sign-in → token refresh → backend verify.
     * On success, sets the admin session flag in sessionStorage.
     */
    const adminLogin = async (email: string, password: string) => {
        setError(null);
        try {
            const cred = await signInWithEmailAndPassword(auth, email, password);
            // Force-refresh to get latest custom claims
            await cred.user.getIdToken(true);
            await syncProfile(cred.user);
            // Backend double-check: verifies role === 'admin' + status === 'active'
            await api.adminLoginVerify();
            // Grant admin session
            sessionStorage.setItem('mmw_admin_auth', '1');
            setAdminAuthenticated(true);
        } catch (err: unknown) {
            // Ensure any partial state is cleaned up
            sessionStorage.removeItem('mmw_admin_auth');
            setAdminAuthenticated(false);
            const msg = (err as { message?: string })?.message || 'Admin login failed';
            setError(friendlyAuthError(msg));
            throw err;
        }
    };

    const signup = async (name: string, email: string, password: string) => {
        setError(null);
        try {
            const cred = await createUserWithEmailAndPassword(auth, email, password);
            // Set display name in Firebase
            await firebaseUpdateProfile(cred.user, { displayName: name });
            await syncProfile(cred.user);
        } catch (err: unknown) {
            const msg = (err as { message?: string })?.message || 'Signup failed';
            setError(friendlyAuthError(msg));
            throw err;
        }
    };

    /**
     * Operator signup: Calls backend to create Firebase+Mongo records,
     * then signs in the user immediately.
     */
    const signupAsOperator = async (data: {
        email: string; password: string; name: string;
        phone: string; companyName: string; licenseNumber: string; contactPerson?: string;
    }) => {
        setError(null);
        try {
            // 1. Create account via backend (Firebase Admin SDK + Mongo)
            await api.registerOperatorPublic(data);

            // 2. Sign in to the newly created account
            // (We knowingly use the same password we just sent)
            const cred = await signInWithEmailAndPassword(auth, data.email, data.password);

            // 3. Sync profile to get the 'operator' role
            await syncProfile(cred.user);
        } catch (err: unknown) {
            const msg = (err as { message?: string })?.message || 'Operator registration failed';
            setError(friendlyAuthError(msg));
            throw err;
        }
    };

    const loginWithGoogle = async () => {
        setError(null);
        try {
            const cred = await signInWithPopup(auth, googleProvider);
            await syncProfile(cred.user);
        } catch (err: unknown) {
            const msg = (err as { message?: string })?.message || 'Google sign-in failed';
            setError(friendlyAuthError(msg));
            throw err;
        }
    };

    const logout = async () => {
        try {
            await signOut(auth);
            setProfile(null);
            setFirebaseUser(null);
            // Clear admin session on logout
            sessionStorage.removeItem('mmw_admin_auth');
            setAdminAuthenticated(false);
        } catch (err) {
            console.error('[Auth] Logout error:', err);
        }
    };

    const refreshProfile = async () => {
        if (firebaseUser) {
            await syncProfile(firebaseUser);
        }
    };

    return (
        <AuthContext.Provider
            value={{
                firebaseUser, profile, loading, error, adminAuthenticated,
                login, signup, signupAsOperator, loginWithGoogle, adminLogin, logout, refreshProfile
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(): AuthContextValue {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
    return ctx;
}

// ─── Helper ───────────────────────────────────────────────────────────────────

function friendlyAuthError(raw: string): string {
    if (raw.includes('user-not-found') || raw.includes('wrong-password') || raw.includes('invalid-credential'))
        return 'Invalid email or password';
    if (raw.includes('email-already-in-use'))
        return 'An account with this email already exists';
    if (raw.includes('weak-password'))
        return 'Password must be at least 6 characters';
    if (raw.includes('too-many-requests'))
        return 'Too many attempts. Please try again later';
    if (raw.includes('network-request-failed'))
        return 'Network error. Check your connection';
    if (raw.includes('popup-closed-by-user'))
        return 'Sign-in was cancelled';
    return raw;
}
