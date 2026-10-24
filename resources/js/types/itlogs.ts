export type EggGrade = 'PEEWEE' | 'SMALL' | 'MEDIUM' | 'LARGE' | 'XL' | 'JUMBO';

export type ShellQuality = 'GRADE_A' | 'GRADE_B';

export type BatchStatus =
    'CREATED' | 'IN_CUSTODY' | 'DELIVERED' | 'REJECTED' | 'RECALLED';

export type HistoryFilters = {
    search?: string;
    status?: BatchStatus | '';
    date_from?: string;
    date_to?: string;
};

export type CustodyAction = 'MINTED' | 'ACCEPTED' | 'REJECTED' | 'RECALLED';

export type Freshness = 'fresh' | 'near_expiry' | 'expired' | null;

export type Handler = {
    id: number;
    name: string;
};

export type HandlerWithRole = Handler & { role?: string };

export type FarmProfile = Handler & {
    business_name: string | null;
    region: string | null;
    province: string | null;
    city: string | null;
    barangay: string | null;
    mobile: string | null;
    business_email: string | null;
};

export type Holding = {
    user_id: number;
    name: string | null;
    role?: string;
    quantity_trays: number;
};

export type EggBatch = {
    id: string;
    reference_code: string;
    farm: FarmProfile | null;
    current_owner: Handler | null;
    custody_logs: CustodyLog[];
    holdings: Holding[];
    laying_date: string;
    laying_time_batch: string;
    shelf_life_days: number;
    expiry_date: string;
    quantity_trays: number;
    total_egg_count: number;
    egg_grade: EggGrade;
    shell_quality: ShellQuality;
    flock_id: string;
    coop_number: string;
    hen_age_weeks: number;
    health_cert_no: string;
    farm_id: string;
    status: BatchStatus;
    besu_tx_hash: string | null;
    trace_url: string;
    days_remaining: number | null;
    created_at: string;
};

export type DeliveryItem = {
    batch: EggBatch | null;
    batch_id: string;
    moved_at: string | null;
    counterparty: string | null;
    quantity_trays: number;
};

export type InventoryItem = {
    batch: EggBatch | null;
    moved_at: string | null;
    counterparty: string | null;
    quantity_trays: number;
};

/** Report period presets supported by the inventory report endpoints. */
export type ReportPeriod = 'daily' | 'weekly' | 'custom';

export type InventoryReportSummary = {
    in_count: number;
    in_trays: number;
    on_hand_count: number;
    on_hand_trays: number;
    out_count: number;
    out_trays: number;
    net_trays: number;
};

export type InventoryReport = {
    generated_at: string;
    period: {
        key: ReportPeriod;
        label: string;
        from: string;
        to: string;
    };
    owner: { id: number; name: string };
    owner_label: string;
    in_items: InventoryItem[];
    on_hand_items: InventoryItem[];
    out_items: InventoryItem[];
    summary: InventoryReportSummary;
};

export type CustodyLog = {
    id: string;
    action: CustodyAction;
    from_user:
        | (HandlerWithRole & {
              business_name: string | null;
              location: string | null;
              barangay: string | null;
              region: string | null;
          })
        | null;
    to_user:
        | (HandlerWithRole & {
              business_name: string | null;
              location: string | null;
              barangay: string | null;
              region: string | null;
          })
        | null;
    temperature_celsius: number | null;
    humidity_percentage: number | null;
    breakage_count: number;
    vehicle_plate_no: string | null;
    rejection_reason: string | null;
    quantity_trays: number;
    besu_tx_hash: string | null;
    created_at: string;
};

export type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

export type PaginationMeta = {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: PaginationLink[];
};

export type Verification = {
    signature_valid: boolean;
    live_hash: string;
    ledger_hash: string | null;
    verified: boolean;
    ledger_healthy: boolean;
};

export type BatchFilters = {
    search?: string;
    status?: BatchStatus | '';
    date_from?: string;
    date_to?: string;
    shelf_status?: 'ALL' | 'FRESH' | 'NEAR_EXPIRY' | 'EXPIRED';
};

export const BATCH_STATUS_LABELS: Record<BatchStatus, string> = {
    CREATED: 'Created',
    IN_CUSTODY: 'In Custody',
    DELIVERED: 'Delivered',
    REJECTED: 'Rejected',
    RECALLED: 'Recalled',
};

export const EGG_GRADES: EggGrade[] = [
    'PEEWEE',
    'SMALL',
    'MEDIUM',
    'LARGE',
    'XL',
    'JUMBO',
];

export const SHELL_QUALITIES: ShellQuality[] = ['GRADE_A', 'GRADE_B'];

export const REJECTION_REASONS = [
    'Excessive shell damage',
    'Temperature out of safe range (above 25C)',
    'Unsanitary crates',
    'Broken seals / tampered packaging',
    'Incorrect batch manifest',
] as const;

export function freshnessOf(daysRemaining: number | null): Freshness {
    if (daysRemaining === null) {
        return null;
    }

    if (daysRemaining < 0) {
        return 'expired';
    }

    if (daysRemaining < 3) {
        return 'near_expiry';
    }

    return 'fresh';
}

export const FRESHNESS_LABELS: Record<Exclude<Freshness, null>, string> = {
    fresh: 'Fresh',
    near_expiry: 'Near Expiry',
    expired: 'Expired',
};
