// shared/loan-calsi-shared/domain/UserDetails.ts

export interface UserDetails {
    uid: string;
    email: string;
    displayName: string | null;
    photoURL: string | null;
    role: 'user' | 'admin';
    idToken: string | null;
    permissions: string[];
}
