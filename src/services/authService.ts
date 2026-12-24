import { apiClient, tokenStorage } from './apiClient';
import { PartnerCompany, SiteType, UserAccount } from '../types/domain';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: UserAccount;
}

export interface CustomerRegisterRequest {
  fullName: string;
  mobilePhone: string;
  whatsAppNumber: string | null;
  email: string;
  siteType: SiteType;
  governorate: string;
  password: string;
}

export interface VerifyOtpRequest {
  email: string;
  emailCode: string;
  phone: string;
  phoneCode: string;
}

export const authService = {
  async login(payload: LoginRequest): Promise<AuthResponse> {
    const res = await apiClient.post<AuthResponse>('/auth/login', payload, { skipAuth: true });
    tokenStorage.setTokens(res.accessToken, res.refreshToken);
    tokenStorage.setStoredUser(res.user);
    return res;
  },

  async registerCustomer(payload: CustomerRegisterRequest): Promise<{ verificationRequired: boolean }> {
    return apiClient.post('/auth/register/customer', payload, { skipAuth: true });
  },

  async verifyOtp(payload: VerifyOtpRequest): Promise<AuthResponse> {
    const res = await apiClient.post<AuthResponse>('/auth/verify-otp', payload, { skipAuth: true });
    tokenStorage.setTokens(res.accessToken, res.refreshToken);
    tokenStorage.setStoredUser(res.user);
    return res;
  },

  async registerPartner(payload: FormData | Record<string, unknown>): Promise<PartnerCompany> {
    return apiClient.post('/auth/register/partner', payload, { skipAuth: true });
  },

  async getWhatsAppLink(target: 'company' | 'quotation' | 'order', id: string): Promise<{ whatsAppLink: string | null }> {
    return apiClient.get<{ whatsAppLink: string | null }>(`/whatsapp/${target}/${id}`);
  },

  async forgotPassword(email: string): Promise<void> {
    await apiClient.post('/auth/forgot-password', { email }, { skipAuth: true });
  },

  async resetPassword(payload: { email: string; token: string; newPassword: string }): Promise<void> {
    await apiClient.post('/auth/reset-password', payload, { skipAuth: true });
  },

  async getCurrentUser(): Promise<UserAccount> {
    const user = await apiClient.get<UserAccount>('/auth/me');
    tokenStorage.setStoredUser(user);
    return user;
  },

  async updateProfile(patch: Partial<UserAccount>): Promise<UserAccount> {
    const updated = await apiClient.put<UserAccount>('/auth/profile', patch);
    tokenStorage.setStoredUser(updated);
    return updated;
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await apiClient.post('/auth/change-password', { currentPassword, newPassword });
  },

  logout() {
    tokenStorage.clear();
  },
};
