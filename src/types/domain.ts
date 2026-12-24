// ============================================================================
// SolTwin Smart Solar Energy Management Platform — Domain Types & Enums
// Aligned 1:1 with Backend System Enumerations Reference (33 Entities) & SRS
// ============================================================================

export type UserStatus = 'Active' | 'Suspended' | 'Banned';
export type UserType = 'Customer' | 'PlatformAdmin' | 'CompanyUser';
export type AdminRole = 'SuperAdmin' | 'SupportAdmin' | 'FinancialAdmin';
export type CompanyUserRole = 'CompanyOwner' | 'Technician';

export type TechnicianSpecialization = 'Installation' | 'Maintenance';

export type SiteType =
  | 'ResidentialHome'
  | 'CommercialBuilding'
  | 'IndustrialFactory'
  | 'AgriculturalFarm';

export type PartnerCompanyStatus =
  | 'Pending'
  | 'Active'
  | 'Suspended'
  | 'Banned'
  | 'Rejected'
  | 'Warned';

export type CompanyType = 'SolarEnergy' | 'MonitoringHardware';

export type DocumentType =
  | 'CommercialRegister'
  | 'TaxCard'
  | 'AccreditationCertificate'
  | 'OtherLegalDocument';

export type ProductCategory =
  | 'SolarPanel'
  | 'Inverter'
  | 'Battery'
  | 'String'
  | 'Sensor'
  | 'ESP'
  | 'Camera';

export type StockStatus = 'InStock' | 'OutOfStock' | 'OnRequest';
export type ProductStatus = 'PendingReview' | 'Active' | 'HiddenByAdmin' | 'Deactivated';

export type OrderStatus =
  | 'PendingPartnerConfirmation'
  | 'PricedAwaitingCustomerApproval'
  | 'PendingCompanyPricing'
  | 'ConfirmedAwaitingSurvey'
  | 'TechnicalSurveyCompleted'
  | 'PreparingEquipment'
  | 'EquipmentDispatched'
  | 'InstallationInProgress'
  | 'ElectricalTesting'
  | 'InstalledPendingHandover'
  | 'CompletedAndHandedOver'
  | 'RejectedByPartner'
  | 'Cancelled';

export type OrderType = 'CompleteSystem' | 'IndividualProducts';
export type PaymentStatus = 'Unpaid' | 'PartiallyPaid' | 'Paid' | 'Refunded';

export type UsagePurpose = 'Residential' | 'Farm' | 'Station' | 'Commercial';
export type MonitoringConfiguration = 'PerPanel' | 'PerString';

export type SystemType = 'OnGrid' | 'OffGrid' | 'Hybrid' | 'SolarPumping';
export type OperationalStatus =
  | 'PendingCommissioning'
  | 'OnlineNormal'
  | 'WarningAlert'
  | 'CriticalFault'
  | 'Offline'
  | 'UnderMaintenance';

export type ConnectionStatus = 'Online' | 'Offline' | 'HardwareFault';
export type MonitoredUnitType = 'SinglePanel' | 'String';

export type CameraStatus =
  | 'Operational'
  | 'InitializationFailed'
  | 'CaptureFailed'
  | 'Disconnected';

export type AnalysisStatus = 'Pending' | 'Completed' | 'Failed';
export type ClassificationLabel = 'Clean' | 'Dusty' | 'PhysicalDamage' | 'BirdDrop';

export type AlertSeverity = 'Warning' | 'CriticalFault';
export type AlertCategory =
  | 'AbnormalPowerDrop'
  | 'SensorOverheating'
  | 'DustAccumulation'
  | 'PanelSurfaceDamage'
  | 'DeviceOffline'
  | 'HardwareOrSensorFault'
  | 'BirdDrop';
export type AlertStatus = 'New' | 'Seen' | 'Dismissed' | 'Resolved';

export type MaintenancePriority = 'Low' | 'Medium' | 'High' | 'Urgent';
export type ProblemCategory =
  | 'Dust'
  | 'PanelDamage'
  | 'Wiring'
  | 'Inverter'
  | 'Shading'
  | 'SensorFault'
  | 'Other';
export type MaintenanceSeverity = 'Low' | 'Medium' | 'High' | 'Critical';
export type MaintenanceStatus =
  | 'New'
  | 'UnderReview'
  | 'NeedMoreInfo'
  | 'AccessRequested'
  | 'Diagnosed'
  | 'QuotationSent'
  | 'Approved'
  | 'Scheduled'
  | 'InProgress'
  | 'Completed'
  | 'Closed'
  | 'Cancelled'
  | 'Declined';

