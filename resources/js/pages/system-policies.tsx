import { Head } from '@inertiajs/react';
import {
    Clock3,
    KeyRound,
    Lock,
    Package,
    ScrollText,
    ShieldCheck,
    Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

type Policies = {
    otp: {
        require_per_session: boolean;
        length: number;
        expiry_minutes: number;
        max_attempts: number;
        lockout_minutes: number;
        resend_cooldown_seconds: number;
    };
    inactivity: { months: number; deletes_account: boolean };
    sessions: {
        allow_multiple: boolean;
        logout_all_available: boolean;
        store: string;
        revocation_supported: boolean;
    };
    inventory: {
        adjustable_roles: string[];
        reasons: Record<string, string>;
        low_stock_threshold_trays: number;
    };
    audit: { retention_days: number };
    blockchain: { mode: string };
};

type Section = {
    key: string;
    title: string;
    description: string;
    icon: LucideIcon;
    rows: { label: string; value: string; note?: string }[];
};

const yesNo = (value: boolean): string => (value ? 'Yes' : 'No');

export default function SystemPolicies({ policies }: { policies: Policies }) {
    const sections: Section[] = [
        {
            key: 'otp',
            title: 'Sign-in verification (OTP)',
            description:
                'A fresh one-time code is required for every new password session, independent of the registration email check.',
            icon: KeyRound,
            rows: [
                {
                    label: 'Required for every session',
                    value: yesNo(policies.otp.require_per_session),
                },
                {
                    label: 'Code length',
                    value: `${policies.otp.length} digits`,
                },
                {
                    label: 'Validity',
                    value: `${policies.otp.expiry_minutes} minutes`,
                },
                {
                    label: 'Maximum incorrect attempts',
                    value: `${policies.otp.max_attempts} attempts`,
                },
                {
                    label: 'Temporary lockout',
                    value: `${policies.otp.lockout_minutes} minutes`,
                },
                {
                    label: 'Resend cooldown',
                    value: `${policies.otp.resend_cooldown_seconds} seconds`,
                },
            ],
        },
        {
            key: 'inactivity',
            title: 'Inactivity',
            description:
                'Measured on the server from your last qualifying action. Sessions expire at the boundary; data is never deleted.',
            icon: Clock3,
            rows: [
                {
                    label: 'Forced sign-out after',
                    value: `${policies.inactivity.months} calendar months`,
                },
                {
                    label: 'Deletes or deactivates the account',
                    value: yesNo(policies.inactivity.deletes_account),
                },
                {
                    label: 'Signing in again',
                    value: 'Password + fresh verification code',
                },
            ],
        },
        {
            key: 'sessions',
            title: 'Sessions',
            description:
                'Each device or browser signs in independently and completes its own verification.',
            icon: Users,
            rows: [
                {
                    label: 'Multiple concurrent sessions',
                    value: yesNo(policies.sessions.allow_multiple),
                },
                {
                    label: 'Sign out of all devices',
                    value: yesNo(policies.sessions.logout_all_available),
                },
                {
                    label: 'Ordinary sign-out',
                    value: 'Ends the current session only',
                },
                {
                    label: 'Session storage',
                    value: policies.sessions.store,
                },
                {
                    label: 'Per-user session revocation supported',
                    value: yesNo(policies.sessions.revocation_supported),
                },
            ],
        },
        {
            key: 'inventory',
            title: 'Stock adjustments',
            description:
                'Corrections are append-only events with an actor, reason and before/after quantities. History is never overwritten.',
            icon: Package,
            rows: [
                {
                    label: 'Roles that can adjust their own stock',
                    value: policies.inventory.adjustable_roles.join(', '),
                },
                {
                    label: 'Approved reasons',
                    value: Object.values(policies.inventory.reasons).join(
                        ' · ',
                    ),
                },
                {
                    label: 'Negative stock allowed',
                    value: 'No',
                },
                {
                    label: 'Low-stock threshold',
                    value: `${policies.inventory.low_stock_threshold_trays} trays`,
                },
            ],
        },
        {
            key: 'audit',
            title: 'Audit trail',
            description:
                'Operational changes are recorded separately from the custody trail and are read-only in the application.',
            icon: ScrollText,
            rows: [
                {
                    label: 'Retention',
                    value:
                        policies.audit.retention_days > 0
                            ? `${policies.audit.retention_days} days`
                            : 'Retained (no automatic purge)',
                },
                {
                    label: 'Failed operations',
                    value: 'Recorded as failures, never as successes',
                },
            ],
        },
        {
            key: 'blockchain',
            title: 'Ledger',
            description:
                'Batch anchors are written to Hyperledger Besu. Mock mode is a development stand-in and is labelled as such.',
            icon: ShieldCheck,
            rows: [
                {
                    label: 'Active ledger mode',
                    value:
                        policies.blockchain.mode === 'besu'
                            ? 'Hyperledger Besu (live ledger)'
                            : 'Mock ledger (development)',
                },
                {
                    label: 'Confirmed records editable',
                    value: 'No — history is append-only',
                },
            ],
        },
    ];

    return (
        <>
            <Head title="System Policies" />

            <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 md:gap-8">
                <div>
                    <div className="flex flex-wrap items-center gap-3">
                        <h1 className="font-cartoon text-3xl font-bold text-zinc-900 sm:text-4xl dark:text-zinc-100">
                            System Policies
                        </h1>
                        <Badge variant="outline">
                            <Lock className="size-3" /> Read-only
                        </Badge>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed font-medium text-zinc-900/60 dark:text-zinc-100/60">
                        These are the rules the application enforces on the
                        server. This page reads the live configuration, so it
                        always matches what the system actually does.
                    </p>
                </div>

                {sections.map((section) => (
                    <section
                        key={section.key}
                        className="rounded-2xl border-2 border-zinc-900 bg-brand-white p-5 shadow-cartoon-sm sm:p-7 dark:border-zinc-100/25 dark:bg-zinc-800/70"
                    >
                        <div className="mb-4 flex items-start gap-3">
                            <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-yellow-400/70">
                                <section.icon className="size-4 text-zinc-900" />
                            </span>
                            <div>
                                <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                                    {section.title}
                                </h2>
                                <p className="mt-1 text-sm leading-relaxed text-zinc-900/60 dark:text-zinc-100/60">
                                    {section.description}
                                </p>
                            </div>
                        </div>

                        <dl className="divide-y divide-zinc-900/10 dark:divide-zinc-100/10">
                            {section.rows.map((row) => (
                                <div
                                    key={row.label}
                                    className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                                >
                                    <dt className="text-sm font-medium text-zinc-900/60 dark:text-zinc-100/60">
                                        {row.label}
                                    </dt>
                                    <dd className="text-sm font-bold text-zinc-900 sm:text-right dark:text-zinc-100">
                                        {row.value}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </section>
                ))}
            </div>
        </>
    );
}
