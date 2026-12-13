import { useState, useEffect, useCallback } from 'react';
import {
    Plane, TrendingUp, Users, DollarSign, Plus, BarChart3,
    Loader2, AlertCircle, X, Check, Clock, MapPin,
    ShieldAlert, ShieldX, LogOut, Home, ChevronRight
} from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Skeleton } from '../ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { LocationSelect } from '../ui/location-select';
import { getLocationName } from '../../../lib/locations';
import { useAuth } from '../../../contexts/AuthContext';
import { api, type OperatorRoute, type OperatorAnalytics } from '../../../lib/api';
import { BookingDetailModal } from './operator/BookingDetailModal';
import { RoutesTab } from './operator/RoutesTab';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, Legend
} from 'recharts';

// ── Types ─────────────────────────────────────────────────────────────────────

interface Booking {
    _id: string;
    route?: { from: string; to: string; departureTime: string; arrivalTime?: string; basePrice: number } | null;
    user?: { name?: string; email: string; phone?: string } | null;
    payment?: { razorpayOrderId?: string; razorpayPaymentId?: string; status: string; amount: number } | null;
    seats: number;
    status: string;
    createdAt: string;
    amount?: number;
}

interface RouteForm {
    routeId?: string;
    from: string;
    to: string;
    departureTime: string;
    arrivalTime: string;
    basePrice: string;
    totalSeats: string;
    currency: string;
}

const EMPTY_FORM: RouteForm = {
    from: '', to: '', departureTime: '', arrivalTime: '',
    basePrice: '', totalSeats: '', currency: 'INR'
};