export type MaintenanceQuotationStatus =
  | 'Sent'
  | 'Approved'
  | 'Rejected'
  | 'Expired'
  | 'Replaced';

export type MaintenanceVisitStatus =
  | 'Scheduled'
  | 'InProgress'
  | 'Completed'
  | 'NotCompleted'
  | 'Cancelled';
export type VisitPhotoStage = 'Before' | 'After';

export type DataAccessStatus =
  | 'Pending'
  | 'Approved'
  | 'Rejected'
  | 'Expired'
  | 'Revoked';

export type DataAccessScopeFlag = 'SensorReadings' | 'PanelImages' | 'AiReports';

export type ComplaintCategory =
  | 'OrderIssue'
  | 'InstallationDelay'
  | 'MaintenanceService'
  | 'TechnicalIssue'
  | 'Other';
export type ComplaintStatus = 'New' | 'InProgress' | 'Escalated' | 'Resolved' | 'Closed';
export type ComplainantType = 'Company' | 'Customer';
export type TargetType = 'Customer' | 'Company' | 'Platform';

export type CompanyInvoiceStatus = 'Draft' | 'Issued' | 'Paid' | 'Overdue' | 'Cancelled';
export type SubscriptionPlanType = 'Monthly' | 'Annual';
export type SubscriptionStatus =
  | 'PendingActivation'
  | 'Active'
  | 'Expired'
  | 'Cancelled'
  | 'Suspended';

export type PaymentPurpose =
  | 'OrderPayment'
  | 'MonitoringSubscription'
  | 'MaintenanceService'
  | 'CompanyInvoiceSettlement';
export type PaymentStage = 'FullPayment' | 'Deposit' | 'RemainingBalance' | 'Installment';
export type PaymentEntityStatus =
  | 'Pending'
  | 'PartiallyRefunded'
  | 'Succeeded'
  | 'Failed'
  | 'Refunded'
  | 'Cancelled';
export type PaymentMethodType = 'Online' | 'Manual';
export type PaymentTransactionStatus =
  | 'Initiated'
  | 'Pending'
  | 'AwaitingVerification'
  | 'Succeeded'
  | 'Failed'
  | 'Rejected'
  | 'Expired'
  | 'Cancelled';
export type PaymentRefundStatus =
  | 'Requested'
  | 'Approved'
  | 'Processed'
  | 'Rejected'
  | 'Failed';

export type NotificationType =
  | 'OrderUpdate'
  | 'MaintenanceUpdate'
  | 'SystemAlert'
  | 'DataAccessRequest'
  | 'ComplaintUpdate'
  | 'PaymentUpdate'
  | 'CompanyApproval'
  | 'SubscriptionUpdate'
  | 'General'
  | 'QuotationUpdate'
  | 'DeliveryUpdate';

export type SystemQuotationStatus =
  | 'PendingPricing'
  | 'Sent'
  | 'Approved'
  | 'Rejected'
  | 'Expired'
  | 'Cancelled';
export type QuotationType = 'CompleteSolarSystem' | 'CompleteMonitoringSystem';

export type DeliveryMethod = 'CompanyDelivery' | 'ThirdPartyProvider' | 'CustomerPickup';
export type DeliveryStatus =
  | 'PendingArrangement'
  | 'Preparing'
  | 'Shipped'
  | 'OutForDelivery'
  | 'Delayed'
  | 'Delivered'
  | 'FailedAttempt'
  | 'Cancelled';

export type AccessedDataType = 'SensorReadings' | 'PanelImages' | 'AiReports';
export type AuditActionType =
  | 'Create'
  | 'Update'
  | 'Delete'
  | 'StatusChange'
  | 'Login'
  | 'Export';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  whatsAppNumber?: string | null;
  whatsAppLink?: string | null;
  userType: UserType;
  adminRole?: AdminRole;
  companyUserRole?: CompanyUserRole;
  companyId?: string;
  status: UserStatus;
  governorate?: string;
  siteType?: SiteType;
  siteAddress?: string;
  memberSince?: string;
  avatarInitials: string;
  avatarUrl?: string;
}

