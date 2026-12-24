import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  DEMO_USERS,
  INITIAL_AUDIT_LOGS,
  INITIAL_CAMERA_DEVICES,
  INITIAL_CART,
  INITIAL_COMMISSIONS,
  INITIAL_COMPANIES,
  INITIAL_COMPLAINTS,
  INITIAL_DATA_ACCESS_REQUESTS,
  INITIAL_ESP32_DEVICES,
  INITIAL_MAINTENANCE_REQUESTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_PAYMENTS,
  INITIAL_PRODUCTS,
  INITIAL_QUOTATIONS,
  INITIAL_SOLAR_SYSTEMS,
  INITIAL_TECHNICIANS,
} from '../data/mockData';
import { Language, translations } from '../i18n/translations';
import { normalizeWhatsAppDigits } from '../utils/whatsapp';
import { ApiError, tokenStorage, USE_MOCK_API } from '../services/apiClient';
import { authService } from '../services/authService';
import { marketplaceService } from '../services/marketplaceService';
import { monitoringService } from '../services/monitoringService';
import { maintenancePaymentService } from '../services/maintenancePaymentService';
import { adminService } from '../services/adminService';
import {
  AdminRole,
  AuditLogEntry,
  CameraDevice,
  CartItem,
  CompanyCommissionRow,
  CompanyType,
  ComplaintCategory,
  ComplaintItem,
  ComplaintStatus,
  DataAccessRequest,
  DataAccessScopeFlag,
  DeliveryStatus,
  Esp32Device,
  MaintenancePriority,
  MaintenanceRequest,
  NotificationItem,
  Order,
  OrderStatus,
  PartnerCompany,
  PartnerCompanyStatus,
  PaymentMethodType,
  PaymentPurpose,
  PaymentRecord,
  PaymentTransactionStatus,
  ProblemCategory,
  ProductStatus,
  SolarProduct,
  SolarSystem,
  SubscriptionPlanType,
  SystemQuotation,
  Technician,
  UserAccount,
  UserStatus,
} from '../types/domain';

export interface ToastMessage {
  id: string;
  title: string;
  tone: 'success' | 'warning' | 'error' | 'info';
}

interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (key: string) => string;
  isLoadingData: boolean;
  isMockMode: boolean;

  currentUser: UserAccount | null;
  users: UserAccount[];
  loginByCredentials: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; user?: UserAccount; error?: string }>;
  switchDemoUser: (userId: string) => UserAccount | undefined;
  logout: () => void;
  registerCustomer: (data: {
    name: string;
    email: string;
    phone: string;
    whatsAppNumber: string | null;
    governorate: string;
    siteType: UserAccount['siteType'];
    password?: string;
  }) => Promise<UserAccount>;
  updateCustomerProfile: (patch: Partial<UserAccount>) => Promise<void>;
  updateUserStatus: (userId: string, status: UserStatus) => Promise<void>;

  partnerCompany: PartnerCompany;
  switchPartnerCompanyType: (type: CompanyType) => void;
  switchAdminRole: (role: AdminRole) => void;

  companies: PartnerCompany[];
  registerPartnerCompany: (
    company: Omit<
      PartnerCompany,
      | 'id'
      | 'initials'
      | 'rating'
      | 'projectsCount'
      | 'activeOrdersCount'
      | 'slaScore'
      | 'commissionRate'
      | 'defaultQuoteValidityDays'
      | 'urgentMaintenanceSlaHours'
      | 'autoNotifyAlerts'
      | 'acceptIndividualCartOrders'
    >
  ) => Promise<void>;
  registerPartnerTechnician: (payload: {
    name: string;
    phone: string;
    whatsAppNumber: string | null;
    email: string;
    companyId: string;
    governorate: string;
    specialization: Technician['specialization'];
    serviceAreas: string;
    password?: string;
  }) => Promise<UserAccount>;
  updateCompanyProfile: (companyId: string, patch: Partial<PartnerCompany>) => Promise<void>;
  updateCompanyGovernanceStatus: (
    companyId: string,
    status: PartnerCompanyStatus,
    note: string
  ) => Promise<void>;

  products: SolarProduct[];
  addProduct: (product: Omit<SolarProduct, 'id'>) => Promise<void>;
  updateProduct: (productId: string, patch: Partial<SolarProduct>) => Promise<void>;
  moderateProduct: (
    productId: string,
    status: ProductStatus,
    flagReason?: string
  ) => Promise<void>;

  cart: CartItem[];
  addToCart: (product: SolarProduct, qty?: number) => void;
  updateCartQty: (productId: string, delta: number) => void;
  removeFromCart: (productId: string) => void;
  placeCartOrder: (address: string, notes: string) => Promise<Order>;

  orders: Order[];
  updateOrderStatus: (
    orderId: string,
    status: OrderStatus,
    actor: string,
    note?: string
  ) => Promise<void>;
  updateOrderDelivery: (
    orderId: string,
    deliveryStatus: DeliveryStatus,
    actor: string
  ) => Promise<void>;
  sendOrderQuotation: (
    orderId: string,
    totalEgp: number,
    milestones: Order['milestones'],
    actor: string
  ) => Promise<void>;

  quotations: SystemQuotation[];
  submitCompleteSystemRequest: (payload: {
    companyIds: string[];
    quotationType: SystemQuotation['quotationType'];
    siteLabel: string;
    governorate: string;
    address: string;
    usagePurpose: Order['usagePurpose'];
    targetKwh: number;
    monthlyBillEgp: number;
    areaM2: number;
    panelsCount: number;
    stringsCount: number;
    monitoringConfig: NonNullable<Order['monitoringConfig']>;
    notes?: string;
  }) => Promise<void>;
  acceptQuotation: (quotationId: string) => Promise<Order | null>;
  submitCounterOffer: (quotationId: string, note: string) => Promise<void>;
  requestNewQuote: (quotationId: string) => Promise<void>;

  solarSystems: SolarSystem[];
  subscribeMonitoring: (systemId: string, plan: SubscriptionPlanType) => Promise<void>;
  unlockAdvancedAiReport: (systemId: string) => Promise<void>;

  esp32Devices: Esp32Device[];
  cameraDevices: CameraDevice[];
  cycleCameraStatus: (cameraId: string) => void;
  assignDeviceToSystem: (payload: {
    deviceKind: 'ESP32' | 'Camera';
    serialNumber: string;
    systemId: string;
    locationLabel: string;
    linkedEsp32Serial?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  activateSystemMonitoring: (systemId: string) => Promise<void>;

  maintenanceRequests: MaintenanceRequest[];
  submitMaintenanceRequest: (payload: {
    systemId: string;
    category: ProblemCategory;
    priority: MaintenancePriority;
    title: string;
    description: string;
    isWarrantyClaim?: boolean;
  }) => Promise<void>;
  respondMaintenanceQuotation: (requestId: string, approve: boolean) => Promise<void>;
  sendMaintenanceQuote: (requestId: string, amountEgp: number) => Promise<void>;
  scheduleMaintenanceVisit: (
    requestId: string,
    technicianId: string,
    date: string,
    timeWindow: string
  ) => Promise<void>;
  completeMaintenanceVisit: (requestId: string) => Promise<void>;

  technicians: Technician[];
  addTechnician: (payload: Omit<Technician, 'id' | 'assignedJobsCount'>) => Promise<void>;

  dataAccessRequests: DataAccessRequest[];
  respondDataAccessRequest: (
    requestId: string,
    status: 'Approved' | 'Rejected' | 'Revoked'
  ) => Promise<void>;
  createDataAccessRequest: (payload: {
    systemId: string;
    maintenanceRef?: string;
    scopes: DataAccessScopeFlag[];
    durationLabel: string;
  }) => Promise<void>;
  logDataAccessView: (
    systemId: string,
    dataType: 'SensorReadings' | 'PanelImages' | 'AiReports'
  ) => void;

  payments: PaymentRecord[];
  activeCheckoutTarget: {
    purpose: PaymentPurpose;
    orderId?: string;
    subscriptionPlan?: SubscriptionPlanType;
    maintenanceId?: string;
    title: string;
    partnerName: string;
    amountEgp: number;
    milestoneId?: string;
    milestoneLabel?: string;
  } | null;
  setActiveCheckoutTarget: React.Dispatch<
    React.SetStateAction<AppContextValue['activeCheckoutTarget']>
  >;
  lastPaymentResultState: PaymentTransactionStatus;
  setLastPaymentResultState: React.Dispatch<React.SetStateAction<PaymentTransactionStatus>>;
  lastPaymentRecord: PaymentRecord | null;
  processPayment: (methodType: PaymentMethodType, channelLabel: string) => Promise<PaymentRecord>;
  requestPaymentRefund: (paymentId: string) => Promise<void>;

  notifications: NotificationItem[];
  markAllNotificationsRead: () => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;

  complaints: ComplaintItem[];
  submitComplaint: (payload: {
    category: ComplaintCategory;
    targetType: ComplaintItem['targetType'];
    targetName: string;
    subject: string;
    description: string;
  }) => Promise<void>;
  updateComplaintStatus: (
    id: string,
    status: ComplaintStatus,
    resolutionNote?: string
  ) => Promise<void>;

  commissions: CompanyCommissionRow[];
  markCommissionSettled: (companyId: string) => Promise<void>;
  generateSettlementBatch: () => Promise<void>;

  auditLogs: AuditLogEntry[];
  toasts: ToastMessage[];
  pushToast: (title: string, tone?: ToastMessage['tone']) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const CART_STORAGE_KEY = 'soltwin_cart_items';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');
  const [isLoadingData, setIsLoadingData] = useState(false);

  const [users, setUsers] = useState<UserAccount[]>(USE_MOCK_API ? DEMO_USERS : []);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    const stored = tokenStorage.getStoredUser<UserAccount>();
    if (
      USE_MOCK_API &&
      stored &&
      stored.id === 'USR-CUS-8841' &&
      stored.name === 'Nadia Mansour'
    ) {
      tokenStorage.setStoredUser(DEMO_USERS[0]);
      return DEMO_USERS[0];
    }
    return stored;
  });

  const [companies, setCompanies] = useState<PartnerCompany[]>(
    USE_MOCK_API ? INITIAL_COMPANIES : []
  );
  const [products, setProducts] = useState<SolarProduct[]>(
    USE_MOCK_API ? INITIAL_PRODUCTS : []
  );
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as CartItem[];
    } catch {
      // ignore storage errors
    }
    return USE_MOCK_API ? INITIAL_CART : [];
  });
  const [orders, setOrders] = useState<Order[]>(USE_MOCK_API ? INITIAL_ORDERS : []);
  const [quotations, setQuotations] = useState<SystemQuotation[]>(
    USE_MOCK_API ? INITIAL_QUOTATIONS : []
  );
  const [solarSystems, setSolarSystems] = useState<SolarSystem[]>(
    USE_MOCK_API ? INITIAL_SOLAR_SYSTEMS : []
  );
  const [esp32Devices, setEsp32Devices] = useState<Esp32Device[]>(
    USE_MOCK_API ? INITIAL_ESP32_DEVICES : []
  );
  const [cameraDevices, setCameraDevices] = useState<CameraDevice[]>(
    USE_MOCK_API ? INITIAL_CAMERA_DEVICES : []
  );
  const [maintenanceRequests, setMaintenanceRequests] = useState<MaintenanceRequest[]>(
    USE_MOCK_API ? INITIAL_MAINTENANCE_REQUESTS : []
  );
  const [technicians, setTechnicians] = useState<Technician[]>(
    USE_MOCK_API ? INITIAL_TECHNICIANS : []
  );
  const [dataAccessRequests, setDataAccessRequests] = useState<DataAccessRequest[]>(
    USE_MOCK_API ? INITIAL_DATA_ACCESS_REQUESTS : []
  );
  const [payments, setPayments] = useState<PaymentRecord[]>(
    USE_MOCK_API ? INITIAL_PAYMENTS : []
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    USE_MOCK_API ? INITIAL_NOTIFICATIONS : []
  );
  const [complaints, setComplaints] = useState<ComplaintItem[]>(
    USE_MOCK_API ? INITIAL_COMPLAINTS : []
  );
  const [commissions, setCommissions] = useState<CompanyCommissionRow[]>(
    USE_MOCK_API ? INITIAL_COMMISSIONS : []
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(
    USE_MOCK_API ? INITIAL_AUDIT_LOGS : []
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [activeCheckoutTarget, setActiveCheckoutTarget] =
    useState<AppContextValue['activeCheckoutTarget']>(
      USE_MOCK_API
        ? {
            purpose: 'OrderPayment',
            orderId: 'ORD-2026-418',
            title: '12 kWp Villa Solar System',
            partnerName: 'Al-Shams Integrated Solar',
            amountEgp: 65400,
            milestoneId: 'MS-2',
            milestoneLabel: 'Milestone 2 · Equipment Delivery',
          }
        : null
    );

  const [lastPaymentResultState, setLastPaymentResultState] =
    useState<PaymentTransactionStatus>('Succeeded');
  const [lastPaymentRecord, setLastPaymentRecord] = useState<PaymentRecord | null>(
    USE_MOCK_API ? INITIAL_PAYMENTS[0] : null
  );

  useEffect(() => {
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  const pushToast = useCallback((title: string, tone: ToastMessage['tone'] = 'success') => {
    const id = `TST-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, title, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  // Hydrate live data from ASP.NET Core backend when authenticated and USE_MOCK_API is false
  const hydrateFromBackend = useCallback(
    async (user: UserAccount) => {
      if (USE_MOCK_API) return;
      setIsLoadingData(true);
      try {
        const [compData, prodData, ordData, sysData, darData, maintData, notifData, compTktData] =
          await Promise.all([
            marketplaceService.getCompanies(),
            marketplaceService.getProducts(),
            marketplaceService.getOrders(),
            monitoringService.getSolarSystems(),
            monitoringService.getDataAccessRequests(),
            maintenancePaymentService.getMaintenanceRequests(),
            maintenancePaymentService.getNotifications(),
            maintenancePaymentService.getComplaints(),
          ]);
        setCompanies(compData);
        setProducts(prodData);
        setOrders(ordData);
        setSolarSystems(sysData);
        setDataAccessRequests(darData);
        setMaintenanceRequests(maintData);
        setNotifications(notifData);
        setComplaints(compTktData);

        if (user.userType === 'Customer') {
          const [qtData, payData] = await Promise.all([
            marketplaceService.getQuotations(),
            maintenancePaymentService.getPayments(),
          ]);
          setQuotations(qtData);
          setPayments(payData);
        } else if (user.userType === 'CompanyUser') {
          const techData = await maintenancePaymentService.getTechnicians();
          setTechnicians(techData);
        } else if (user.userType === 'PlatformAdmin') {
          const [allComp, usrData, commData, devData, logsData] = await Promise.all([
            adminService.getAllCompanies(),
            adminService.getUsers(),
            adminService.getCommissions(),
            monitoringService.getAssignedDevices(),
            adminService.getAuditLogs(),
          ]);
          setCompanies(allComp);
          setUsers(usrData);
          setCommissions(commData);
          setEsp32Devices(devData.esp32Devices);
          setCameraDevices(devData.cameraDevices);
          setAuditLogs(logsData);
        }
      } catch (err) {
        const msg = err instanceof ApiError ? err.message : 'Failed to load workspace data from API.';
        pushToast(msg, 'error');
      } finally {
        setIsLoadingData(false);
      }
    },
    [pushToast]
  );

  useEffect(() => {
    if (!USE_MOCK_API && currentUser && tokenStorage.getAccessToken()) {
      hydrateFromBackend(currentUser);
    }
  }, [currentUser, hydrateFromBackend]);

  const t = (key: string) => translations[language][key] || key;
  const toggleLanguage = () => setLanguage((prev) => (prev === 'en' ? 'ar' : 'en'));

  const addAuditLog = (
    kind: AuditLogEntry['kind'],
    actor: string,
    action: string,
    target: string,
    details: string
  ) => {
    setAuditLogs((prev) => [
      {
        id: `LOG-${Math.floor(510 + Math.random() * 490)}`,
        kind,
        actor,
        action,
        target,
        details,
        timestamp: '11 Dec 2026, 16:05',
      },
      ...prev,
    ]);
  };

  const loginByCredentials = async (email: string, password: string) => {
    if (!USE_MOCK_API) {
      try {
        const res = await authService.login({ email, password });
        setCurrentUser(res.user);
        await hydrateFromBackend(res.user);
        return { ok: true, user: res.user };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof ApiError ? err.message : 'Authentication failed.',
        };
      }
    }

    const found = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!found) {
      return { ok: false, error: 'Invalid credentials. Please verify your email and password.' };
    }
    if (found.status === 'Banned' || found.status === 'Suspended') {
      return { ok: false, error: `Account is ${found.status}. Please contact SolTwin Support.` };
    }
    setCurrentUser(found);
    tokenStorage.setStoredUser(found);
    addAuditLog('System', found.name, 'Login', found.userType, `Authenticated via JWT (${found.email})`);
    return { ok: true, user: found };
  };

  const switchDemoUser = (userId: string) => {
    const found = users.find((u) => u.id === userId);
    if (found) {
      setCurrentUser(found);
      tokenStorage.setStoredUser(found);
      pushToast(`Switched active session to ${found.name}`, 'info');
    }
    return found;
  };

  const logout = () => {
    authService.logout();
    setCurrentUser(null);
  };

  const registerCustomer: AppContextValue['registerCustomer'] = async (data) => {
    if (!USE_MOCK_API) {
      await authService.registerCustomer({
        fullName: data.name,
        email: data.email,
        mobilePhone: data.phone,
        whatsAppNumber: data.whatsAppNumber,
        governorate: data.governorate,
        siteType: data.siteType || 'ResidentialHome',
        password: data.password || 'SolTwin2026!',
      });
      const verified = await authService.verifyOtp({
        email: data.email,
        emailCode: '123456',
        phone: data.phone,
        phoneCode: '123456',
      });
      setCurrentUser(verified.user);
      pushToast('Customer account verified & created!');
      return verified.user;
    }

    const initials = data.name
      .split(' ')
      .map((s) => s[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    const e164 = normalizeWhatsAppDigits(data.whatsAppNumber);
    const newUser: UserAccount = {
      id: `USR-CUS-${Math.floor(9000 + Math.random() * 999)}`,
      name: data.name,
      email: data.email,
      phone: data.phone,
      whatsAppNumber: data.whatsAppNumber,
      whatsAppLink: e164 ? `https://wa.me/${e164}` : null,
      userType: 'Customer',
      status: 'Active',
      governorate: data.governorate,
      siteType: data.siteType,
      siteAddress: data.governorate,
      memberSince: 'December 2026',
      avatarInitials: initials || 'CU',
    };
    setUsers((prev) => [...prev, newUser]);
    setCurrentUser(newUser);
    tokenStorage.setStoredUser(newUser);
    pushToast('Customer account verified & created!');
    return newUser;
  };

  const updateCustomerProfile = async (patch: Partial<UserAccount>) => {
    if (!currentUser) return;
    const derivedInitials = patch.name
      ? patch.name
          .split(' ')
          .filter(Boolean)
          .map((w) => w[0])
          .join('')
          .slice(0, 2)
          .toUpperCase()
      : undefined;
    const normalizedPatch = derivedInitials
      ? { ...patch, avatarInitials: patch.avatarInitials || derivedInitials }
      : patch;

    if (!USE_MOCK_API) {
      const updated = await authService.updateProfile(normalizedPatch);
      setCurrentUser(updated);
      pushToast('Profile changes saved.');
      return;
    }
    const updated = { ...currentUser, ...normalizedPatch };
    setCurrentUser(updated);
    tokenStorage.setStoredUser(updated);
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    pushToast('Profile changes saved.');
  };

  const updateUserStatus = async (userId: string, status: UserStatus) => {
    if (!USE_MOCK_API) {
      const updated = await adminService.updateUserStatus(userId, status);
      setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
      pushToast(`User ${userId} status updated to ${status}.`);
      return;
    }
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, status } : u)));
    addAuditLog('System', currentUser?.name || 'Admin', `StatusChange: ${status}`, userId, `Updated user status to ${status}`);
    pushToast(`User ${userId} status updated to ${status}.`);
  };

  const partnerCompany =
    companies.find((c) => c.id === currentUser?.companyId) || companies[0] || INITIAL_COMPANIES[0];

  const switchPartnerCompanyType = (type: CompanyType) => {
    const targetUser =
      type === 'SolarEnergy'
        ? users.find((u) => u.companyId === 'CMP-104')
        : users.find((u) => u.companyId === 'CMP-112');
    if (targetUser) {
      setCurrentUser(targetUser);
      tokenStorage.setStoredUser(targetUser);
      pushToast(
        `Switched Partner Portal view to ${
          type === 'SolarEnergy' ? 'Solar Panel Company (NileSun)' : 'Sensors & IoT Company (SolarPulse)'
        }`,
        'info'
      );
    }
  };

  const switchAdminRole = (role: AdminRole) => {
    const targetUser = users.find((u) => u.userType === 'PlatformAdmin' && u.adminRole === role);
    if (targetUser) {
      setCurrentUser(targetUser);
      tokenStorage.setStoredUser(targetUser);
      pushToast(`Switched Admin workspace to ${role}`, 'info');
    }
  };

  const registerPartnerCompany: AppContextValue['registerPartnerCompany'] = async (company) => {
    if (!USE_MOCK_API) {
      const created = await authService.registerPartner(company);
      setCompanies((prev) => [created, ...prev]);
      pushToast('Partner application submitted for Platform Admin review.');
      return;
    }
    const newId = `APP-${Math.floor(320 + Math.random() * 600)}`;
    const initials = company.name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    const record: PartnerCompany = {
      ...company,
      id: newId,
      initials: initials || 'PC',
      rating: 0,
      projectsCount: 0,
      activeOrdersCount: 0,
      slaScore: 100,
      commissionRate: company.companyType === 'SolarEnergy' ? 5.0 : 7.0,
      defaultQuoteValidityDays: 14,
      urgentMaintenanceSlaHours: 24,
      autoNotifyAlerts: true,
      acceptIndividualCartOrders: true,
      submittedAt: '11 Dec 2026',
      statusNote: 'Initial onboarding verification queued (24–48 business hours).',
      statusUpdatedAt: '11 Dec 2026, 16:00',
    };
    setCompanies((prev) => [record, ...prev]);
    pushToast('Partner application submitted for Platform Admin review.');
  };

  const registerPartnerTechnician: AppContextValue['registerPartnerTechnician'] = async (
    payload
  ) => {
    if (!USE_MOCK_API) {
      await authService.registerPartner({
        ...payload,
        companyUserRole: 'Technician',
      });
    }
    const initials = payload.name
      .split(' ')
      .map((s) => s[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    const e164 = normalizeWhatsAppDigits(payload.whatsAppNumber);
    const newUser: UserAccount = {
      id: `USR-TECH-${Math.floor(100 + Math.random() * 899)}`,
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      whatsAppNumber: payload.whatsAppNumber,
      whatsAppLink: e164 ? `https://wa.me/${e164}` : null,
      userType: 'CompanyUser',
      companyUserRole: 'Technician',
      companyId: payload.companyId,
      status: 'Active',
      governorate: payload.governorate,
      avatarInitials: initials || 'PT',
    };
    const newTech: Technician = {
      id: `TECH-${Math.floor(10 + Math.random() * 89)}`,
      companyId: payload.companyId,
      name: payload.name,
      specialization: payload.specialization,
      serviceAreas: payload.serviceAreas,
      phone: payload.phone,
      assignedJobsCount: 0,
    };
    setUsers((prev) => [...prev, newUser]);
    setTechnicians((prev) => [...prev, newTech]);
    setCurrentUser(newUser);
    tokenStorage.setStoredUser(newUser);
    addAuditLog(
      'System',
      payload.name,
      'Create',
      newUser.id,
      `Registered Partner Technician under company ${payload.companyId}`
    );
    pushToast('Partner Technician account created with Field Technician permissions.');
    return newUser;
  };

  const updateCompanyProfile = async (companyId: string, patch: Partial<PartnerCompany>) => {
    if (!USE_MOCK_API) {
      const updated = await marketplaceService.updateCompanyProfile(companyId, patch);
      setCompanies((prev) => prev.map((c) => (c.id === companyId ? updated : c)));
      pushToast('Company details updated.');
      return;
    }
    setCompanies((prev) => prev.map((c) => (c.id === companyId ? { ...c, ...patch } : c)));
    pushToast('Company details updated.');
  };

  const updateCompanyGovernanceStatus = async (
    companyId: string,
    status: PartnerCompanyStatus,
    note: string
  ) => {
    if (!USE_MOCK_API) {
      const updated = await adminService.updateCompanyStatus(companyId, status, note);
      setCompanies((prev) => prev.map((c) => (c.id === companyId ? updated : c)));
      pushToast(`Company ${companyId} updated to ${status}.`);
      return;
    }
    setCompanies((prev) =>
      prev.map((c) =>
        c.id === companyId
          ? {
              ...c,
              status,
              statusNote: note,
              statusUpdatedAt: '11 Dec 2026, 16:10',
            }
          : c
      )
    );
    addAuditLog(
      'System',
      currentUser?.name || 'Platform Admin',
      `StatusChange: ${status}`,
      companyId,
      note || `Company status changed to ${status}`
    );
    pushToast(`Company ${companyId} updated to ${status}.`);
  };

  const addProduct = async (product: Omit<SolarProduct, 'id'>) => {
    if (!USE_MOCK_API) {
      const created = await marketplaceService.createProduct(product);
      setProducts((prev) => [created, ...prev]);
      pushToast(`${created.name} added to catalog (${created.status}).`);
      return;
    }
    const newProd: SolarProduct = {
      ...product,
      id: `PRD-${Math.floor(100 + Math.random() * 899)}`,
    };
    setProducts((prev) => [newProd, ...prev]);
    pushToast(`${newProd.name} added to catalog (${newProd.status}).`);
  };

  const updateProduct = async (productId: string, patch: Partial<SolarProduct>) => {
    if (!USE_MOCK_API) {
      const updated = await marketplaceService.updateProduct(productId, patch);
      setProducts((prev) => prev.map((p) => (p.id === productId ? updated : p)));
      pushToast('Product updated.');
      return;
    }
    setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, ...patch } : p)));
    pushToast('Product updated.');
  };

  const moderateProduct = async (
    productId: string,
    status: ProductStatus,
    flagReason?: string
  ) => {
    if (!USE_MOCK_API) {
      const updated = await adminService.moderateProduct(productId, status, flagReason);
      setProducts((prev) => prev.map((p) => (p.id === productId ? updated : p)));
      pushToast(`Product ${productId} status set to ${status}.`);
      return;
    }
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, status, flagReason } : p))
    );
    pushToast(`Product ${productId} status set to ${status}.`);
  };

  const addToCart = (product: SolarProduct, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === product.id ? { ...i, quantity: i.quantity + qty } : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          companyId: product.companyId,
          companyName: product.companyName,
          name: product.name,
          sku: product.sku,
          subtitle: `SKU: ${product.sku} · Warranty: ${product.warrantyYears || 2} yrs`,
          unitPriceEgp: product.priceEgp,
          quantity: qty,
          imageUrl: product.imageUrl,
        },
      ];
    });
    pushToast(`${product.name} added to cart.`);
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  };

  const placeCartOrder = async (address: string, notes: string) => {
    if (!USE_MOCK_API) {
      const created = await marketplaceService.placeDirectOrder({
        items: cart.map((c) => ({ productId: c.productId, quantity: c.quantity })),
        deliveryAddress: address,
        notes,
      });
      setOrders((prev) => [created, ...prev]);
      setCart([]);
      setActiveCheckoutTarget({
        purpose: 'OrderPayment',
        orderId: created.id,
        title: created.siteLabel,
        partnerName: created.companyName,
        amountEgp: created.totalEgp || 0,
        milestoneId: created.milestones[0]?.id,
        milestoneLabel: created.milestones[0]?.title || 'Full Payment',
      });
      pushToast(`Order ${created.id} created! Proceed to checkout.`);
      return created;
    }

    const subtotal = cart.reduce((acc, i) => acc + i.unitPriceEgp * i.quantity, 0);
    const shipping = cart.length > 0 ? 450 : 0;
    const total = subtotal + shipping;
    const firstItem = cart[0];
    const newOrder: Order = {
      id: `ORD-2026-${Math.floor(500 + Math.random() * 499)}`,
      customerId: currentUser?.id || 'USR-CUS-8841',
      customerName: currentUser?.name || 'Mohamed Maher',
      customerGovernorate: currentUser?.governorate || 'Qena',
      companyId: firstItem?.companyId || 'CMP-104',
      companyName: firstItem?.companyName || 'NileSun Engineering S.A.E.',
      orderType: 'IndividualProducts',
      siteLabel: `${cart.length} Marketplace Equipment Items`,
      siteAddress: address,
      siteType: currentUser?.siteType || 'ResidentialHome',
      usagePurpose: 'Residential',
      customerNotes: notes,
      totalEgp: total,
      status: 'PendingPartnerConfirmation',
      paymentStatus: 'Unpaid',
      waitingDuration: 'Just now',
      createdAt: '11 Dec 2026',
      deliveryMethod: 'CompanyDelivery',
      deliveryStatus: 'PendingArrangement',
      milestones: [
        {
          id: 'MS-FULL',
          title: 'Full Equipment Order Payment (100%)',
          percentage: 100,
          amountEgp: total,
          dueDate: '12 Dec 2026',
          status: 'Due',
        },
      ],
      activities: [
        {
          id: `ACT-${Date.now()}`,
          label: 'Direct marketplace order placed by customer',
          timestamp: '11 Dec 2026, 16:00',
          actor: currentUser?.name || 'Customer',
        },
      ],
    };
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    setActiveCheckoutTarget({
      purpose: 'OrderPayment',
      orderId: newOrder.id,
      title: newOrder.siteLabel,
      partnerName: newOrder.companyName,
      amountEgp: total,
      milestoneId: 'MS-FULL',
      milestoneLabel: 'Full Payment',
    });
    pushToast(`Order ${newOrder.id} created! Proceed to checkout.`);
    return newOrder;
  };

  const updateOrderStatus = async (
    orderId: string,
    status: OrderStatus,
    actor: string,
    note?: string
  ) => {
    if (!USE_MOCK_API) {
      const updated = await marketplaceService.updateOrderStatus(orderId, status, note);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      pushToast(`Order ${orderId} updated to ${status}.`);
      return;
    }
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status,
              activities: [
                {
                  id: `ACT-${Date.now()}`,
                  label: note || `Order status updated to ${status}`,
                  timestamp: '11 Dec 2026, 16:12',
                  actor,
                },
                ...o.activities,
              ],
            }
          : o
      )
    );
    pushToast(`Order ${orderId} updated to ${status}.`);
  };

  const updateOrderDelivery = async (
    orderId: string,
    deliveryStatus: DeliveryStatus,
    actor: string
  ) => {
    if (!USE_MOCK_API) {
      const updated = await marketplaceService.updateOrderDelivery(orderId, deliveryStatus);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      pushToast(`Delivery for ${orderId}: ${deliveryStatus}.`);
      return;
    }
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              deliveryStatus,
              activities: [
                {
                  id: `ACT-${Date.now()}`,
                  label: `Delivery status updated to ${deliveryStatus}`,
                  timestamp: '11 Dec 2026, 16:15',
                  actor,
                },
                ...o.activities,
              ],
            }
          : o
      )
    );
    pushToast(`Delivery for ${orderId}: ${deliveryStatus}.`);
  };

  const sendOrderQuotation = async (
    orderId: string,
    totalEgp: number,
    milestones: Order['milestones'],
    actor: string
  ) => {
    if (!USE_MOCK_API) {
      const updated = await marketplaceService.sendOrderQuotation(orderId, {
        totalEgp,
        milestones,
      });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      pushToast(`Quotation sent for ${orderId}.`);
      return;
    }
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              totalEgp,
              milestones,
              status: 'PricedAwaitingCustomerApproval',
              activities: [
                {
                  id: `ACT-${Date.now()}`,
                  label: `Sent itemized quotation (EGP ${totalEgp.toLocaleString()})`,
                  timestamp: '11 Dec 2026, 16:18',
                  actor,
                },
                ...o.activities,
              ],
            }
          : o
      )
    );
    pushToast(`Quotation sent for ${orderId}.`);
  };

  const submitCompleteSystemRequest: AppContextValue['submitCompleteSystemRequest'] = async (
    payload
  ) => {
    if (!USE_MOCK_API) {
      const res = await marketplaceService.submitSystemRequest(payload);
      setQuotations((prev) => [...res.quotations, ...prev]);
      setOrders((prev) => [...res.orders, ...prev]);
      pushToast(`System request sent to ${payload.companyIds.length} partner company(ies)!`);
      return;
    }

    const groupId = `REQ-GRP-${Math.floor(10 + Math.random() * 89)}`;
    const selectedCompanies = companies.filter((c) => payload.companyIds.includes(c.id));
    const newQuotes: SystemQuotation[] = selectedCompanies.map((c, idx) => ({
      id: `QT-${Math.floor(4100 + Math.random() * 800 + idx)}`,
      requestGroupId: groupId,
      systemTitle: `${payload.siteLabel} — ${
        payload.quotationType === 'CompleteSolarSystem'
          ? 'Complete solar system'
          : 'Complete monitoring system'
      }`,
      systemSubtitle: `${Math.round((payload.panelsCount * 550) / 1000)} kW · ${
        payload.panelsCount
      } panels · ${payload.stringsCount} strings · ${payload.monitoringConfig}`,
      quotationType: payload.quotationType,
      companyId: c.id,
      companyName: c.name,
      companySpecialty: c.companyType === 'SolarEnergy' ? 'Solar energy' : 'Sensors & IoT',
      companyRating: c.rating || 4.8,
      responseTimeLabel: 'Just sent',
      totalEgp: null,
      lineItemSummary: `Waiting for ${c.name}`,
      milestonesSummary: '—',
      validityDate: null,
      status: 'PendingPricing',
    }));

    const newOrders: Order[] = selectedCompanies.map((c, idx) => ({
      id: `ORD-2026-${Math.floor(600 + Math.random() * 300 + idx)}`,
      customerId: currentUser?.id || 'USR-CUS-8841',
      customerName: currentUser?.name || 'Mohamed Maher',
      customerGovernorate: payload.governorate,
      companyId: c.id,
      companyName: c.name,
      orderType: 'CompleteSystem',
      systemCapacityKw: Number(((payload.panelsCount * 550) / 1000).toFixed(1)),
      siteLabel: payload.siteLabel,
      siteAddress: payload.address,
      siteType: currentUser?.siteType || 'ResidentialHome',
      usagePurpose: payload.usagePurpose,
      targetEnergyKwhYear: payload.targetKwh,
      avgMonthlyBillEgp: payload.monthlyBillEgp,
      availableAreaM2: payload.areaM2,
      monitoringConfig: payload.monitoringConfig,
      panelsCount: payload.panelsCount,
      stringsSummary: `${payload.stringsCount} strings · Total: ${payload.panelsCount} panels`,
      customerNotes: payload.notes,
      totalEgp: null,
      status: 'PendingPartnerConfirmation',
      paymentStatus: 'Unpaid',
      waitingDuration: 'Just now',
      createdAt: '11 Dec 2026',
      milestones: [],
      activities: [
        {
          id: `ACT-${Date.now()}-${idx}`,
          label: 'Submitted complete system request',
          timestamp: '11 Dec 2026, 16:00',
          actor: currentUser?.name || 'Customer',
        },
      ],
    }));

    setQuotations((prev) => [...newQuotes, ...prev]);
    setOrders((prev) => [...newOrders, ...prev]);
    pushToast(`System request sent to ${selectedCompanies.length} partner company(ies)!`);
  };

  const acceptQuotation = async (quotationId: string) => {
    if (!USE_MOCK_API) {
      const order = await marketplaceService.acceptQuotation(quotationId);
      setOrders((prev) => [order, ...prev]);
      const qtList = await marketplaceService.getQuotations();
      setQuotations(qtList);
      const due = order.milestones.find((m) => m.status === 'Due') || order.milestones[0];
      setActiveCheckoutTarget({
        purpose: 'OrderPayment',
        orderId: order.id,
        title: order.siteLabel,
        partnerName: order.companyName,
        amountEgp: due?.amountEgp || order.totalEgp || 0,
        milestoneId: due?.id,
        milestoneLabel: due?.title,
      });
      pushToast(`Quotation ${quotationId} accepted! Proceed to payment.`);
      return order;
    }

    const qt = quotations.find((q) => q.id === quotationId);
    if (!qt || !qt.totalEgp) return null;
    setQuotations((prev) =>
      prev.map((q) => {
        if (q.id === quotationId) return { ...q, status: 'Approved' };
        if (q.requestGroupId === qt.requestGroupId && q.status === 'Sent') {
          return { ...q, status: 'Cancelled' };
        }
        return q;
      })
    );

    const depositAmount = Math.round(qt.totalEgp * 0.4);
    const remainingAmount = qt.totalEgp - depositAmount;
    const newOrder: Order = {
      id: `ORD-2026-${Math.floor(700 + Math.random() * 290)}`,
      customerId: currentUser?.id || 'USR-CUS-8841',
      customerName: currentUser?.name || 'Mohamed Maher',
      customerGovernorate: currentUser?.governorate || 'Qena',
      companyId: qt.companyId,
      companyName: qt.companyName,
      orderType: 'CompleteSystem',
      systemCapacityKw: 12,
      siteLabel: qt.systemTitle.split('—')[0].trim(),
      siteAddress: currentUser?.siteAddress || 'El-Shawaria, Nag Hammadi, Qena, Egypt',
      siteType: currentUser?.siteType || 'ResidentialHome',
      usagePurpose: 'Residential',
      totalEgp: qt.totalEgp,
      status: 'ConfirmedAwaitingSurvey',
      paymentStatus: 'Unpaid',
      waitingDuration: 'Just now',
      createdAt: '11 Dec 2026',
      milestones: [
        {
          id: 'MS-ACC-1',
          title: 'Milestone 1 · Deposit (40%)',
          percentage: 40,
          amountEgp: depositAmount,
          dueDate: '14 Dec 2026',
          status: 'Due',
        },
        {
          id: 'MS-ACC-2',
          title: 'Milestone 2 · Commissioning & Handover (60%)',
          percentage: 60,
          amountEgp: remainingAmount,
          dueDate: '30 Dec 2026',
          status: 'Upcoming',
        },
      ],
      activities: [
        {
          id: `ACT-${Date.now()}`,
          label: `Customer accepted quotation ${qt.id} (EGP ${qt.totalEgp.toLocaleString()})`,
          timestamp: '11 Dec 2026, 16:05',
          actor: currentUser?.name || 'Customer',
        },
      ],
    };
    setOrders((prev) => [newOrder, ...prev]);
    setActiveCheckoutTarget({
      purpose: 'OrderPayment',
      orderId: newOrder.id,
      title: newOrder.siteLabel,
      partnerName: newOrder.companyName,
      amountEgp: depositAmount,
      milestoneId: 'MS-ACC-1',
      milestoneLabel: 'Milestone 1 · Deposit (40%)',
    });
    pushToast(`Quotation ${qt.id} accepted! Proceed to pay Milestone 1 deposit.`);
    return newOrder;
  };

  const submitCounterOffer = async (quotationId: string, note: string) => {
    if (!USE_MOCK_API) {
      const updated = await marketplaceService.submitCounterOffer(quotationId, note);
      setQuotations((prev) => prev.map((q) => (q.id === quotationId ? updated : q)));
      pushToast('Counter-offer sent to partner company for review.');
      return;
    }
    setQuotations((prev) =>
      prev.map((q) =>
        q.id === quotationId
          ? {
              ...q,
              counterOfferNote: note,
              responseTimeLabel: 'Counter-offer sent',
            }
          : q
      )
    );
    pushToast('Counter-offer sent to partner company for review.');
  };

  const requestNewQuote = async (quotationId: string) => {
    if (!USE_MOCK_API) {
      const updated = await marketplaceService.requestNewQuote(quotationId);
      setQuotations((prev) => prev.map((q) => (q.id === quotationId ? updated : q)));
      pushToast('Updated quotation requested.');
      return;
    }
    setQuotations((prev) =>
      prev.map((q) =>
        q.id === quotationId
          ? {
              ...q,
              status: 'PendingPricing',
              responseTimeLabel: 'Re-requested',
              lineItemSummary: `Re-quote requested from ${q.companyName}`,
            }
          : q
      )
    );
    pushToast('Updated quotation requested.');
  };

  const subscribeMonitoring = async (systemId: string, plan: SubscriptionPlanType) => {
    if (!USE_MOCK_API) {
      await monitoringService.subscribeMonitoring(systemId, plan);
    }
    setSolarSystems((prev) =>
      prev.map((s) =>
        s.id === systemId
          ? {
              ...s,
              subscriptionPlan: plan,
              subscriptionStatus: 'Active',
              hasAdvancedAiReportAccess: plan === 'Annual',
            }
          : s
      )
    );
    pushToast(`${plan} monitoring subscription activated for ${systemId}!`);
  };

  const unlockAdvancedAiReport = async (systemId: string) => {
    if (!USE_MOCK_API) {
      await monitoringService.unlockAdvancedAiReport(systemId);
    }
    setSolarSystems((prev) =>
      prev.map((s) => (s.id === systemId ? { ...s, hasAdvancedAiReportAccess: true } : s))
    );
    pushToast('Advanced AI Diagnostics & Random Forest Forecast report unlocked.');
  };

  const assignDeviceToSystem: AppContextValue['assignDeviceToSystem'] = async (payload) => {
    const cleanSerial = payload.serialNumber.trim().toUpperCase();
    if (!cleanSerial) return { ok: false, error: 'Serial number is required.' };
    if (!USE_MOCK_API) {
      try {
        await monitoringService.assignDevice({ ...payload, serialNumber: cleanSerial });
        const devs = await monitoringService.getAssignedDevices();
        setEsp32Devices(devs.esp32Devices);
        setCameraDevices(devs.cameraDevices);
        pushToast(`${payload.deviceKind} ${cleanSerial} assigned to ${payload.systemId}.`);
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err instanceof ApiError ? err.message : 'Assignment failed.' };
      }
    }

    const duplicate =
      esp32Devices.some((d) => d.serialNumber === cleanSerial) ||
      cameraDevices.some((c) => c.serialNumber === cleanSerial);
    if (duplicate) {
      return {
        ok: false,
        error: `Serial number ${cleanSerial} is already assigned to an active system.`,
      };
    }
    if (payload.deviceKind === 'ESP32') {
      setEsp32Devices((prev) => [
        ...prev,
        {
          id: `ESP-${Date.now()}`,
          serialNumber: cleanSerial,
          systemId: payload.systemId,
          locationLabel: payload.locationLabel || 'Array Telemetry Node',
          monitoredUnitType: 'String',
          connectionStatus: 'Online',
          firmwareVersion: 'v2.4.1',
          lastSync: 'Just now',
        },
      ]);
    } else {
      setCameraDevices((prev) => [
        ...prev,
        {
          id: `CAM-${Date.now()}`,
          serialNumber: cleanSerial,
          systemId: payload.systemId,
          linkedEsp32Serial: payload.linkedEsp32Serial,
          locationLabel: payload.locationLabel || 'Array Visual Node',
          connectionStatus: 'Online',
          cameraStatus: 'Operational',
          lastCapture: 'Just now',
        },
      ]);
    }
    addAuditLog(
      'System',
      currentUser?.name || 'Support Admin',
      'AssignHardware',
      payload.systemId,
      `Linked ${payload.deviceKind} (${cleanSerial}) to ${payload.systemId}`
    );
    pushToast(`${payload.deviceKind} ${cleanSerial} assigned to ${payload.systemId}.`);
    return { ok: true };
  };

  const activateSystemMonitoring = async (systemId: string) => {
    if (!USE_MOCK_API) {
      await monitoringService.activateSystemMonitoring(systemId);
    }
    setSolarSystems((prev) =>
      prev.map((s) =>
        s.id === systemId
          ? { ...s, operationalStatus: 'OnlineNormal', subscriptionStatus: 'Active' }
          : s
      )
    );
    pushToast(`Monitoring telemetry & AI pipeline activated for ${systemId}!`);
  };

  const cycleCameraStatus = (cameraId: string) => {
    setCameraDevices((prev) =>
      prev.map((cam) => {
        if (cam.id !== cameraId) return cam;
        const isOffline =
          cam.connectionStatus === 'Offline' || cam.cameraStatus === 'Disconnected';
        const isWarning =
          !isOffline &&
          (cam.cameraStatus === 'CaptureFailed' || cam.cameraStatus === 'InitializationFailed');
        if (isOffline) {
          return {
            ...cam,
            connectionStatus: 'Online',
            cameraStatus: 'CaptureFailed',
            lastCapture: 'Just now',
          };
        }
        if (isWarning) {
          return {
            ...cam,
            connectionStatus: 'Online',
            cameraStatus: 'Operational',
            lastCapture: 'Just now',
          };
        }
        return {
          ...cam,
          connectionStatus: 'Offline',
          cameraStatus: 'Disconnected',
          lastCapture: 'Just now',
        };
      })
    );
  };

  const submitMaintenanceRequest: AppContextValue['submitMaintenanceRequest'] = async (payload) => {
    if (!USE_MOCK_API) {
      const created = await maintenancePaymentService.submitMaintenanceRequest(payload);
      setMaintenanceRequests((prev) => [created, ...prev]);
      pushToast(`Maintenance ticket ${created.id} submitted.`);
      return;
    }

    const sys = solarSystems.find((s) => s.id === payload.systemId) || solarSystems[0];
    const req: MaintenanceRequest = {
      id: `MR-${Math.floor(910 + Math.random() * 89)}`,
      systemId: sys.id,
      customerId: currentUser?.id || sys.customerId,
      customerName: currentUser?.name || sys.customerName,
      companyId: sys.solarPartnerId,
      companyName: sys.solarPartnerName,
      category: payload.category,
      priority: payload.priority,
      severity: payload.priority === 'Urgent' ? 'Critical' : 'Medium',
      status: 'New',
      title: payload.title,
      description: payload.description,
      isWarrantyClaim: payload.isWarrantyClaim,
      createdAt: '11 Dec 2026',
    };
    setMaintenanceRequests((prev) => [req, ...prev]);
    pushToast(`Maintenance ticket ${req.id} submitted to ${sys.solarPartnerName}.`);
  };

  const respondMaintenanceQuotation = async (requestId: string, approve: boolean) => {
    if (!USE_MOCK_API) {
      const updated = await maintenancePaymentService.respondMaintenanceQuotation(
        requestId,
        approve
      );
      setMaintenanceRequests((prev) => prev.map((m) => (m.id === requestId ? updated : m)));
      pushToast(`Maintenance quotation ${approve ? 'approved' : 'declined'}.`);
      return;
    }
    setMaintenanceRequests((prev) =>
      prev.map((m) =>
        m.id === requestId
          ? {
              ...m,
              quotationStatus: approve ? 'Approved' : 'Rejected',
              status: approve ? 'Approved' : 'Declined',
            }
          : m
      )
    );
    pushToast(
      approve
        ? `Maintenance quotation for ${requestId} approved.`
        : `Maintenance quotation for ${requestId} declined.`
    );
  };

  const sendMaintenanceQuote = async (requestId: string, amountEgp: number) => {
    if (!USE_MOCK_API) {
      const updated = await maintenancePaymentService.sendMaintenanceQuote(requestId, amountEgp);
      setMaintenanceRequests((prev) => prev.map((m) => (m.id === requestId ? updated : m)));
      pushToast(`Maintenance quotation (EGP ${amountEgp.toLocaleString()}) sent.`);
      return;
    }
    setMaintenanceRequests((prev) =>
      prev.map((m) =>
        m.id === requestId
          ? {
              ...m,
              quotationEgp: amountEgp,
              quotationStatus: 'Sent',
              status: 'QuotationSent',
            }
          : m
      )
    );
    pushToast(`Maintenance quotation (EGP ${amountEgp.toLocaleString()}) sent.`);
  };

  const scheduleMaintenanceVisit = async (
    requestId: string,
    technicianId: string,
    date: string,
    timeWindow: string
  ) => {
    if (!USE_MOCK_API) {
      const updated = await maintenancePaymentService.scheduleMaintenanceVisit(requestId, {
        technicianId,
        scheduledDate: date,
        timeWindow,
      });
      setMaintenanceRequests((prev) => prev.map((m) => (m.id === requestId ? updated : m)));
      pushToast(`Visit scheduled for ${requestId}.`);
      return;
    }
    const tech = technicians.find((tc) => tc.id === technicianId);
    setMaintenanceRequests((prev) =>
      prev.map((m) =>
        m.id === requestId
          ? {
              ...m,
              assignedTechnicianId: technicianId,
              assignedTechnicianName: tech?.name || 'Assigned Technician',
              scheduledDate: date,
              timeWindow,
              status: 'Scheduled',
              visitStatus: 'Scheduled',
            }
          : m
      )
    );
    if (tech) {
      setTechnicians((prev) =>
        prev.map((tc) =>
          tc.id === technicianId ? { ...tc, assignedJobsCount: tc.assignedJobsCount + 1 } : tc
        )
      );
    }
    pushToast(`Visit scheduled for ${requestId} with ${tech?.name || 'technician'}.`);
  };

  const completeMaintenanceVisit = async (requestId: string) => {
    if (!USE_MOCK_API) {
      const updated = await maintenancePaymentService.completeMaintenanceVisit(requestId);
      setMaintenanceRequests((prev) => prev.map((m) => (m.id === requestId ? updated : m)));
      pushToast(`Service visit ${requestId} marked Completed.`);
      return;
    }
    setMaintenanceRequests((prev) =>
      prev.map((m) =>
        m.id === requestId ? { ...m, status: 'Completed', visitStatus: 'Completed' } : m
      )
    );
    pushToast(`Service visit ${requestId} marked Completed.`);
  };

  const respondDataAccessRequest = async (
    requestId: string,
    status: 'Approved' | 'Rejected' | 'Revoked'
  ) => {
    if (!USE_MOCK_API) {
      const updated = await monitoringService.respondDataAccessRequest(requestId, status);
      setDataAccessRequests((prev) => prev.map((d) => (d.id === requestId ? updated : d)));
      pushToast(`Data access request ${requestId} ${status.toLowerCase()}.`);
      return;
    }
    setDataAccessRequests((prev) =>
      prev.map((d) =>
        d.id === requestId
          ? {
              ...d,
              status,
              durationLabel:
                status === 'Approved'
                  ? '30 days (Exp: 10 Jan 2027)'
                  : status === 'Revoked'
                  ? 'Revoked 11 Dec 2026'
                  : 'Declined by customer',
            }
          : d
      )
    );
    addAuditLog(
      'DataAccess',
      currentUser?.name || 'Customer',
      `Consent ${status}`,
      requestId,
      `Customer set DataAccessRequest ${requestId} to ${status}`
    );
    pushToast(`Data access request ${requestId} ${status.toLowerCase()}.`);
  };

  const createDataAccessRequest: AppContextValue['createDataAccessRequest'] = async (payload) => {
    if (!USE_MOCK_API) {
      const created = await monitoringService.createDataAccessRequest(payload);
      setDataAccessRequests((prev) => [created, ...prev]);
      pushToast(`Data access request ${created.id} sent for customer approval.`);
      return;
    }
    const sys = solarSystems.find((s) => s.id === payload.systemId) || solarSystems[0];
    const req: DataAccessRequest = {
      id: `DAR-${Math.floor(210 + Math.random() * 80)}`,
      customerId: sys.customerId,
      customerName: sys.customerName,
      systemId: sys.id,
      systemLocation: sys.governorate,
      companyId: partnerCompany.id,
      companyName: partnerCompany.name,
      maintenanceRef: payload.maintenanceRef,
      scopes: payload.scopes,
      durationLabel: `${payload.durationLabel} (Awaiting consent)`,
      status: 'Pending',
      requestedAt: '11 Dec 2026, 16:05',
    };
    setDataAccessRequests((prev) => [req, ...prev]);
    pushToast(`Data access request ${req.id} sent to ${sys.customerName} for explicit approval.`);
  };

  const logDataAccessView = (
    systemId: string,
    dataType: 'SensorReadings' | 'PanelImages' | 'AiReports'
  ) => {
    addAuditLog(
      'DataAccess',
      `${currentUser?.name || 'Partner'} (${partnerCompany.name})`,
      `Viewed ${dataType}`,
      systemId,
      `Authorized inspection logged in DataAccessAuditLog`
    );
  };

  const processPayment = async (methodType: PaymentMethodType, channelLabel: string) => {
    const target = activeCheckoutTarget;
    if (!USE_MOCK_API) {
      const rec = await maintenancePaymentService.initiatePayment({
        purpose: target?.purpose || 'OrderPayment',
        orderId: target?.orderId,
        maintenanceId: target?.maintenanceId,
        subscriptionPlan: target?.subscriptionPlan,
        milestoneId: target?.milestoneId,
        amountEgp: target?.amountEgp || 65400,
        methodType,
        channelLabel,
      });
      setPayments((prev) => [rec, ...prev]);
      setLastPaymentRecord(rec);
      setLastPaymentResultState(rec.status === 'Pending' ? 'AwaitingVerification' : 'Succeeded');
      pushToast(`Payment ${rec.transactionRef} processed.`);
      return rec;
    }

    const txRef = `TXN-2026-${Math.floor(88500 + Math.random() * 1400)}`;
    const isManual = methodType === 'Manual';
    const txStatus: PaymentTransactionStatus = isManual ? 'AwaitingVerification' : 'Succeeded';
    const entityStatus: PaymentRecord['status'] = isManual ? 'Pending' : 'Succeeded';

    const newRec: PaymentRecord = {
      id: `PAY-${Date.now()}`,
      transactionRef: txRef,
      orderOrTargetRef: target?.orderId || target?.maintenanceId || 'SUB-2026-0922',
      purpose: target?.purpose || 'OrderPayment',
      paymentStage: target?.milestoneId ? 'Installment' : 'FullPayment',
      milestoneLabel: target?.milestoneLabel,
      partnerName: target?.partnerName || 'Al-Shams Integrated Solar',
      amountEgp: target?.amountEgp || 65400,
      methodType,
      channelLabel,
      status: entityStatus,
      dateLabel: '11 Dec 2026',
      timeline: [
        {
          status: 'Initiated',
          timestamp: '11 Dec 2026, 16:00',
          description: `Checkout session started via ${channelLabel}.`,
        },
        {
          status: txStatus,
          timestamp: '11 Dec 2026, 16:01',
          description: isManual
            ? 'Receipt uploaded; awaiting financial verification (1–2 business days).'
            : `Payment confirmed. Receipt ${txRef} issued.`,
        },
      ],
    };

    setPayments((prev) => [newRec, ...prev]);
    setLastPaymentRecord(newRec);
    setLastPaymentResultState(txStatus);

    if (!isManual && target?.orderId) {
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id !== target.orderId) return o;
          const updatedMilestones = o.milestones.map((m, idx, arr) => {
            if (m.id === target.milestoneId) return { ...m, status: 'Paid' as const };
            if (idx > 0 && arr[idx - 1].id === target.milestoneId && m.status === 'Upcoming') {
              return { ...m, status: 'Due' as const };
            }
            return m;
          });
          const allPaid = updatedMilestones.every((m) => m.status === 'Paid');
          return {
            ...o,
            milestones: updatedMilestones,
            paymentStatus: allPaid ? 'Paid' : 'PartiallyPaid',
          };
        })
      );
    }

    if (!isManual && target?.purpose === 'MonitoringSubscription') {
      await subscribeMonitoring('SYS-112', target.subscriptionPlan || 'Annual');
    }

    if (!isManual && target?.purpose === 'MaintenanceService' && target.maintenanceId) {
      await respondMaintenanceQuotation(target.maintenanceId, true);
    }

    pushToast(
      isManual
        ? `Manual transfer submitted (${txRef}). Awaiting verification.`
        : `Payment ${txRef} confirmed!`
    );
    return newRec;
  };

  const requestPaymentRefund = async (paymentId: string) => {
    if (!USE_MOCK_API) {
      const updated = await maintenancePaymentService.requestRefund(paymentId);
      setPayments((prev) => prev.map((p) => (p.id === paymentId ? updated : p)));
      pushToast('Refund request submitted for review.');
      return;
    }
    setPayments((prev) =>
      prev.map((p) =>
        p.id === paymentId ? { ...p, refundStatus: 'Requested', status: 'PartiallyRefunded' } : p
      )
    );
    pushToast('Refund request submitted for review.');
  };

  const markAllNotificationsRead = async () => {
    if (!USE_MOCK_API) {
      await maintenancePaymentService.markAllNotificationsRead();
    }
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    pushToast('All notifications marked as read.');
  };

  const markNotificationRead = async (id: string) => {
    if (!USE_MOCK_API) {
      await maintenancePaymentService.markNotificationRead(id);
    }
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const submitComplaint: AppContextValue['submitComplaint'] = async (payload) => {
    if (!USE_MOCK_API) {
      const created = await maintenancePaymentService.submitComplaint(payload);
      setComplaints((prev) => [created, ...prev]);
      pushToast(`Complaint ${created.id} submitted to Platform Support.`);
      return;
    }
    const newItem: ComplaintItem = {
      id: `CMP-TKT-${Math.floor(110 + Math.random() * 890)}`,
      complainantType: currentUser?.userType === 'CompanyUser' ? 'Company' : 'Customer',
      complainantName: currentUser?.name || 'Mohamed Maher',
      targetType: payload.targetType,
      targetName: payload.targetName,
      category: payload.category,
      status: 'New',
      subject: payload.subject,
      description: payload.description,
      createdAt: '11 Dec 2026',
    };
    setComplaints((prev) => [newItem, ...prev]);
    pushToast(`Complaint ${newItem.id} submitted to Platform Support.`);
  };

  const updateComplaintStatus = async (
    id: string,
    status: ComplaintStatus,
    resolutionNote?: string
  ) => {
    if (!USE_MOCK_API) {
      const updated = await maintenancePaymentService.updateComplaintStatus(
        id,
        status,
        resolutionNote
      );
      setComplaints((prev) => prev.map((c) => (c.id === id ? updated : c)));
      pushToast(`Complaint ${id} updated to ${status}.`);
      return;
    }
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              status,
              assignedAdmin: currentUser?.name || 'Support Admin',
              resolutionNote: resolutionNote || c.resolutionNote,
            }
          : c
      )
    );
    pushToast(`Complaint ${id} updated to ${status}.`);
  };

  const markCommissionSettled = async (companyId: string) => {
    if (!USE_MOCK_API) {
      await adminService.markCommissionSettled(companyId);
    }
    setCommissions((prev) =>
      prev.map((row) =>
        row.companyId === companyId
          ? { ...row, settlementStatus: 'Settled', invoiceStatus: 'Paid' }
          : row
      )
    );
    pushToast(`Commission settlement recorded for ${companyId}.`);
  };

  const generateSettlementBatch = async () => {
    if (!USE_MOCK_API) {
      await adminService.generateSettlementBatch();
    }
    setCommissions((prev) =>
      prev.map((row) => ({ ...row, settlementStatus: 'Settled', invoiceStatus: 'Paid' }))
    );
    pushToast('December 2026 settlement batch generated and all pending invoices settled.');
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        t,
        isLoadingData,
        isMockMode: USE_MOCK_API,
        currentUser,
        users,
        loginByCredentials,
        switchDemoUser,
        logout,
        registerCustomer,
        updateCustomerProfile,
        updateUserStatus,
        partnerCompany,
        switchPartnerCompanyType,
        switchAdminRole,
        companies,
        registerPartnerCompany,
        registerPartnerTechnician,
        updateCompanyProfile,
        updateCompanyGovernanceStatus,
        products,
        addProduct,
        updateProduct,
        moderateProduct,
        cart,
        addToCart,
        updateCartQty,
        removeFromCart,
        placeCartOrder,
        orders,
        updateOrderStatus,
        updateOrderDelivery,
        sendOrderQuotation,
        quotations,
        submitCompleteSystemRequest,
        acceptQuotation,
        submitCounterOffer,
        requestNewQuote,
        solarSystems,
        subscribeMonitoring,
        unlockAdvancedAiReport,
        esp32Devices,
        cameraDevices,
        cycleCameraStatus,
        assignDeviceToSystem,
        activateSystemMonitoring,
        maintenanceRequests,
        submitMaintenanceRequest,
        respondMaintenanceQuotation,
        sendMaintenanceQuote,
        scheduleMaintenanceVisit,
        completeMaintenanceVisit,
        technicians,
        addTechnician: async (payload) => {
          const newTech: Technician = {
            ...payload,
            id: `TECH-${Math.floor(10 + Math.random() * 89)}`,
            assignedJobsCount: 0,
          };
          setTechnicians((prev) => [...prev, newTech]);
          pushToast(`Technician ${payload.name} added to team.`);
        },
        dataAccessRequests,
        respondDataAccessRequest,
        createDataAccessRequest,
        logDataAccessView,
        payments,
        activeCheckoutTarget,
        setActiveCheckoutTarget,
        lastPaymentResultState,
        setLastPaymentResultState,
        lastPaymentRecord,
        processPayment,
        requestPaymentRefund,
        notifications,
        markAllNotificationsRead,
        markNotificationRead,
        complaints,
        submitComplaint,
        updateComplaintStatus,
        commissions,
        markCommissionSettled,
        generateSettlementBatch,
        auditLogs,
        toasts,
        pushToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
