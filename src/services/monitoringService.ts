import { apiClient } from './apiClient';
import {
  CameraDevice,
  DataAccessRequest,
  DataAccessScopeFlag,
  Esp32Device,
  PanelImageAnalysis,
  SolarSystem,
  SubscriptionPlanType,
  TelemetryPoint,
} from '../types/domain';

export const monitoringService = {
  getSolarSystems: () => apiClient.get<SolarSystem[]>('/solar-systems'),
  getTelemetryCurve: (systemId: string, period: 'daily' | 'weekly' | 'monthly') =>
    apiClient.get<TelemetryPoint[]>(`/solar-systems/${systemId}/telemetry?period=${period}`),
  getLatestImageAnalysis: (systemId: string) =>
    apiClient.get<PanelImageAnalysis>(`/solar-systems/${systemId}/ai-images/latest`),
  getEnergyPrediction: (systemId: string) =>
    apiClient.get<{ predictedTomorrowKwh: number; predictedMonthlyKwh: number; confidence: number }>(
      `/solar-systems/${systemId}/ai-predictions`
    ),

  subscribeMonitoring: (systemId: string, planType: SubscriptionPlanType) =>
    apiClient.post(`/solar-systems/${systemId}/subscriptions`, { planType }),
  unlockAdvancedAiReport: (systemId: string) =>
    apiClient.post(`/solar-systems/${systemId}/advanced-ai-reports/unlock`),

  getDataAccessRequests: () => apiClient.get<DataAccessRequest[]>('/data-access-requests'),
  createDataAccessRequest: (payload: {
    systemId: string;
    maintenanceRef?: string;
    scopes: DataAccessScopeFlag[];
    durationLabel: string;
  }) => apiClient.post<DataAccessRequest>('/data-access-requests', payload),
  respondDataAccessRequest: (
    requestId: string,
    status: 'Approved' | 'Rejected' | 'Revoked'
  ) => apiClient.patch<DataAccessRequest>(`/data-access-requests/${requestId}/respond`, { status }),

  getAssignedDevices: () =>
    apiClient.get<{ esp32Devices: Esp32Device[]; cameraDevices: CameraDevice[] }>(
      '/admin/devices'
    ),
  assignDevice: (payload: {
    deviceKind: 'ESP32' | 'Camera';
    serialNumber: string;
    systemId: string;
    locationLabel: string;
    linkedEsp32Serial?: string;
  }) => apiClient.post('/admin/devices/assign', payload),
  activateSystemMonitoring: (systemId: string) =>
    apiClient.post(`/admin/systems/${systemId}/activate-monitoring`),
};
