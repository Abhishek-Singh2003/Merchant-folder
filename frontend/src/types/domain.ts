export type Role =
  | 'SUPER_ADMIN'
  | 'OPS_ADMIN'
  | 'RISK_ANALYST'
  | 'MERCHANT_OWNER'
  | 'MERCHANT_VIEWER';

export type Permission =
  | 'refund:create'
  | 'merchant:approve'
  | 'merchant:view'
  | 'merchant:update'
  | 'settlement:trigger'
  | 'admin:action'
  | 'impersonate:create'
  | 'audit:view';

export type MerchantStatus = 'DRAFT' | 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'BLOCKED';
export type DocumentType = 'PAN' | 'GST' | 'BANK_PROOF' | 'DIRECTOR_ID';
export type PaymentStatus = 'SUCCESS' | 'FAILED' | 'PENDING' | 'REFUNDED' | 'PARTIALLY_REFUNDED';
export type PaymentMode = 'CARD' | 'UPI' | 'NETBANKING' | 'WALLET';

export interface UserSession {
  userId: string;
  username: string;
  permissions: Permission[];
  roles: Role[];
  merchantId?: string;
  accessToken: string;
  refreshToken?: string;
}

export interface Merchant {
  id: string;
  businessName: string;
  panMasked: string;
  gstMasked: string;
  status: MerchantStatus;
  gstExpiryWithinOneYear: boolean;
}

export interface MerchantQueueItem {
  id: string;
  businessName: string;
  status: MerchantStatus;
  gstExpiryWithinOneYear: boolean;
  riskFlags: string[];
}

export interface Transaction {
  id: string;
  amount: number;
  refundedAmount: number;
  status: PaymentStatus;
  paymentMode: PaymentMode;
  occurredAt: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface KpiResponse {
  todaysVolume: number;
  successRate: number;
  avgTicketSize: number;
  refundRatio: number;
}

export interface AuditLog {
  id: string;
  actorUserId: string;
  action: string;
  targetType: string;
  targetId: string;
  ipAddress: string;
  beforeJson?: string;
  afterJson?: string;
  createdAt: string;
}
