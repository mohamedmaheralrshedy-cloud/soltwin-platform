import { apiClient } from './apiClient';
import {
  DeliveryStatus,
  MonitoringConfiguration,
  Order,
  OrderStatus,
  PartnerCompany,
  SolarProduct,
  SystemQuotation,
  UsagePurpose,
} from '../types/domain';

export interface CompleteSystemRequestPayload {
  companyIds: string[];
  quotationType: SystemQuotation['quotationType'];
  siteLabel: string;
  governorate: string;
  address: string;
  usagePurpose: UsagePurpose;
  targetKwh: number;
  monthlyBillEgp: number;
  areaM2: number;
  panelsCount: number;
  stringsCount: number;
  monitoringConfig: MonitoringConfiguration;
  notes?: string;
}

export interface DirectOrderPayload {
  items: { productId: string; quantity: number }[];
  deliveryAddress: string;
  notes?: string;
}

export const marketplaceService = {
  getCompanies: () => apiClient.get<PartnerCompany[]>('/companies'),
  getCompanyProducts: (companyId: string) =>
    apiClient.get<SolarProduct[]>(`/companies/${companyId}/products`),
  updateCompanyProfile: (companyId: string, patch: Partial<PartnerCompany>) =>
    apiClient.put<PartnerCompany>(`/companies/${companyId}`, patch),

  getProducts: () => apiClient.get<SolarProduct[]>('/products'),
  createProduct: (product: Omit<SolarProduct, 'id'>) =>
    apiClient.post<SolarProduct>('/products', product),
  updateProduct: (productId: string, patch: Partial<SolarProduct>) =>
    apiClient.put<SolarProduct>(`/products/${productId}`, patch),

  getOrders: () => apiClient.get<Order[]>('/orders'),
  placeDirectOrder: (payload: DirectOrderPayload) =>
    apiClient.post<Order>('/orders/direct', payload),
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string) =>
    apiClient.patch<Order>(`/orders/${orderId}/status`, { status, note }),
  updateOrderDelivery: (orderId: string, deliveryStatus: DeliveryStatus) =>
    apiClient.patch<Order>(`/orders/${orderId}/delivery`, { deliveryStatus }),

  getQuotations: () => apiClient.get<SystemQuotation[]>('/quotations'),
  submitSystemRequest: (payload: CompleteSystemRequestPayload) =>
    apiClient.post<{ quotations: SystemQuotation[]; orders: Order[] }>('/system-requests', payload),
  sendOrderQuotation: (
    orderId: string,
    payload: { totalEgp: number; milestones: Order['milestones'] }
  ) => apiClient.post<Order>(`/orders/${orderId}/quotations`, payload),
  acceptQuotation: (quotationId: string) =>
    apiClient.post<Order>(`/quotations/${quotationId}/accept`),
  submitCounterOffer: (quotationId: string, note: string) =>
    apiClient.post<SystemQuotation>(`/quotations/${quotationId}/counter-offer`, { note }),
  requestNewQuote: (quotationId: string) =>
    apiClient.post<SystemQuotation>(`/quotations/${quotationId}/re-request`),
};
