import axios, { AxiosError } from 'axios';
import { auth } from './firebase';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://mmw-backend-s4ej.onrender.com/api';

// Central axios instance
export const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: { 'Content-Type': 'application/json' },
    timeout: 30000,
});

// ─── Request interceptor: attach Firebase ID token ────────────────────────────
apiClient.interceptors.request.use(
    async (config) => {
        try {
            const user = auth.currentUser;
            if (user) {
                const token = await user.getIdToken();
                config.headers.Authorization = `Bearer ${token}`;
            }
        } catch (err) {
            console.warn('Could not attach auth token:', err);
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// ─── Response interceptor: normalize errors ───────────────────────────────────
apiClient.interceptors.response.use(
    (res) => res,
    async (error: AxiosError<{ error?: { message: string }; message?: string }>) => {
        // Token expired → try to refresh once
        if (error.response?.status === 401 && !('_retry' in (error.config ?? {}))) {
            const cfg = error.config as typeof error.config & { _retry?: boolean };
            if (cfg) {
                cfg._retry = true;
                try {
                    const user = auth.currentUser;
                    if (user) {
                        const token = await user.getIdToken(true); // force refresh
                        cfg.headers!.Authorization = `Bearer ${token}`;
                        return apiClient(cfg);
                    }
                } catch {
                    // Fall through to reject
                }
            }
        }

        const message =
            error.response?.data?.error?.message ||
            error.response?.data?.message ||
            error.message ||
            'An unexpected error occurred';

        return Promise.reject({
            message,
            status: error.response?.status,
            data: error.response?.data,
        });
    }
);

// ─── Typed API methods ────────────────────────────────────────────────────────

export interface OperatorProfile {
    _id: string;
    companyName: string;
    licenseNumber: string;
    contactPerson?: string;
    phone?: string;
    status: 'pending' | 'active' | 'rejected' | 'suspended';
    commissionRate: number;
    rejectionReason?: string;
    suspensionReason?: string;
    approvedAt?: string;
    documents?: string[];
    createdAt: string;
    user?: {
        _id: string;
        name: string;
        email: string;
        phone?: string;
        status: string;
        verified: boolean;
        createdAt: string;
    };
}

export interface AuditLogEntry {
    _id: string;
    adminId: { name: string; email: string } | string;
    operatorId?: { companyName: string } | string;
    action: string;
    metadata: Record<string, unknown>;
    ipAddress?: string;
    createdAt: string;
}

export interface PaginatedResult<T> {
    data: T[];
    pagination: { total: number; page: number; limit: number; pages: number };
}

export const api = {
    // Auth
    getMe: () => apiClient.get('/auth/me').then((r) => r.data.data as {
        user: {
            _id: string; firebaseUid: string; email: string; name?: string; phone?: string;
            role: 'user' | 'operator' | 'admin'; status: 'active' | 'suspended';
            isOperatorApproved: boolean; verified: boolean; createdAt: string;
        };
        operator: {
            _id: string; status: 'pending' | 'active' | 'approved' | 'rejected' | 'suspended';
            companyName?: string; licenseNumber?: string;
            rejectionReason?: string; suspensionReason?: string; approvedAt?: string;
        } | null;
    }),
    updateProfile: (data: { name?: string; phone?: string }) =>
        apiClient.patch('/auth/profile', data).then((r) => r.data.data.user),

    // Operator Registration (public — no auth needed)
    registerOperator: (data: {
        email: string;
        password: string;
        name: string;
        phone: string;
        companyName: string;
        licenseNumber: string;
        contactPerson?: string;
    }) => apiClient.post('/auth/register-operator', data).then((r) => r.data.data),

    // Routes / Search
    searchRoutes: (params: {
        from?: string;
        to?: string;
        date?: string;
        seats?: number;
        page?: number;
        limit?: number;
    }) => apiClient.get('/routes/search', { params }).then((r) => r.data.data),

    // Locations (public)
    getLocations: () =>
        apiClient.get('/locations').then((r) => r.data.data.locations as import('./locations').Location[]),

    // Bookings
    createBooking: (data: { routeId: string; seats: number }) =>
        apiClient.post('/bookings/create', data).then((r) => r.data.data.booking),
    cancelBooking: (bookingId: string) =>
        apiClient.post('/bookings/cancel', { bookingId }).then((r) => r.data.data.booking),
    getUserBookings: () =>
        apiClient.get('/bookings/user').then((r) => r.data.data.bookings),

    // Payments
    createPaymentOrder: (bookingId: string) =>
        apiClient.post('/payments/order', { bookingId }).then((r) => r.data.data),
    verifyPayment: (data: {
        bookingId: string;
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
    }) => apiClient.post('/payments/verify', data).then((r) => r.data.data.payment),

    // Operator
    upsertRoute: (data: {
        routeId?: string;
        from: string;
        to: string;
        departureTime: string;
        arrivalTime: string;
        basePrice: number;
        totalSeats: number;
        currency?: string;
        status?: string;
    }) => apiClient.post('/operator/route', data).then((r) => r.data.data.route),
    getOperatorBookings: () =>
        apiClient.get('/operator/bookings').then((r) => r.data.data.bookings),

    // ─── Admin Operator CRUD ─────────────────────────────────────────────
    getRevenue: () =>
        apiClient.get('/admin/revenue').then((r) => r.data.data.revenue),

    getOperators: (params?: { status?: string; search?: string; page?: number; limit?: number }) =>
        apiClient.get('/admin/operators', { params }).then((r) => r.data.data as {
            operators: OperatorProfile[];
            pagination: { total: number; page: number; limit: number; pages: number };
        }),

    getOperator: (id: string) =>
        apiClient.get(`/admin/operators/${id}`).then((r) => r.data.data.operator as OperatorProfile),

    adminCreateOperator: (data: {
        email: string; password: string; name?: string; phone?: string;
        companyName: string; licenseNumber: string; contactPerson?: string; commissionRate?: number;
    }) => apiClient.post('/admin/operators', data).then((r) => r.data.data.operator as OperatorProfile),

    approveOperator: (id: string, commissionRate = 10) =>
        apiClient.patch(`/admin/operators/${id}/approve`, { commissionRate }).then((r) => r.data.data.operator as OperatorProfile),

    rejectOperator: (id: string, reason: string) =>
        apiClient.patch(`/admin/operators/${id}/reject`, { reason }).then((r) => r.data.data.operator as OperatorProfile),

    suspendOperator: (id: string, reason: string) =>
        apiClient.patch(`/admin/operators/${id}/suspend`, { reason }).then((r) => r.data.data.operator as OperatorProfile),

    unsuspendOperator: (id: string) =>
        apiClient.patch(`/admin/operators/${id}/unsuspend`).then((r) => r.data.data.operator as OperatorProfile),

    updateOperatorCommission: (id: string, commissionRate: number) =>
        apiClient.patch(`/admin/operators/${id}/commission`, { commissionRate }).then((r) => r.data.data.operator as OperatorProfile),

    updateOperator: (id: string, data: Partial<OperatorProfile>) =>
        apiClient.put(`/admin/operators/${id}`, data).then((r) => r.data.data.operator as OperatorProfile),

    deleteOperator: (id: string) =>
        apiClient.delete(`/admin/operators/${id}`).then((r) => r.data),

    triggerPasswordReset: (id: string) =>
        apiClient.post(`/admin/operators/${id}/password-reset`).then((r) => r.data.data),

    getAuditLogs: (params?: { page?: number; limit?: number; action?: string }) =>
        apiClient.get('/admin/audit-logs', { params }).then((r) => r.data.data as {
            logs: AuditLogEntry[];
            pagination: { total: number; page: number; limit: number; pages: number };
        }),

    // Admin login verification (called after Firebase sign-in to confirm admin role)
    adminLoginVerify: () =>
        apiClient.post('/admin/login-verify').then((r) => r.data.data as { verified: boolean; role: string; email: string }),

    // Block/Unblock operator (updates both Operator.status AND User.status for immediate revocation)
    blockOperator: (id: string) =>
        apiClient.patch(`/admin/operators/${id}/block`).then((r) => r.data),
    unblockOperator: (id: string) =>
        apiClient.patch(`/admin/operators/${id}/unblock`).then((r) => r.data),

    // Public operator registration (no auth token — called before sign-in)
    registerOperatorPublic: (data: {
        email: string; password: string; name: string;
        phone: string; companyName: string; licenseNumber: string; contactPerson?: string;
    }) =>
        apiClient.post('/auth/register-operator', data, {
            headers: { Authorization: undefined }
        }).then((r) => r.data as { success: boolean; data: { operator: { id: string; status: string }; user: { id: string; email: string; role: string } }; message: string }),

    // ─── New: Admin Payment Ledger ──────────────────────────────────────────
    getAdminPayments: (params?: {
        page?: number; limit?: number; status?: string;
        search?: string; from?: string; to?: string; operatorId?: string;
    }) => apiClient.get('/admin/payments', { params }).then((r) => r.data.data as {
        payments: PaymentRecord[];
        pagination: { total: number; page: number; limit: number; pages: number };
    }),

    // ─── New: Platform Analytics ────────────────────────────────────────────
    getPlatformAnalytics: () =>
        apiClient.get('/admin/analytics').then((r) => r.data.data.analytics as PlatformAnalytics),

    // ─── New: Rich Operator Details ─────────────────────────────────────────
    getOperatorDetails: (id: string) =>
        apiClient.get(`/admin/operators/${id}/details`).then((r) => r.data.data as OperatorDetails),

    // ─── New: Platform Config ────────────────────────────────────────────────
    getPlatformConfig: () =>
        apiClient.get('/config').then((r) => r.data.data.config as Record<string, unknown>),

    updatePlatformConfig: (pairs: { key: string; value: unknown }[]) =>
        apiClient.put('/admin/config', { pairs }).then((r) => r.data.data.config as Record<string, unknown>),

    // ─── Admin Config: full metadata view ────────────────────────────────────
    getAdminConfig: () =>
        apiClient.get('/admin/config').then((r) => r.data.data.entries as Array<{
            _id: string; key: string; value: unknown; category?: string;
            updatedBy?: { name: string; email: string } | null;
            updatedAt: string; createdAt: string;
        }>),

    // ─── Config Snapshots (for rollback) ─────────────────────────────────────
    getConfigSnapshots: () =>
        apiClient.get('/admin/config/snapshots').then((r) => r.data.data.snapshots as Array<{
            _id: string;
            configMap: Record<string, unknown>;
            savedBy: { name: string; email: string } | null;
            changedKeys: string[];
            note: string;
            createdAt: string;
        }>),

    restoreConfigSnapshot: (snapshotId: string) =>
        apiClient.post(`/admin/config/restore/${snapshotId}`).then((r) => r.data.data.config as Record<string, unknown>),

    // ─── New: Operator Routes & Analytics ────────────────────────────────────
    getOperatorRoutes: () =>
        apiClient.get('/operator/routes').then((r) => r.data.data.routes as OperatorRoute[]),

    getOperatorAnalytics: () =>
        apiClient.get('/operator/analytics').then((r) => r.data.data.analytics as OperatorAnalytics),

    // Enquiries
    getEnquiries: (params?: { status?: string; page?: number; limit?: number }) =>
        apiClient.get('/enquiries', { params }).then((r) => r.data as { success: boolean; data: any[]; message: string }),

    updateEnquiryStatus: (id: string, status: string) =>
        apiClient.patch(`/enquiries/${id}`, { status }).then((r) => r.data),

    deleteEnquiry: (id: string) =>
        apiClient.delete(`/enquiries/${id}`).then((r) => r.data),

    submitEnquiry: (data: any) =>
        apiClient.post('/enquiries', data).then((r) => r.data as { success: boolean; message: string }),

    // Enquiry Packages
    getActiveEnquiryPackages: () =>
        apiClient.get('/enquiry-packages/active').then((r) => r.data as { success: boolean; data: any[] }),

    getAllEnquiryPackages: () =>
        apiClient.get('/enquiry-packages').then((r) => r.data as { success: boolean; data: any[] }),

    createEnquiryPackage: (data: any) =>
        apiClient.post('/enquiry-packages', data).then((r) => r.data),

    updateEnquiryPackage: (id: string, data: any) =>
        apiClient.patch(`/enquiry-packages/${id}`, data).then((r) => r.data),

    deleteEnquiryPackage: (id: string) =>
        apiClient.delete(`/enquiry-packages/${id}`).then((r) => r.data),

    // Dynamic Pricing
    getPricingDataPublic: () =>
        apiClient.get('/pricing/data').then((r) => r.data as { success: boolean; data: { cards: PricingCard[]; helicopterRoutes: HelicopterRoute[] } }),

    getAdminPricingCards: () =>
        apiClient.get('/pricing/cards').then((r) => r.data as { success: boolean; data: PricingCard[] }),

    createPricingCard: (data: Partial<PricingCard>) =>
        apiClient.post('/pricing/cards', data).then((r) => r.data as { success: boolean; data: PricingCard }),

    updatePricingCard: (id: string, data: Partial<PricingCard>) =>
        apiClient.patch(`/pricing/cards/${id}`, data).then((r) => r.data as { success: boolean; data: PricingCard }),

    deletePricingCard: (id: string) =>
        apiClient.delete(`/pricing/cards/${id}`).then((r) => r.data as { success: boolean; message: string }),

    getAdminHelicopterRoutes: () =>
        apiClient.get('/pricing/helicopter-routes').then((r) => r.data as { success: boolean; data: HelicopterRoute[] }),

    createHelicopterRoute: (data: Partial<HelicopterRoute>) =>
        apiClient.post('/pricing/helicopter-routes', data).then((r) => r.data as { success: boolean; data: HelicopterRoute }),

    updateHelicopterRoute: (id: string, data: Partial<HelicopterRoute>) =>
        apiClient.patch(`/pricing/helicopter-routes/${id}`, data).then((r) => r.data as { success: boolean; data: HelicopterRoute }),

    deleteHelicopterRoute: (id: string) =>
        apiClient.delete(`/pricing/helicopter-routes/${id}`).then((r) => r.data as { success: boolean; message: string }),
};

export default api;

// ─── New TypeScript Interfaces ─────────────────────────────────────────────────

export interface PaymentRecord {
    _id: string;
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    status: 'created' | 'paid' | 'failed' | 'refunded';
    amount: number;
    currency: string;
    createdAt: string;
    refundId?: string;
    refundAmount?: number;
    booking: { _id: string; seats: number; status: string } | null;
    user: { name: string; email: string; phone?: string } | null;
    operator: { companyName: string } | null;
    route: { from: string; to: string; departureTime: string } | null;
}

export interface PlatformAnalytics {
    revenueByMonth: { month: string; revenue: number; count: number }[];
    bookingsByStatus: Record<string, number>;
    operatorBreakdown: { companyName: string; revenue: number; bookings: number }[];
    topRoutes: { from: string; to: string; count: number }[];
}

export interface OperatorAnalytics {
    revenueByMonth: { month: string; revenue: number; bookings: number }[];
    seatUtilization: number;
    cancellationRate: number;
    popularRoutes: { from: string; to: string; count: number }[];
    monthlySummary: { month: string; bookings: number; revenue: number; cancellations: number }[];
}

export interface OperatorRoute {
    _id: string;
    from: string;
    to: string;
    departureTime: string;
    arrivalTime: string;
    basePrice: number;
    currency: string;
    totalSeats: number;
    bookedSeats: number;
    status: 'active' | 'inactive';
    createdAt: string;
}

export interface OperatorDetails {
    operator: OperatorProfile;
    recentBookings: {
        _id: string;
        user: { name: string; email: string } | null;
        route: { from: string; to: string; departureTime: string } | null;
        payment: { razorpayPaymentId?: string; status: string; amount: number } | null;
        seats: number;
        amount: number;
        status: string;
        createdAt: string;
    }[];
    revenueSummary: {
        total: number;
        monthly: { month: string; revenue: number }[];
    };
    routeCount: number;
}

export interface PricingCard {
    _id: string;
    title: string;
    category: 'tour' | 'trek';
    price: string;
    originalPrice?: string;
    priceUnit: string;
    duration?: string;
    features: string[];
    isBestSeller: boolean;
    discountText?: string;
    isActive: boolean;
    displayOrder: number;
    createdAt: string;
    updatedAt: string;
}

export interface HelicopterRoute {
    _id: string;
    route: string;
    type: string;
    price: string;
    originalPrice?: string;
    isActive: boolean;
    displayOrder: number;
    createdAt: string;
    updatedAt: string;
}

