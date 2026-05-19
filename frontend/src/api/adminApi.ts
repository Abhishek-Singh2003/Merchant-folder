import { http } from './http';
import { AuditLog, MerchantQueueItem, PageResponse } from '../types/domain';

export const adminApi = {
  async approvalQueue(page: number, size: number) {
    const { data } = await http.get<PageResponse<MerchantQueueItem>>('/admin/merchants/approval-queue', { params: { page, size } });
    return data;
  },
  async approve(merchantId: string) {
    await http.post(`/admin/merchants/${merchantId}/approve`);
  },
  async reject(merchantId: string, reason: string) {
    await http.post(`/admin/merchants/${merchantId}/reject`, { reason });
  },
  async underReview(merchantId: string) {
    await http.post(`/admin/merchants/${merchantId}/under-review`);
  },
  async diff(merchantId: string) {
    const { data } = await http.get<{ merchantId: string; latestSubmission: string; previousSubmission: string }>(`/admin/merchants/${merchantId}/diff`);
    return data;
  },
  async riskFlags(merchantId: string) {
    const { data } = await http.get<string[]>(`/admin/merchants/${merchantId}/risk-flags`);
    return data;
  },
  async block(merchantId: string, blocked: boolean) {
    await http.post(`/admin/merchants/${merchantId}/block`, null, { params: { blocked } });
  },
  async triggerSettlement(merchantId: string) {
    await http.post(`/admin/merchants/${merchantId}/settlements/trigger`);
  },
  async reset2fa(userId: string) {
    await http.post(`/admin/users/${userId}/reset-2fa`);
  },
  async impersonate(merchantId: string, reason: string) {
    const { data } = await http.post<{ sessionId: string; merchantId: string; expiresAt: string; readOnly: boolean }>(
      `/admin/merchants/${merchantId}/impersonations`,
      { reason }
    );
    return data;
  },
  async audit(targetId?: string) {
    const { data } = await http.get<PageResponse<AuditLog>>('/audit-logs', { params: { targetId } });
    return data;
  }
};
