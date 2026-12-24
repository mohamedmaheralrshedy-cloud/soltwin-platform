# SolTwin — ASP.NET Core (.NET 10) Backend Integration Contract

This React frontend is pre-wired for direct integration with the ASP.NET Core (.NET 10) + EF Core + SQL Server + FastAPI AI backend.

## 1. Switching from Mock Fallback to Live Backend

In `.env`:
```env
VITE_API_BASE_URL=https://localhost:7001/api
VITE_USE_MOCK_API=false
VITE_ENABLE_DEMO_MODE=false
```

- When `VITE_USE_MOCK_API=false`, **every** login, registration, marketplace fetch, quotation, payment, IoT telemetry query, consent decision, and admin governance action calls the REST API via `src/services/apiClient.ts`.
- `apiClient.ts` attaches `Authorization: Bearer <accessToken>`, `Accept-Language: en|ar`, automatically refreshes expired JWTs via `POST /api/auth/refresh`, and parses ASP.NET Core `ProblemDetails` (`title`, `detail`, `errors`).

## 2. Expected REST Endpoints

### Auth & Profile (`src/services/authService.ts`)
- `POST /api/auth/login` → `{ email, password }` → `{ accessToken, refreshToken, user: UserAccount }`
- `POST /api/auth/refresh` → `{ refreshToken }` → `{ accessToken, refreshToken }`
- `POST /api/auth/register/customer` → `{ fullName, mobilePhone, whatsAppNumber: string | null, email, siteType, governorate, password }`
- `POST /api/auth/verify-otp` → `{ email, emailCode, phone, phoneCode }` → `{ accessToken, refreshToken, user }`
- `POST /api/auth/register/partner` → Partner application payload (`PartnerCompany` incl. `whatsAppNumber: string | null`)
- `GET /api/whatsapp/{company|quotation|order}/{id}` → `{ whatsAppLink: string | null }` (returns `null` when contact opted out; customer phone/WhatsApp is never exposed publicly)
- `POST /api/auth/forgot-password` / `POST /api/auth/reset-password`
- `GET /api/auth/me` / `PUT /api/auth/profile` / `POST /api/auth/change-password`

### Marketplace, Orders & Quotations (`src/services/marketplaceService.ts`)
- `GET /api/companies` → `PartnerCompany[]`
- `GET /api/companies/{companyId}/products` → `SolarProduct[]`
- `PUT /api/companies/{companyId}` → `PartnerCompany`
- `GET /api/products` / `POST /api/products` / `PUT /api/products/{productId}`
- `GET /api/orders` / `POST /api/orders/direct`
- `PATCH /api/orders/{orderId}/status` → `{ status, note }`
- `PATCH /api/orders/{orderId}/delivery` → `{ deliveryStatus }`
- `POST /api/orders/{orderId}/quotations` → `{ totalEgp, milestones }`
- `GET /api/quotations`
- `POST /api/system-requests` → `{ quotations, orders }`
- `POST /api/quotations/{quotationId}/accept` → `Order`
- `POST /api/quotations/{quotationId}/counter-offer` → `{ note }`
- `POST /api/quotations/{quotationId}/re-request`

### IoT Monitoring, AI & Customer Consent (`src/services/monitoringService.ts`)
- `GET /api/solar-systems` → `SolarSystem[]`
- `GET /api/solar-systems/{systemId}/telemetry?period=daily|weekly|monthly`
- `GET /api/solar-systems/{systemId}/ai-images/latest`
- `GET /api/solar-systems/{systemId}/ai-predictions`
- `POST /api/solar-systems/{systemId}/subscriptions` → `{ planType }`
- `POST /api/solar-systems/{systemId}/advanced-ai-reports/unlock`
- `GET /api/data-access-requests`
- `POST /api/data-access-requests` → `{ systemId, maintenanceRef, scopes, durationLabel }`
- `PATCH /api/data-access-requests/{requestId}/respond` → `{ status: 'Approved' | 'Rejected' | 'Revoked' }`
- `GET /api/admin/devices` / `POST /api/admin/devices/assign` / `POST /api/admin/systems/{systemId}/activate-monitoring`

### Maintenance, Payments, Notifications & Complaints (`src/services/maintenancePaymentService.ts`)
- `GET /api/maintenance-requests` / `POST /api/maintenance-requests`
- `POST /api/maintenance-requests/{id}/quote` / `PATCH /api/maintenance-requests/{id}/respond-quote`
- `POST /api/maintenance-requests/{id}/schedule` / `PATCH /api/maintenance-requests/{id}/complete`
- `GET /api/technicians`
- `GET /api/payments` / `GET /api/payments/{txRef}` / `POST /api/payments/initiate` / `POST /api/payments/{id}/refund`
- `GET /api/notifications` / `PATCH /api/notifications/{id}/read` / `PATCH /api/notifications/read-all`
- `GET /api/complaints` / `POST /api/complaints` / `PATCH /api/complaints/{id}`

### Admin Governance & Commissions (`src/services/adminService.ts`)
- `GET /api/admin/users` / `PATCH /api/admin/users/{userId}/status`
- `GET /api/admin/companies` / `PATCH /api/admin/companies/{companyId}/status`
- `PATCH /api/admin/products/{productId}/moderate`
- `GET /api/admin/commissions` / `POST /api/admin/commissions/{companyId}/settle` / `POST /api/admin/commissions/settle-batch`
- `GET /api/admin/audit-logs`

## 3. Enumerations Alignment
All string union types in `src/types/domain.ts` match the 33-entity *System Enumerations Reference* PDF. Configure `JsonStringEnumConverter` in ASP.NET Core `Program.cs` so enum properties serialize as exact string names (e.g., `"PendingPartnerConfirmation"`, `"SolarEnergy"`, `"PhysicalDamage"`).
