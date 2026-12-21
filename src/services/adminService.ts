import { apiClient } from './apiClient';
import {
  AuditLogEntry,
  CompanyCommissionRow,
  PartnerCompany,
  PartnerCompanyStatus,
  ProductStatus,
  SolarProduct,
  UserAccount,
  UserStatus,
} from '../types/domain';

export const adminService = {
  getUsers: () => apiClient.get<UserAccount[]>('/admin/users'),
  updateUserStatus: (userId: string, status: UserStatus) =>
    apiClient.patch<UserAccount>(`/admin/users/${userId}/status`, { status }),

  getAllCompanies: () => apiClient.get<PartnerCompany[]>('/admin/companies'),
  updateCompanyStatus: (companyId: string, status: PartnerCompanyStatus, note: string) =>
    apiClient.patch<PartnerCompany>(`/admin/companies/${companyId}/status`, { status, note }),

  moderateProduct: (productId: string, status: ProductStatus, flagReason?: string) =>
    apiClient.patch<SolarProduct>(`/admin/products/${productId}/moderate`, { status, flagReason }),

  getCommissions: () => apiClient.get<CompanyCommissionRow[]>('/admin/commissions'),
  markCommissionSettled: (companyId: string) =>
    apiClient.post(`/admin/commissions/${companyId}/settle`),
  generateSettlementBatch: () => apiClient.post('/admin/commissions/settle-batch'),

  getAuditLogs: () => apiClient.get<AuditLogEntry[]>('/admin/audit-logs'),
};
