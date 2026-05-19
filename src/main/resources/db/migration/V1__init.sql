create table merchants (
    id char(36) primary key,
    version bigint not null default 0,
    created_at datetime(6) not null default current_timestamp(6),
    updated_at datetime(6) not null default current_timestamp(6) on update current_timestamp(6),
    business_name varchar(255) not null,
    pan varchar(10) not null unique,
    gst varchar(15) not null unique,
    gst_expiry_date date not null,
    gst_expiry_within_one_year boolean not null,
    status varchar(32) not null,
    blocked boolean not null default false,
    rejection_reason varchar(1000)
) engine=InnoDB;

create table bank_accounts (
    id char(36) primary key,
    version bigint not null default 0,
    created_at datetime(6) not null default current_timestamp(6),
    updated_at datetime(6) not null default current_timestamp(6) on update current_timestamp(6),
    merchant_id char(36) not null,
    account_number_masked varchar(32) not null,
    account_number_hash varchar(64) not null,
    ifsc varchar(11) not null,
    beneficiary_name varchar(255) not null,
    constraint fk_bank_accounts_merchant foreign key (merchant_id) references merchants(id)
) engine=InnoDB;

create table directors (
    id char(36) primary key,
    version bigint not null default 0,
    created_at datetime(6) not null default current_timestamp(6),
    updated_at datetime(6) not null default current_timestamp(6) on update current_timestamp(6),
    merchant_id char(36) not null,
    full_name varchar(255) not null,
    pan_masked varchar(16) not null,
    constraint fk_directors_merchant foreign key (merchant_id) references merchants(id)
) engine=InnoDB;

create table merchant_documents (
    id char(36) primary key,
    version bigint not null default 0,
    created_at datetime(6) not null default current_timestamp(6),
    updated_at datetime(6) not null default current_timestamp(6) on update current_timestamp(6),
    merchant_id char(36) not null,
    type varchar(32) not null,
    status varchar(32) not null,
    original_filename varchar(255) not null,
    content_type varchar(128) not null,
    size_bytes bigint not null,
    storage_key varchar(512) not null,
    checksum varchar(64) not null,
    rejection_reason varchar(1000),
    constraint fk_documents_merchant foreign key (merchant_id) references merchants(id)
) engine=InnoDB;

create table payment_transactions (
    id char(36) primary key,
    version bigint not null default 0,
    created_at datetime(6) not null default current_timestamp(6),
    updated_at datetime(6) not null default current_timestamp(6) on update current_timestamp(6),
    merchant_id char(36) not null,
    amount decimal(19,2) not null check (amount >= 0),
    refunded_amount decimal(19,2) not null default 0 check (refunded_amount >= 0),
    status varchar(32) not null,
    payment_mode varchar(32) not null,
    occurred_at datetime(6) not null,
    customer_vpa_masked varchar(255) not null,
    constraint fk_transactions_merchant foreign key (merchant_id) references merchants(id)
) engine=InnoDB;

create table refunds (
    id char(36) primary key,
    version bigint not null default 0,
    created_at datetime(6) not null default current_timestamp(6),
    updated_at datetime(6) not null default current_timestamp(6) on update current_timestamp(6),
    merchant_id char(36) not null,
    transaction_id char(36) not null,
    amount decimal(19,2) not null check (amount > 0),
    idempotency_key varchar(255) not null,
    status varchar(32) not null,
    constraint fk_refunds_merchant foreign key (merchant_id) references merchants(id),
    constraint fk_refunds_transaction foreign key (transaction_id) references payment_transactions(id),
    constraint uk_refund_idempotency unique (merchant_id, idempotency_key)
) engine=InnoDB;

create table user_accounts (
    id char(36) primary key,
    version bigint not null default 0,
    created_at datetime(6) not null default current_timestamp(6),
    updated_at datetime(6) not null default current_timestamp(6) on update current_timestamp(6),
    username varchar(255) not null unique,
    password_hash varchar(255) not null,
    enabled boolean not null default true,
    two_factor_enabled boolean not null default true,
    totp_secret varchar(255) not null,
    merchant_id char(36),
    password_changed_at datetime(6) not null default current_timestamp(6),
    constraint fk_user_merchant foreign key (merchant_id) references merchants(id)
) engine=InnoDB;

create table user_permissions (
    user_id char(36) not null,
    permission varchar(128) not null,
    primary key (user_id, permission),
    constraint fk_user_permissions_user foreign key (user_id) references user_accounts(id) on delete cascade
) engine=InnoDB;

create table user_roles (
    user_id char(36) not null,
    role_name varchar(64) not null,
    primary key (user_id, role_name),
    constraint fk_user_roles_user foreign key (user_id) references user_accounts(id) on delete cascade
) engine=InnoDB;

create table password_history (
    id char(36) primary key,
    version bigint not null default 0,
    created_at datetime(6) not null default current_timestamp(6),
    updated_at datetime(6) not null default current_timestamp(6) on update current_timestamp(6),
    user_id char(36) not null,
    password_hash varchar(255) not null,
    constraint fk_password_history_user foreign key (user_id) references user_accounts(id) on delete cascade
) engine=InnoDB;

create table audit_logs (
    id char(36) primary key,
    actor_user_id char(36) not null,
    action varchar(255) not null,
    target_type varchar(128) not null,
    target_id char(36) not null,
    ip_address varchar(64) not null,
    before_json json,
    after_json json,
    created_at datetime(6) not null default current_timestamp(6)
) engine=InnoDB;

create table impersonation_sessions (
    id char(36) primary key,
    version bigint not null default 0,
    created_at datetime(6) not null default current_timestamp(6),
    updated_at datetime(6) not null default current_timestamp(6) on update current_timestamp(6),
    admin_user_id char(36) not null,
    merchant_id char(36) not null,
    reason varchar(1000) not null,
    expires_at datetime(6) not null,
    read_only boolean not null default true,
    constraint fk_impersonation_user foreign key (admin_user_id) references user_accounts(id),
    constraint fk_impersonation_merchant foreign key (merchant_id) references merchants(id)
) engine=InnoDB;

create index idx_merchants_status on merchants(status);
create index idx_documents_merchant_type_created on merchant_documents(merchant_id, type, created_at desc);
create index idx_txn_merchant_occurred on payment_transactions(merchant_id, occurred_at desc, id);
create index idx_txn_filter on payment_transactions(merchant_id, status, payment_mode, amount);
create index idx_refunds_txn on refunds(transaction_id);
create index idx_audit_target on audit_logs(target_id, created_at desc);

create table merchant_daily_kpis (
    merchant_id char(36) not null,
    day date not null,
    volume decimal(19,2) not null default 0,
    avg_ticket_size decimal(19,2),
    refunded_amount decimal(19,2) not null default 0,
    success_rate decimal(10,4),
    primary key (merchant_id, day)
) engine=InnoDB;

delimiter //
create trigger trg_audit_no_update
before update on audit_logs
for each row
begin
    signal sqlstate '45000' set message_text = 'audit_logs is append-only';
end//

create trigger trg_audit_no_delete
before delete on audit_logs
for each row
begin
    signal sqlstate '45000' set message_text = 'audit_logs is append-only';
end//
delimiter ;