export interface CompanyDocument {
  id: string;
  type: DocumentType;
  documentNumber: string;
  verified: boolean;
  expiryDate?: string;
}

export interface PartnerCompany {
  id: string;
  name: string;
  initials: string;
  logoUrl?: string;
  companyType: CompanyType;
  status: PartnerCompanyStatus;
  governorate: string;
  serviceGovernorates: string;
  establishedYear: number;
  rating: number;
  projectsCount: number;
  activeOrdersCount: number;
  slaScore: number;
  hotline: string;
  whatsAppNumber?: string | null;
  whatsAppLink?: string | null;
  description: string;
  featured?: boolean;
  commissionRate: number;
  settlementBank?: string;
  iban?: string;
  documents: CompanyDocument[];
  submittedAt?: string;
  statusNote?: string;
  statusUpdatedAt?: string;
  defaultQuoteValidityDays: number;
  urgentMaintenanceSlaHours: number;
  autoNotifyAlerts: boolean;
  acceptIndividualCartOrders: boolean;
}

export interface SolarProduct {
  id: string;
  sku: string;
  companyId: string;
  companyName: string;
  name: string;
  brand: string;
  category: ProductCategory;
  capacityOrSpec: string;
  warrantyYears?: number;
  priceEgp: number;
  stockStatus: StockStatus;
  stockQty?: number;
  status: ProductStatus;
  flagReason?: string;
  description: string;
  specs: Record<string, string>;
  imageUrl?: string;
}

export interface CartItem {
  productId: string;
  companyId: string;
  companyName: string;
  name: string;
  sku: string;
  subtitle: string;
  unitPriceEgp: number;
  quantity: number;
  imageUrl?: string;
}

export interface PaymentMilestone {
  id: string;
  title: string;
  percentage: number;
  amountEgp: number;
  dueDate: string;
  status: 'Paid' | 'Due' | 'Upcoming';
}

export interface OrderActivity {
  id: string;
  label: string;
  timestamp: string;
  actor: string;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerGovernorate: string;
  companyId: string;
  companyName: string;
  companyWhatsAppNumber?: string | null;
  companyWhatsAppLink?: string | null;
  customerWhatsAppLink?: string | null;
  orderType: OrderType;
  systemCapacityKw?: number;
  siteLabel: string;
  siteAddress: string;
  siteType: SiteType;
  usagePurpose: UsagePurpose;
  gpsCoords?: string;
  targetEnergyKwhYear?: number;
  avgMonthlyBillEgp?: number;
  availableAreaM2?: number;
  monitoringConfig?: MonitoringConfiguration;
  panelsCount?: number;
  stringsSummary?: string;
  customerNotes?: string;
  totalEgp: number | null;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  waitingDuration: string;
  createdAt: string;
  deliveryMethod?: DeliveryMethod;
  deliveryStatus?: DeliveryStatus;
  milestones: PaymentMilestone[];
  activities: OrderActivity[];
}

export interface SystemQuotation {
  id: string;
  requestGroupId: string;
  systemTitle: string;
  systemSubtitle: string;
  quotationType: QuotationType;
  companyId: string;
  companyName: string;
  companyWhatsAppNumber?: string | null;
  companyWhatsAppLink?: string | null;
  companySpecialty: string;
  companyRating: number;
  responseTimeLabel: string;
  totalEgp: number | null;
  lineItemSummary: string;
  milestonesSummary: string;
  validityDate: string | null;
  status: SystemQuotationStatus;
  declineReason?: string;
  counterOfferNote?: string;
  milestones?: PaymentMilestone[];
}

export interface InstalledHardwareItem {
  id: string;
  name: string;
  details: string;
  badgeText: string;
}

export interface TelemetryPoint {
  time: string;
  powerKw: number;
  voltageV: number;
  currentA: number;
  panelTempC: number;
  ambientTempC: number;
}

export interface Esp32Device {
  id: string;
  serialNumber: string;
  systemId: string;
  locationLabel: string;
  monitoredUnitType: MonitoredUnitType;
  connectionStatus: ConnectionStatus;
  firmwareVersion: string;
  lastSync: string;
}

export interface CameraDevice {
  id: string;
  name?: string;
  serialNumber: string;
  systemId: string;
  linkedEsp32Serial?: string;
  locationLabel: string;
  connectionStatus: ConnectionStatus;
  cameraStatus: CameraStatus;
  lastCapture: string;
  imageUrl?: string;
}

