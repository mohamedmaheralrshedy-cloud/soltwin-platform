import { apiClient } from './apiClient';
import {
  ComplaintCategory,
  ComplaintItem,
  ComplaintStatus,
  MaintenancePriority,
  MaintenanceRequest,
  NotificationItem,
  PaymentMethodType,
  PaymentPurpose,
  PaymentRecord,
  ProblemCategory,
  SubscriptionPlanType,
  Technician,
} from '../types/domain';

export const maintenancePaymentService = {
  // Maintenance & Technicians
  getMaintenanceRequests: () => apiClient.get<MaintenanceRequest[]>('/maintenance-requests'),
  getTechnicians: () => apiClient.get<Technician[]>('/technicians'),
  submitMaintenanceRequest: (payload: {
    systemId: string;
    category: ProblemCategory;
    priority: MaintenancePriority;
    title: string;
    description: string;
    isWarrantyClaim?: boolean;
  }) => apiClient.post<MaintenanceRequest>('/maintenance-requests', payload),
  sendMaintenanceQuote: (requestId: string, amountEgp: number) =>
    apiClient.post<MaintenanceRequest>(`/maintenance-requests/${requestId}/quote`, { amountEgp }),
  respondMaintenanceQuotation: (requestId: string, approve: boolean) =>
    apiClient.patch<MaintenanceRequest>(`/maintenance-requests/${requestId}/respond-quote`, {
      approve,
    }),
  scheduleMaintenanceVisit: (
    requestId: string,
    payload: { technicianId: string; scheduledDate: string; timeWindow: string }
  ) => apiClient.post<MaintenanceRequest>(`/maintenance-requests/${requestId}/schedule`, payload),
  completeMaintenanceVisit: (requestId: string) =>
    apiClient.patch<MaintenanceRequest>(`/maintenance-requests/${requestId}/complete`),

  // Payments
  getPayments: () => apiClient.get<PaymentRecord[]>('/payments'),
  getPaymentDetail: (txRef: string) => apiClient.get<PaymentRecord>(`/payments/${txRef}`),
  initiatePayment: (payload: {
    purpose: PaymentPurpose;
    orderId?: string;
    maintenanceId?: string;
    subscriptionPlan?: SubscriptionPlanType;
    milestoneId?: string;
    amountEgp: number;
    methodType: PaymentMethodType;
    channelLabel: string;
  }) => apiClient.post<PaymentRecord>('/payments/initiate', payload),
  requestRefund: (paymentId: string) =>
    apiClient.post<PaymentRecord>(`/payments/${paymentId}/refund`),

  // Notifications
  getNotifications: () => apiClient.get<NotificationItem[]>('/notifications'),
  markNotificationRead: (id: string) => apiClient.patch(`/notifications/${id}/read`),
  markAllNotificationsRead: () => apiClient.patch('/notifications/read-all'),

  // Complaints
  getComplaints: () => apiClient.get<ComplaintItem[]>('/complaints'),
  submitComplaint: (payload: {
    category: ComplaintCategory;
    targetType: ComplaintItem['targetType'];
    targetName: string;
    subject: string;
    description: string;
  }) => apiClient.post<ComplaintItem>('/complaints', payload),
  updateComplaintStatus: (id: string, status: ComplaintStatus, resolutionNote?: string) =>
    apiClient.patch<ComplaintItem>(`/complaints/${id}`, { status, resolutionNote }),
};
