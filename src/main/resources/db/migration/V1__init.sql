create extension if not exists pgcrypto;

create table merchants (
    id uuid primary key default gen_random_uuid(),
    version bigint not null default 0,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    business_name varchar(255) not null,
    pan varchar(10) not null unique,
    gst varchar(15) not null unique,
    gst_expiry_date date not null,
    gst_expiry_within_one_year boolean not null,
    status varchar(32) not null,
    blocked boolean not null default false,
    rejection_reason varchar(1000)
);

create table bank_accounts (
    id uuid primary key default gen_random_uuid(),
    version bigint not null default 0,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    merchant_id uuid not null references merchants(id),
    account_number_masked varchar(32) not null,
    account_number_hash varchar(64) not null,
    ifsc varchar(11) not null,
    beneficiary_name varchar(255) not null
);

create table directors (
    id uuid primary key default gen_random_uuid(),
    version bigint not null default 0,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    merchant_id uuid not null references merchants(id),
    full_name varchar(255) not null,
    pan_masked varchar(16) not null
);

create table merchant_documents (
    id uuid primary key default gen_random_uuid(),
    version bigint not null default 0,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    merchant_id uuid not null references merchants(id),
    type varchar(32) not null,
    status varchar(32) not null,
    original_filename varchar(255) not null,
    content_type varchar(128) not null,
    size_bytes bigint not null,
    storage_key varchar(512) not null,
    checksum varchar(64) not null,
    rejection_reason varchar(1000)
);

create table payment_transactions (
    id uuid primary key default gen_random_uuid(),
    version bigint not null default 0,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    merchant_id uuid not null references merchants(id),
    amount numeric(19,2) not null check (amount >= 0),
    refunded_amount numeric(19,2) not null default 0 check (refunded_amount >= 0),
    status varchar(32) not null,
    payment_mode varchar(32) not null,
    occurred_at timestamptz not null,
    customer_vpa_masked varchar(255) not null
);

create table refunds (
    id uuid primary key default gen_random_uuid(),
    version bigint not null default 0,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    merchant_id uuid not null references merchants(id),
    transaction_id uuid not null references payment_transactions(id),
    amount numeric(19,2) not null check (amount > 0),
    idempotency_key varchar(255) not null,
    status varchar(32) not null,
    constraint uk_refund_idempotency unique (merchant_id, idempotency_key)
);

create table user_accounts (
    id uuid primary key default gen_random_uuid(),
    version bigint not null default 0,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    username varchar(255) not null unique,
    password_hash varchar(255) not null,
    enabled boolean not null default true,
    two_factor_enabled boolean not null default true,
    totp_secret varchar(255) not null,
    merchant_id uuid references merchants(id),
    password_changed_at timestamptz not null default now()
);

create table user_permissions (
    user_id uuid not null references user_accounts(id) on delete cascade,
    permission varchar(128) not null,
    primary key (user_id, permission)
);

create table user_roles (
    user_id uuid not null references user_accounts(id) on delete cascade,
    role_name varchar(64) not null,
    primary key (user_id, role_name)
);

create table password_history (
    id uuid primary key default gen_random_uuid(),
    version bigint not null default 0,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    user_id uuid not null references user_accounts(id) on delete cascade,
    password_hash varchar(255) not null
);

create table audit_logs (
    id uuid primary key default gen_random_uuid(),
    actor_user_id uuid not null,
    action varchar(255) not null,
    target_type varchar(128) not null,
    target_id uuid not null,
    ip_address varchar(64) not null,
    before_json jsonb,
    after_json jsonb,
    created_at timestamptz not null default now()
);

create table impersonation_sessions (
    id uuid primary key default gen_random_uuid(),
    version bigint not null default 0,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    admin_user_id uuid not null references user_accounts(id),
    merchant_id uuid not null references merchants(id),
    reason varchar(1000) not null,
    expires_at timestamptz not null,
    read_only boolean not null default true
);

create index idx_merchants_status on merchants(status);
create index idx_documents_merchant_type_created on merchant_documents(merchant_id, type, created_at desc);
create index idx_txn_merchant_occurred on payment_transactions(merchant_id, occurred_at desc, id);
create index idx_txn_filter on payment_transactions(merchant_id, status, payment_mode, amount);
create index idx_refunds_txn on refunds(transaction_id);
create index idx_audit_target on audit_logs(target_id, created_at desc);

create materialized view merchant_daily_kpis as
select
    merchant_id,
    date_trunc('day', occurred_at) as day,
    sum(case when status in ('SUCCESS', 'REFUNDED', 'PARTIALLY_REFUNDED') then amount else 0 end) as volume,
    avg(case when status in ('SUCCESS', 'REFUNDED', 'PARTIALLY_REFUNDED') then amount end) as avg_ticket_size,
    sum(refunded_amount) as refunded_amount,
    count(*) filter (where status in ('SUCCESS', 'REFUNDED', 'PARTIALLY_REFUNDED'))::numeric / nullif(count(*), 0) as success_rate
from payment_transactions
group by merchant_id, date_trunc('day', occurred_at);

create unique index uk_merchant_daily_kpis on merchant_daily_kpis(merchant_id, day);

create or replace function prevent_audit_mutation()
returns trigger language plpgsql as $$
begin
    raise exception 'audit_logs is append-only';
end;
$$;

create trigger trg_audit_no_update
before update on audit_logs
for each row execute function prevent_audit_mutation();

create trigger trg_audit_no_delete
before delete on audit_logs
for each row execute function prevent_audit_mutation();
