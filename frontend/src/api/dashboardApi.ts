import { http } from './http';
import { KpiResponse, PageResponse, PaymentMode, PaymentStatus, Transaction } from '../types/domain';

export interface TransactionFilters {
  page: number;
  size: number;
  from?: string;
  to?: string;
  status?: PaymentStatus | '';
  minAmount?: string;
  maxAmount?: string;
  paymentMode?: PaymentMode | '';
}

export const dashboardApi = {
  async transactions(merchantId: string, filters: TransactionFilters) {
    const params = {
      page: filters.page,
      size: filters.size,
      from: filters.from || undefined,
      to: filters.to || undefined,
      status: filters.status || undefined,
      minAmount: filters.minAmount || undefined,
      maxAmount: filters.maxAmount || undefined,
      paymentMode: filters.paymentMode || undefined
    };
    const { data } = await http.get<PageResponse<Transaction>>(`/merchants/${merchantId}/dashboard/transactions`, { params });
    return data;
  },
  async refund(merchantId: string, transactionId: string, amount: string, idempotencyKey: string) {
    const { data } = await http.post(
      `/merchants/${merchantId}/dashboard/refunds`,
      { transactionId, amount },
      { headers: { 'Idempotency-Key': idempotencyKey } }
    );
    return data;
  },
  async kpis(merchantId: string) {
    const { data } = await http.get<KpiResponse>(`/merchants/${merchantId}/dashboard/kpis`);
    return data;
  },
  settlementUrl(merchantId: string) {
    return `/api/merchants/${merchantId}/dashboard/settlements.csv`;
  }
};
