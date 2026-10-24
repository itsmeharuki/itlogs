export type UserRole = 'farm' | 'distributor' | 'retailer';

export type User = {
    id: number;
    name: string | null;
    email: string;
    role?: UserRole | null;
    avatar?: string | null;
    city?: string | null;
    province?: string | null;
    barangay?: string | null;
    mobile?: string | null;
    business_name?: string | null;
    business_email?: string | null;
    auth_provider?: string | null;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
};

export type Auth = {
    user: User;
    profileIncomplete?: boolean;
};

/* @chisel-passkeys */
export type Passkey = {
    id: number;
    name: string;
    authenticator: string | null;
    created_at_diff: string;
    last_used_at_diff: string | null;
};
/* @end-chisel-passkeys */
