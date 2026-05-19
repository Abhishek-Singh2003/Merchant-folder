insert into merchants (id, business_name, pan, gst, gst_expiry_date, gst_expiry_within_one_year, status)
values
('10000000-0000-0000-0000-000000000001', 'Acme Payments Pvt Ltd', 'ABCDE1234F', '27ABCDE1234F1Z5', date_add(current_date, interval 18 month), false, 'APPROVED'),
('10000000-0000-0000-0000-000000000002', 'Review Queue Stores', 'PQRSX1234Z', '29PQRSX1234Z1Z9', date_add(current_date, interval 6 month), true, 'SUBMITTED');

insert into user_accounts (id, username, password_hash, enabled, two_factor_enabled, totp_secret, merchant_id)
values
('20000000-0000-0000-0000-000000000001', 'super.admin@example.com', '$2a$12$3myP5E4g3n3XQOZSa1vNLe3QW.LgKZDbcV0cPV4rl2Uj6VSPp2Bdu', true, false, 'JBSWY3DPEHPK3PXP', null),
('20000000-0000-0000-0000-000000000002', 'merchant.owner@example.com', '$2a$12$3myP5E4g3n3XQOZSa1vNLe3QW.LgKZDbcV0cPV4rl2Uj6VSPp2Bdu', true, false, 'JBSWY3DPEHPK3PXP', '10000000-0000-0000-0000-000000000001');

insert into user_roles (user_id, role_name)
values
('20000000-0000-0000-0000-000000000001', 'SUPER_ADMIN'),
('20000000-0000-0000-0000-000000000002', 'MERCHANT_OWNER');

insert into user_permissions (user_id, permission)
values
('20000000-0000-0000-0000-000000000001', 'refund:create'),
('20000000-0000-0000-0000-000000000001', 'merchant:approve'),
('20000000-0000-0000-0000-000000000001', 'merchant:view'),
('20000000-0000-0000-0000-000000000001', 'merchant:update'),
('20000000-0000-0000-0000-000000000001', 'settlement:trigger'),
('20000000-0000-0000-0000-000000000001', 'admin:action'),
('20000000-0000-0000-0000-000000000001', 'impersonate:create'),
('20000000-0000-0000-0000-000000000001', 'audit:view'),
('20000000-0000-0000-0000-000000000002', 'refund:create'),
('20000000-0000-0000-0000-000000000002', 'merchant:view'),
('20000000-0000-0000-0000-000000000002', 'merchant:update');

insert into payment_transactions (id, merchant_id, amount, refunded_amount, status, payment_mode, occurred_at, customer_vpa_masked)
values
('30000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 1000.00, 0, 'SUCCESS', 'UPI', date_sub(now(6), interval 2 hour), 'a***@upi'),
('30000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 2500.00, 0, 'SUCCESS', 'CARD', date_sub(now(6), interval 1 hour), 'c***@bank');