export interface PanelImageAnalysis {
  id: string;
  systemId: string;
  cameraSerial: string;
  capturedAt: string;
  analysisStatus: AnalysisStatus;
  classificationLabel: ClassificationLabel;
  confidence: number;
  summary: string;
}

export interface SolarSystem {
  id: string;
  customerId: string;
  customerName: string;
  title: string;
  siteAddress: string;
  governorate: string;
  systemType: SystemType;
  capacityKw: number;
  operationalStatus: OperationalStatus;
  uptimePercent: number;
  commissionedDate: string;
  totalPanels: number;
  arrayLayout: string;
  batteryBankKwh: number;
  lifetimeYieldKwh: number;
  solarPartnerId: string;
  solarPartnerName: string;
  iotPartnerId?: string;
  iotPartnerName?: string;
  subscriptionPlan?: SubscriptionPlanType;
  subscriptionStatus?: SubscriptionStatus;
  hasAdvancedAiReportAccess: boolean;
  dcPowerKw: number;
  dcVoltageV: number;
  dcCurrentA: number;
  panelTempC: number;
  ambientTempC: number;
  batterySocPercent: number;
  batteryChargeRateKw: number;
  hardwareItems: InstalledHardwareItem[];
  telemetryCurve: TelemetryPoint[];
  latestImageAnalysis: PanelImageAnalysis;
  predictedTomorrowKwh: number;
  predictedMonthlyKwh: number;
  predictionConfidence: number;
}

export interface MaintenanceRequest {
  id: string;
  systemId: string;
  customerId: string;
  customerName: string;
  companyId: string;
  companyName: string;
  category: ProblemCategory;
  priority: MaintenancePriority;
  severity: MaintenanceSeverity;
  status: MaintenanceStatus;
  title: string;
  description: string;
  quotationEgp?: number;
  quotationStatus?: MaintenanceQuotationStatus;
  assignedTechnicianId?: string;
  assignedTechnicianName?: string;
  scheduledDate?: string;
  timeWindow?: string;
  visitStatus?: MaintenanceVisitStatus;
  isWarrantyClaim?: boolean;
  createdAt: string;
}

export interface Technician {
  id: string;
  companyId: string;
  name: string;
  specialization: TechnicianSpecialization;
  serviceAreas: string;
  phone: string;
  assignedJobsCount: number;
}

export interface DataAccessRequest {
  id: string;
  customerId: string;
  customerName: string;
  systemId: string;
  systemLocation: string;
  companyId: string;
  companyName: string;
  maintenanceRef?: string;
  scopes: DataAccessScopeFlag[];
  durationLabel: string;
  expiresAt?: string;
  status: DataAccessStatus;
  requestedAt: string;
}

export interface PaymentTimelineStep {
  status: PaymentTransactionStatus;
  timestamp: string;
  description: string;
}

export interface PaymentRecord {
  id: string;
  transactionRef: string;
  orderOrTargetRef: string;
  purpose: PaymentPurpose;
  paymentStage: PaymentStage;
  milestoneLabel?: string;
  partnerName: string;
  amountEgp: number;
  methodType: PaymentMethodType;
  channelLabel: string;
  status: PaymentEntityStatus;
  dateLabel: string;
  timeline: PaymentTimelineStep[];
  refundStatus?: PaymentRefundStatus;
}

export interface NotificationItem {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  badgeText?: string;
  badgeTone?: 'amber' | 'green' | 'rust' | 'neutral';
  actionLabel?: string;
  actionRoute?: string;
}

export interface ComplaintItem {
  id: string;
  complainantType: ComplainantType;
  complainantName: string;
  targetType: TargetType;
  targetName: string;
  category: ComplaintCategory;
  status: ComplaintStatus;
  subject: string;
  description: string;
  assignedAdmin?: string;
  resolutionNote?: string;
  createdAt: string;
}

export interface CompanyCommissionRow {
  companyId: string;
  companyName: string;
  companyType: CompanyType;
  completedOrders: number;
  grossSalesEgp: number;
  ratePercent: number;
  invoiceStatus: CompanyInvoiceStatus;
  settlementStatus: 'Settled' | 'Pending';
  invoiceRef: string;
}

export interface AuditLogEntry {
  id: string;
  kind: 'DataAccess' | 'System';
  actor: string;
  action: string;
  target: string;
  details: string;
  timestamp: string;
}