// Subtle, muted status badge styles
const BOOKING_STATUS_STYLES: Record<string, { bg: string; text: string; dot: string }> = {
    pending: { bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-400' },
    paid: { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' },
    confirmed: { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' },
    cancelled: { bg: 'bg-red-50', text: 'text-red-600', dot: 'bg-red-400' },
};

// ── Minimal Status Badge ───────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
    const s = BOOKING_STATUS_STYLES[status] ?? { bg: 'bg-slate-50', text: 'text-slate-600', dot: 'bg-slate-400' };
    return (
        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium ${s.bg} ${s.text}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
            {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
    );
}

// ── KPI Card ──────────────────────────────────────────────────────────────────

interface KpiProps {
    label: string;
    value: React.ReactNode;
    sub?: string;
    icon: React.ReactNode;
    loading?: boolean;
}

function KpiCard({ label, value, sub, icon, loading }: KpiProps) {
    return (
        <Card className="bg-white border border-slate-200 shadow-none hover:shadow-sm transition-shadow duration-200">
            <CardContent className="p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</p>
                        <div className="mt-1.5 text-2xl font-semibold text-slate-900 leading-tight">
                            {loading ? <Skeleton className="h-7 w-20 mt-1" /> : value}
                        </div>
                        {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
                    </div>
                    <div className="w-9 h-9 bg-slate-100 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                        {icon}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

// ── Component ─────────────────────────────────────────────────────────────────

export function OperatorDashboard() {
    const { profile, firebaseUser, logout } = useAuth();

    // Bookings
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [bookingsLoading, setBookingsLoading] = useState(true);
    const [bookingsError, setBookingsError] = useState<string | null>(null);
    const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

    // Routes (for KPI count)
    const [routes, setRoutes] = useState<OperatorRoute[]>([]);
    const [routesLoading, setRoutesLoading] = useState(true);

    // Analytics
    const [analytics, setAnalytics] = useState<OperatorAnalytics | null>(null);
    const [analyticsLoading, setAnalyticsLoading] = useState(false);
    const [analyticsLoaded, setAnalyticsLoaded] = useState(false);

    // Route Form
    const [showRouteForm, setShowRouteForm] = useState(false);
    const [routeForm, setRouteForm] = useState<RouteForm>(EMPTY_FORM);
    const [routeLoading, setRouteLoading] = useState(false);
    const [routeError, setRouteError] = useState<string | null>(null);
    const [routeSuccess, setRouteSuccess] = useState(false);

    const displayName = profile?.operator?.companyName || profile?.name || firebaseUser?.displayName || 'Operator';

    // ── Approval state ─────────────────────────────────────────────────────────

    const operatorStatus = profile?.operator?.status;
    const isPending = operatorStatus === 'pending' || (!operatorStatus && bookingsError?.toLowerCase().includes('pending'));
    const isSuspended = operatorStatus === 'suspended' || (!operatorStatus && bookingsError?.toLowerCase().includes('suspended'));
    const isRejected = operatorStatus === 'rejected' || (!operatorStatus && bookingsError?.toLowerCase().includes('rejected'));
    const isBlocked = isPending || isSuspended || isRejected;

    // ── Data Fetching ──────────────────────────────────────────────────────────

    const fetchBookings = useCallback(async () => {
        setBookingsLoading(true);
        setBookingsError(null);
        try {
            const data = await api.getOperatorBookings();
            setBookings(data || []);
        } catch (err: unknown) {
            setBookingsError((err as { message?: string })?.message || 'Failed to load bookings');
        } finally {
            setBookingsLoading(false);
        }
    }, []);

    const fetchRoutes = useCallback(async () => {
        setRoutesLoading(true);
        try {
            const data = await api.getOperatorRoutes();
            setRoutes(data || []);
        } catch { /* silent */ }
        finally { setRoutesLoading(false); }
    }, []);

    const fetchAnalytics = useCallback(async () => {
        if (analyticsLoaded) return;
        setAnalyticsLoading(true);
        try {
            const data = await api.getOperatorAnalytics();
            setAnalytics(data);
            setAnalyticsLoaded(true);
        } catch { /* silent */ }
        finally { setAnalyticsLoading(false); }
    }, [analyticsLoaded]);

    useEffect(() => {
        fetchBookings();
        if (!isBlocked) fetchRoutes();
    }, [fetchBookings, fetchRoutes, isBlocked]);

    // ── Derived Metrics ────────────────────────────────────────────────────────

    const totalRevenue = bookings
        .filter((b) => ['paid', 'confirmed'].includes(b.status))
        .reduce((sum, b) => {
            if (b.amount) return sum + (b.amount > 100000 ? b.amount / 100 : b.amount);
            return sum + (b.route?.basePrice || 0) * b.seats;
        }, 0);

    const totalPassengers = bookings.reduce((sum, b) => sum + b.seats, 0);

    // ── Route Form ─────────────────────────────────────────────────────────────

    const handleRouteSubmit = async () => {
        setRouteLoading(true);
        setRouteError(null);
        setRouteSuccess(false);
        try {
            await api.upsertRoute({
                ...(routeForm.routeId ? { routeId: routeForm.routeId } : {}),
                from: routeForm.from,
                to: routeForm.to,
                departureTime: routeForm.departureTime,
                arrivalTime: routeForm.arrivalTime,
                basePrice: Number(routeForm.basePrice),
                totalSeats: Number(routeForm.totalSeats),
                currency: routeForm.currency,
                status: 'active',
            });
            setRouteSuccess(true);
            setRouteForm(EMPTY_FORM);
            setShowRouteForm(false);
            await Promise.all([fetchBookings(), fetchRoutes()]);
            setTimeout(() => setRouteSuccess(false), 3000);
        } catch (err: unknown) {
            setRouteError((err as { message?: string })?.message || 'Failed to save route');
        } finally {
            setRouteLoading(false);
        }
    };

    const openEditRoute = (route: OperatorRoute) => {
        const toLocalDatetime = (iso: string) => {
            if (!iso) return '';
            const d = new Date(iso);
            const pad = (n: number) => String(n).padStart(2, '0');
            return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
        };
        setRouteForm({
            routeId: route._id,
            from: route.from,
            to: route.to,
            departureTime: toLocalDatetime(route.departureTime),
            arrivalTime: toLocalDatetime(route.arrivalTime || ''),
            basePrice: String(route.basePrice),
            totalSeats: String(route.totalSeats),
            currency: 'INR',
        });
        setShowRouteForm(true);
        setRouteError(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSignOut = async () => {
        try { await logout(); }
        catch { /* ignore */ }
    };

    const handleGoHome = () => {
        // Navigate to home without full reload; App.tsx handles hash-less URL as home
        window.location.href = '/';
    };

    const formatDate = (iso: string) =>
        new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

    // ── Render ─────────────────────────────────────────────────────────────────

    return (
        <div className="min-h-screen bg-[#f8fafc]">
            {/* Booking Detail Modal */}
            {selectedBooking && (
                <BookingDetailModal
                    booking={selectedBooking}
                    onClose={() => setSelectedBooking(null)}
                />
            )}

            {/* ── Header ──────────────────────────────────────────────────────── */}
            <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
                    {/* Brand + Context */}
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="w-7 h-7 bg-[#1e3a8a] rounded-md flex items-center justify-center shrink-0">
                            <Plane className="h-3.5 w-3.5 text-white" />
                        </div>
                        <div className="flex items-center gap-1.5 text-sm min-w-0">
                            <span className="font-semibold text-slate-800 truncate">MapsMyWay</span>
                            <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                            <span className="text-slate-500 truncate hidden sm:block">{displayName}</span>
                        </div>
                        {operatorStatus && (
                            <span className={`hidden sm:inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full border ${operatorStatus === 'active' || operatorStatus === 'approved'
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-amber-50 text-amber-700 border-amber-200'
                                }`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${operatorStatus === 'active' || operatorStatus === 'approved' ? 'bg-emerald-500' : 'bg-amber-400'}`} />
                                {operatorStatus}
                            </span>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1">
                        {!isBlocked && (
                            <button
                                onClick={() => { setShowRouteForm(true); setRouteForm(EMPTY_FORM); setRouteError(null); }}
                                className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium bg-[#1e3a8a] text-white px-3 py-1.5 rounded-md hover:bg-[#1e3a8a]/90 transition-colors mr-2"
                            >
                                <Plus className="h-3.5 w-3.5" />
                                Add Route
                            </button>
                        )}
                        <button
                            onClick={handleGoHome}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-md hover:bg-slate-100 transition-colors"
                        >
                            <Home className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Home</span>
                        </button>
                        <button
                            onClick={handleSignOut}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-md hover:bg-slate-100 transition-colors"
                        >
                            <LogOut className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Logout</span>
                        </button>
                    </div>
                </div>
            </header>

            {/* ── Status Banners ───────────────────────────────────────────────── */}
            {isPending && (
                <div className="bg-amber-50 border-b border-amber-100">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center gap-2.5">
                        <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0" />
                        <p className="text-sm text-amber-800">
                            <span className="font-medium">Pending approval —</span>{' '}
                            your account is under review. Features will unlock once approved.
                        </p>
                    </div>
                </div>
            )}
            {isSuspended && (
                <div className="bg-slate-800 border-b border-slate-700">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center gap-2.5">
                        <ShieldX className="h-4 w-4 text-red-400 shrink-0" />
                        <p className="text-sm text-slate-200">
                            <span className="font-medium">Account suspended —</span>{' '}
                            contact support. {profile?.operator?.suspensionReason ? `Reason: ${profile.operator.suspensionReason}` : ''}
                        </p>
                    </div>
                </div>
            )}
            {isRejected && (
                <div className="bg-red-800 border-b border-red-700">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center gap-2.5">
                        <ShieldX className="h-4 w-4 text-red-200 shrink-0" />
                        <p className="text-sm text-red-100">
                            <span className="font-medium">Application rejected —</span>{' '}
                            {profile?.operator?.rejectionReason || 'contact support@mapsmyway.com'}
                        </p>
                    </div>
                </div>
            )}

            {/* ── Page Body ───────────────────────────────────────────────────── */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">

                {/* Page title row */}
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h1 className="text-lg font-semibold text-slate-900">Operator Dashboard</h1>
                        <p className="text-sm text-slate-500 mt-0.5">{displayName}</p>
                    </div>
                    {/* Mobile Add Route */}
                    {!isBlocked && (
                        <button
                            onClick={() => { setShowRouteForm(true); setRouteForm(EMPTY_FORM); setRouteError(null); }}
                            className="sm:hidden inline-flex items-center gap-1.5 text-xs font-medium bg-[#1e3a8a] text-white px-3 py-1.5 rounded-md hover:bg-[#1e3a8a]/90 transition-colors"
                        >
                            <Plus className="h-3.5 w-3.5" />
                            Add Route
                        </button>
                    )}
                </div>

                {isBlocked ? (
                    /* Blocked state */
                    <div className="flex flex-col items-center justify-center py-24 text-center">
                        <div className="w-14 h-14 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                            <ShieldAlert className="h-7 w-7 text-slate-400" />
                        </div>
                        <h2 className="text-base font-semibold text-slate-800 mb-1">
                            {isPending ? 'Awaiting Approval' : isSuspended ? 'Account Suspended' : 'Application Rejected'}
                        </h2>
                        <p className="text-sm text-slate-500 max-w-xs">
                            {isPending
                                ? 'Our team will review your application within 24–48 hours.'
                                : 'Contact support@mapsmyway.com for more information.'}
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Route success banner */}
                        {routeSuccess && (
                            <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg px-4 py-2.5 text-sm mb-5">
                                <Check className="h-4 w-4 shrink-0" />
                                Route {routeForm.routeId ? 'updated' : 'created'} successfully.
                            </div>
                        )}

                        {/* ── Add / Edit Route Form ──────────────────────────── */}
                        {showRouteForm && (
                            <Card className="mb-6 bg-white border border-slate-200 shadow-none">
                                <CardHeader className="pb-4 border-b border-slate-100">
                                    <div className="flex items-center justify-between">
                                        <CardTitle className="text-sm font-semibold text-slate-800">
                                            {routeForm.routeId ? 'Edit Route' : 'Add New Route'}
                                        </CardTitle>
                                        <button
                                            onClick={() => { setShowRouteForm(false); setRouteError(null); }}
                                            className="text-slate-400 hover:text-slate-600 transition-colors p-1 rounded"
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                    </div>
                                </CardHeader>
                                <CardContent className="pt-5">
                                    {routeError && (
                                        <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2 text-sm mb-4">
                                            <AlertCircle className="h-4 w-4 shrink-0" />{routeError}
                                        </div>
                                    )}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <Label className="text-xs font-medium text-slate-600">From</Label>
                                            <LocationSelect
                                                value={routeForm.from}
                                                onChange={(v) => setRouteForm((f) => ({ ...f, from: v }))}
                                                placeholder="Select departure location"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs font-medium text-slate-600">To</Label>
                                            <LocationSelect
                                                value={routeForm.to}
                                                onChange={(v) => setRouteForm((f) => ({ ...f, to: v }))}
                                                placeholder="Select arrival location"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs font-medium text-slate-600">Departure Time</Label>
                                            <Input
                                                type="datetime-local"
                                                value={routeForm.departureTime}
                                                onChange={(e) => setRouteForm((f) => ({ ...f, departureTime: e.target.value }))}
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs font-medium text-slate-600">Arrival Time <span className="text-slate-400 font-normal">(optional)</span></Label>
                                            <Input
                                                type="datetime-local"
                                                value={routeForm.arrivalTime}
                                                onChange={(e) => setRouteForm((f) => ({ ...f, arrivalTime: e.target.value }))}
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs font-medium text-slate-600">Base Price (₹)</Label>
                                            <Input
                                                type="number" min="1"
                                                value={routeForm.basePrice}
                                                onChange={(e) => setRouteForm((f) => ({ ...f, basePrice: e.target.value }))}
                                                placeholder="e.g. 5000"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs font-medium text-slate-600">Total Seats</Label>
                                            <Input
                                                type="number" min="1" max="50"
                                                value={routeForm.totalSeats}
                                                onChange={(e) => setRouteForm((f) => ({ ...f, totalSeats: e.target.value }))}
                                                placeholder="e.g. 6"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex gap-2 mt-5 pt-4 border-t border-slate-100">
                                        <Button
                                            className="bg-[#1e3a8a] hover:bg-[#1e3a8a]/90 text-white text-sm h-9 px-4"
                                            onClick={handleRouteSubmit}
                                            disabled={routeLoading || !routeForm.from || !routeForm.to || !routeForm.departureTime || !routeForm.basePrice || !routeForm.totalSeats}
                                        >
                                            {routeLoading && <Loader2 className="h-3.5 w-3.5 animate-spin mr-2" />}
                                            {routeForm.routeId ? 'Update Route' : 'Create Route'}
                                        </Button>
                                        <Button variant="outline" className="text-sm h-9 border-slate-200" onClick={() => { setShowRouteForm(false); setRouteError(null); }}>
                                            Cancel
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* ── KPI Cards ─────────────────────────────────────── */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
                            <KpiCard
                                label="Total Revenue"
                                value={`₹${totalRevenue.toLocaleString('en-IN')}`}
                                sub="From paid bookings"
                                icon={<DollarSign className="h-4 w-4 text-slate-500" />}
                                loading={bookingsLoading}
                            />
                            <KpiCard
                                label="Total Bookings"
                                value={bookings.length}
                                sub="All time"
                                icon={<TrendingUp className="h-4 w-4 text-slate-500" />}
                                loading={bookingsLoading}
                            />
                            <KpiCard
                                label="Passengers"
                                value={totalPassengers}
                                sub="Total seats booked"
                                icon={<Users className="h-4 w-4 text-slate-500" />}
                                loading={bookingsLoading}
                            />
                            <KpiCard
                                label="Active Routes"
                                value={routes.filter((r) => r.status === 'active').length}
                                sub={`${routes.length} routes total`}
                                icon={<Plane className="h-4 w-4 text-slate-500" />}
                                loading={routesLoading}
                            />
                        </div>

                        {/* ── Tabs ──────────────────────────────────────────── */}
                        <Tabs defaultValue="bookings" className="space-y-0">
                            {/* Tab bar */}
                            <div className="border-b border-slate-200 mb-5">
                                <TabsList className="bg-transparent p-0 h-auto gap-0 rounded-none border-0 shadow-none">
                                    {[
                                        { value: 'bookings', label: 'Bookings' },
                                        { value: 'routes', label: 'Routes' },
                                        { value: 'analytics', label: 'Analytics', onClick: fetchAnalytics },
                                    ].map((tab) => (
                                        <TabsTrigger
                                            key={tab.value}
                                            value={tab.value}
                                            onClick={tab.onClick}
                                            className={[
                                                'relative px-4 py-2.5 text-sm font-medium rounded-none bg-transparent border-0 shadow-none',
                                                'text-slate-500 hover:text-slate-900 transition-colors',
                                                'data-[state=active]:text-[#1e3a8a] data-[state=active]:bg-transparent',
                                                'data-[state=active]:after:absolute data-[state=active]:after:bottom-0 data-[state=active]:after:left-0 data-[state=active]:after:right-0 data-[state=active]:after:h-0.5 data-[state=active]:after:bg-[#1e3a8a] data-[state=active]:after:content-[""] data-[state=active]:after:rounded-t',
                                            ].join(' ')}
                                        >
                                            {tab.label}
                                        </TabsTrigger>
                                    ))}
                                </TabsList>
                            </div>

                            {/* ── Bookings Tab ───────────────────────────────── */}
                            <TabsContent value="bookings">
                                <Card className="bg-white border border-slate-200 shadow-none">
                                    <CardHeader className="pb-3 border-b border-slate-100 px-5">
                                        <div className="flex items-center justify-between">
                                            <CardTitle className="text-sm font-semibold text-slate-800">Booking History</CardTitle>
                                            {!bookingsLoading && bookings.length > 0 && (
                                                <span className="text-xs text-slate-400">{bookings.length} total</span>
                                            )}
                                        </div>
                                    </CardHeader>
                                    <CardContent className="p-0">
                                        {bookingsError && !isBlocked ? (
                                            <div className="flex items-center gap-2 text-red-600 py-6 px-5">
                                                <AlertCircle className="h-4 w-4 shrink-0" />
                                                <span className="text-sm">{bookingsError}</span>
                                            </div>
                                        ) : bookingsLoading ? (
                                            <div className="space-y-0 px-5 py-4">
                                                {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-10 w-full mb-2" />)}
                                            </div>
                                        ) : bookings.length === 0 ? (
                                            <div className="flex flex-col items-center justify-center py-16 text-center">
                                                <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mb-3">
                                                    <TrendingUp className="h-5 w-5 text-slate-400" />
                                                </div>
                                                <p className="text-sm font-medium text-slate-700">No bookings yet</p>
                                                <p className="text-xs text-slate-400 mt-1">Bookings will appear once passengers book your routes</p>
                                            </div>
                                        ) : (
                                            <>
                                                {/* Mobile card view */}
                                                <div className="sm:hidden divide-y divide-slate-100">
                                                    {bookings.map((b) => (
                                                        <div
                                                            key={b._id}
                                                            className="px-4 py-3 cursor-pointer hover:bg-slate-50 transition-colors"
                                                            onClick={() => setSelectedBooking(b)}
                                                        >
                                                            <div className="flex items-center justify-between mb-1">
                                                                <span className="text-sm font-medium text-slate-800">
                                                                    {b.user?.name || b.user?.email || '—'}
                                                                </span>
                                                                <StatusBadge status={b.status} />
                                                            </div>
                                                            {b.route && (
                                                                <div className="flex items-center gap-1 text-xs text-slate-500 mb-1">
                                                                    <MapPin className="h-3 w-3" />
                                                                    {getLocationName(b.route.from)} → {getLocationName(b.route.to)}
                                                                </div>
                                                            )}
                                                            <div className="flex items-center justify-between text-xs text-slate-400">
                                                                <span className="flex items-center gap-1">
                                                                    <Clock className="h-3 w-3" />{formatDate(b.createdAt)}
                                                                </span>
                                                                <span>{b.seats} seat{b.seats !== 1 ? 's' : ''}</span>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>

                                                {/* Desktop table */}
                                                <div className="hidden sm:block overflow-x-auto">
                                                    <Table>
                                                        <TableHeader>
                                                            <TableRow className="bg-slate-50/60 border-b border-slate-100">
                                                                <TableHead className="text-xs font-medium text-slate-500 py-3 px-5">Passenger</TableHead>
                                                                <TableHead className="text-xs font-medium text-slate-500 py-3">Route</TableHead>
                                                                <TableHead className="text-xs font-medium text-slate-500 py-3">Date</TableHead>
                                                                <TableHead className="text-xs font-medium text-slate-500 py-3">Seats</TableHead>
                                                                <TableHead className="text-xs font-medium text-slate-500 py-3">Status</TableHead>
                                                            </TableRow>
                                                        </TableHeader>
                                                        <TableBody>
                                                            {bookings.map((b) => (
                                                                <TableRow
                                                                    key={b._id}
                                                                    className="cursor-pointer hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0"
                                                                    onClick={() => setSelectedBooking(b)}
                                                                >
                                                                    <TableCell className="py-3 px-5">
                                                                        <div className="text-sm font-medium text-slate-800">{b.user?.name || '—'}</div>
                                                                        <div className="text-xs text-slate-400">{b.user?.email}</div>
                                                                    </TableCell>
                                                                    <TableCell className="text-sm text-slate-600 py-3">
                                                                        {b.route ? (
                                                                            <span className="flex items-center gap-1">
                                                                                <MapPin className="h-3 w-3 text-slate-400 shrink-0" />
                                                                                {getLocationName(b.route.from)} → {getLocationName(b.route.to)}
                                                                            </span>
                                                                        ) : '—'}
                                                                    </TableCell>
                                                                    <TableCell className="text-sm text-slate-500 whitespace-nowrap py-3">
                                                                        {formatDate(b.createdAt)}
                                                                    </TableCell>
                                                                    <TableCell className="text-sm text-slate-700 py-3">{b.seats}</TableCell>
                                                                    <TableCell className="py-3">
                                                                        <StatusBadge status={b.status} />
                                                                    </TableCell>
                                                                </TableRow>
                                                            ))}
                                                        </TableBody>
                                                    </Table>
                                                </div>
                                            </>
                                        )}
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            {/* ── Routes Tab ─────────────────────────────────── */}
                            <TabsContent value="routes">
                                <RoutesTab
                                    onEditRoute={openEditRoute}
                                    onAddRoute={() => { setShowRouteForm(true); setRouteForm(EMPTY_FORM); setRouteError(null); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                                />
                            </TabsContent>

                            {/* ── Analytics Tab ──────────────────────────────── */}
                            <TabsContent value="analytics">
                                <div className="space-y-4">
                                    {analyticsLoading ? (
                                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                            {Array.from({ length: 3 }).map((_, i) => (
                                                <Card key={i} className="border border-slate-200 shadow-none">
                                                    <CardContent className="p-5">
                                                        <Skeleton className="h-36 w-full" />
                                                    </CardContent>
                                                </Card>
                                            ))}
                                        </div>
                                    ) : !analytics ? (
                                        <Card className="border border-slate-200 shadow-none">
                                            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                                                <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mb-3">
                                                    <BarChart3 className="h-5 w-5 text-slate-400" />
                                                </div>
                                                <p className="text-sm font-medium text-slate-700">No analytics data yet</p>
                                                <p className="text-xs text-slate-400 mt-1">Analytics appear after your first paid bookings</p>
                                            </CardContent>
                                        </Card>
                                    ) : (
                                        <>
                                            {/* Analytics KPI row */}
                                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                                {[
                                                    { label: 'Total Revenue', value: `₹${(analytics.revenueByMonth.reduce((s, m) => s + m.revenue, 0) / 100).toLocaleString('en-IN')}` },
                                                    { label: 'Bookings', value: analytics.revenueByMonth.reduce((s, m) => s + m.bookings, 0) },
                                                    { label: 'Seat Utilization', value: `${analytics.seatUtilization}%` },
                                                    { label: 'Cancellation Rate', value: `${analytics.cancellationRate}%` },
                                                ].map((kpi) => (
                                                    <div key={kpi.label} className="bg-white border border-slate-200 rounded-lg p-4 text-center">
                                                        <p className="text-xl font-semibold text-slate-900">{kpi.value}</p>
                                                        <p className="text-xs text-slate-500 mt-1">{kpi.label}</p>
                                                    </div>
                                                ))}
                                            </div>

                                            {/* Monthly Revenue Chart */}
                                            {analytics.revenueByMonth.length > 0 && (
                                                <Card className="border border-slate-200 shadow-none">
                                                    <CardHeader className="pb-2 border-b border-slate-100 px-5">
                                                        <CardTitle className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                                                            <TrendingUp className="h-4 w-4 text-slate-400" /> Monthly Revenue
                                                        </CardTitle>
                                                    </CardHeader>
                                                    <CardContent className="pt-4">
                                                        <ResponsiveContainer width="100%" height={200}>
                                                            <LineChart data={analytics.revenueByMonth}>
                                                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                                                                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                                                                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} width={60} tickFormatter={(v) => `₹${(v / 100).toLocaleString()}`} axisLine={false} tickLine={false} />
                                                                <Tooltip
                                                                    formatter={(v: number) => [`₹${(v / 100).toLocaleString('en-IN')}`, 'Revenue']}
                                                                    contentStyle={{ border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '12px', boxShadow: 'none' }}
                                                                />
                                                                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px' }} />
                                                                <Line type="monotone" dataKey="revenue" name="Revenue" stroke="#1e3a8a" strokeWidth={2} dot={{ r: 3, fill: '#1e3a8a' }} />
                                                                <Line type="monotone" dataKey="count" name="Bookings" stroke="#94a3b8" strokeWidth={1.5} dot={{ r: 2 }} strokeDasharray="4 2" />
                                                            </LineChart>
                                                        </ResponsiveContainer>
                                                    </CardContent>
                                                </Card>
                                            )}

                                            {/* Popular Routes */}
                                            {analytics.popularRoutes && analytics.popularRoutes.length > 0 && (
                                                <Card className="border border-slate-200 shadow-none">
                                                    <CardHeader className="pb-2 border-b border-slate-100 px-5">
                                                        <CardTitle className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                                                            <MapPin className="h-4 w-4 text-slate-400" /> Popular Routes
                                                        </CardTitle>
                                                    </CardHeader>
                                                    <CardContent className="pt-4 space-y-4">
                                                        {analytics.popularRoutes.map((route, i) => {
                                                            const maxCount = analytics.popularRoutes[0].count || 1;
                                                            return (
                                                                <div key={i}>
                                                                    <div className="flex justify-between mb-1.5">
                                                                        <span className="text-sm text-slate-700">
                                                                            {getLocationName(route.from)} → {getLocationName(route.to)}
                                                                        </span>
                                                                        <span className="text-xs font-medium text-slate-500">{route.count} bookings</span>
                                                                    </div>
                                                                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                                                        <div
                                                                            className="h-full bg-[#1e3a8a] rounded-full transition-all duration-700"
                                                                            style={{ width: `${(route.count / maxCount) * 100}%` }}
                                                                        />
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </CardContent>
                                                </Card>
                                            )}

                                            {/* Monthly Summary Table */}
                                            {analytics.monthlySummary && analytics.monthlySummary.length > 0 && (
                                                <Card className="border border-slate-200 shadow-none">
                                                    <CardHeader className="pb-2 border-b border-slate-100 px-5">
                                                        <CardTitle className="text-sm font-semibold text-slate-800">Monthly Summary</CardTitle>
                                                    </CardHeader>
                                                    <CardContent className="p-0 overflow-x-auto">
                                                        <Table>
                                                            <TableHeader>
                                                                <TableRow className="bg-slate-50/60 border-b border-slate-100">
                                                                    <TableHead className="text-xs font-medium text-slate-500 py-2.5 px-5">Month</TableHead>
                                                                    <TableHead className="text-xs font-medium text-slate-500 py-2.5">Revenue</TableHead>
                                                                    <TableHead className="text-xs font-medium text-slate-500 py-2.5">Bookings</TableHead>
                                                                    <TableHead className="text-xs font-medium text-slate-500 py-2.5">Cancelled</TableHead>
                                                                </TableRow>
                                                            </TableHeader>
                                                            <TableBody>
                                                                {analytics.monthlySummary.map((m, i) => (
                                                                    <TableRow key={i} className="border-b border-slate-100 last:border-0">
                                                                        <TableCell className="text-sm font-medium text-slate-800 py-3 px-5">{m.month}</TableCell>
                                                                        <TableCell className="text-sm font-semibold text-emerald-700 py-3">₹{(m.revenue / 100).toLocaleString('en-IN')}</TableCell>
                                                                        <TableCell className="text-sm text-slate-700 py-3">{m.bookings}</TableCell>
                                                                        <TableCell className="text-sm text-red-500 py-3">{m.cancellations}</TableCell>
                                                                    </TableRow>
                                                                ))}
                                                            </TableBody>
                                                        </Table>
                                                    </CardContent>
                                                </Card>
                                            )}
                                        </>
                                    )}
                                </div>
                            </TabsContent>
                        </Tabs>
                    </>
                )}
            </div>
        </div>
    );
}
