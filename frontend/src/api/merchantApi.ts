import { http } from './http';
import { DocumentType, Merchant } from '../types/domain';

export interface BusinessDetailsPayload {
  businessName: string;
  pan: string;
  gst: string;
  gstExpiryDate: string;
}

export interface BankPayload {
  accountNumber: string;
  ifsc: string;
  beneficiaryName: string;
}

export interface DirectorPayload {
  fullName: string;
  pan: string;
}

export const merchantApi = {
  async createBusiness(payload: BusinessDetailsPayload) {
    const { data } = await http.post<Merchant>('/merchants', payload);
    return data;
  },
  async updateBusiness(merchantId: string, payload: BusinessDetailsPayload) {
    const { data } = await http.put<Merchant>(`/merchants/${merchantId}/business`, payload);
    return data;
  },
  async get(merchantId: string) {
    const { data } = await http.get<Merchant>(`/merchants/${merchantId}`);
    return data;
  },
  async bank(merchantId: string, payload: BankPayload) {
    await http.post(`/merchants/${merchantId}/bank`, payload);
  },
  async director(merchantId: string, payload: DirectorPayload) {
    await http.post(`/merchants/${merchantId}/directors`, payload);
  },
  async upload(merchantId: string, type: DocumentType, file: File) {
    const form = new FormData();
    form.append('type', type);
    form.append('file', file);
    const { data } = await http.post(`/merchants/${merchantId}/documents`, form, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return data;
  },
  async submit(merchantId: string) {
    const { data } = await http.post<{ merchantId: string; status: string }>(`/merchants/${merchantId}/submit`);
    return data;
  }
};
