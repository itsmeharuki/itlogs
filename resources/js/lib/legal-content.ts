import {
    Activity,
    Database,
    Factory,
    Globe,
    ListChecks,
    Lock,
    Mail,
    ScanSearch,
    SlidersHorizontal,
    Sparkles,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

type LegalSection = {
    icon: LucideIcon;
    title: string;
    body: string;
};

export const termsSections: LegalSection[] = [
    {
        icon: ListChecks,
        title: 'Using itLogs',
        body: 'itLogs is a traceability platform for egg batches. By using it, you agree to keep the information you record accurate and honest. Tampering with batch records is a serious violation.',
    },
    {
        icon: Factory,
        title: 'Producer responsibility',
        body: 'Farms, distributors, and retailers are responsible for the accuracy of the records they sign. A digital signature is proof that a batch was checked and passed on in good condition.',
    },
    {
        icon: ScanSearch,
        title: 'Consumer use',
        body: 'Shoppers can scan tray labels to view batch history at no cost. Verification results reflect the records on the ledger at the time of the scan.',
    },
    {
        icon: Lock,
        title: 'Accounts & security',
        body: 'Keep your login details private and never share your account. You are responsible for the activity that happens under your credentials.',
    },
    {
        icon: Activity,
        title: 'Service availability',
        body: 'We work to keep itLogs available around the clock, but the service may be interrupted for maintenance or due to factors outside our control. We will not be liable for any loss caused by such interruptions.',
    },
    {
        icon: Mail,
        title: 'Changes & contact',
        body: 'We may update these terms from time to time, and changes will be posted on this page. Questions? Reach us at support@itlogs.ph.',
    },
];

export const privacySections: LegalSection[] = [
    {
        icon: Database,
        title: 'What we collect',
        body: 'itLogs collects account and business profile details for workspace access. It also records egg batch and handling information, including temperatures and custody movements.',
    },
    {
        icon: Sparkles,
        title: 'How we use it',
        body: 'Account information supports sign-in and email verification. Business and batch information links egg lots to their origin and recorded handoffs so shoppers can trace a batch.',
    },
    {
        icon: Globe,
        title: 'What stays public',
        body: 'The public trace shows batch details, business names and locations, and custody events. Account contact details and staff names are kept out of the public trace.',
    },
    {
        icon: Lock,
        title: 'Data safety',
        body: 'itLogs stores a digital fingerprint when a batch is created and each time its custody state changes. The public trace compares the latest fingerprint with the current batch record.',
    },
    {
        icon: SlidersHorizontal,
        title: 'Your choices',
        body: 'You can review and update your account information anytime from your profile settings. If you have questions about your data, contact us and we will help.',
    },
    {
        icon: Mail,
        title: 'Contact us',
        body: 'Questions, corrections, or requests about your data? Email us at support@itlogs.ph and we will respond as soon as we can.',
    },
];
