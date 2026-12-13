import { useState, useEffect, useCallback } from 'react';
import { BarChart2, TrendingUp, Loader2, AlertCircle, MapPin } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Skeleton } from '../../ui/skeleton';
import { api, type PlatformAnalytics } from '../../../../lib/api';
import { getLocationName } from '../../../../lib/locations';
import {
    LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, Legend, Cell
} from 'recharts';

const BAR_COLORS = ['#2563eb', '#16a34a', '#dc2626', '#d97706', '#7c3aed'];

export function AnalyticsTab() {
    const [analytics, setAnalytics] = useState<PlatformAnalytics | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchAnalytics = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await api.getPlatformAnalytics();
            setAnalytics(data);
        } catch (err: unknown) {
            setError((err as { message?: string })?.message || 'Failed to load analytics');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchAnalytics(); }, [fetchAnalytics]);

    if (loading) {
        return (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {Array.from({ length: 4 }).map((_, i) => (
                    <Card key={i}><CardContent className="p-6"><Skeleton className="h-48 w-full" /></CardContent></Card>
                ))}
            </div>
        );
    }

    if (error) {
        return (
            <Card><CardContent className="flex items-center gap-2 text-red-600 py-12 px-6">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <span>{error}</span>
            </CardContent></Card>
        );
    }

    if (!analytics) return null;

    // Transform bookingsByStatus into chart-friendly data
    const bookingStatusData = Object.entries(analytics.bookingsByStatus).map(([status, count]) => ({
        status, count
    }));

    const totalRevenue = analytics.revenueByMonth.reduce((s, m) => s + m.revenue, 0);
    const totalBookings = analytics.revenueByMonth.reduce((s, m) => s + m.count, 0);

    return (
        <div className="space-y-6">
            {/* Summary KPIs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-blue-50 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-blue-700">₹{(totalRevenue / 100000).toFixed(1)}L</p>
                    <p className="text-xs text-blue-600 mt-1">Total Revenue</p>
                </div>
                <div className="bg-green-50 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-green-700">{totalBookings}</p>
                    <p className="text-xs text-green-600 mt-1">Total Bookings</p>
                </div>
                <div className="bg-purple-50 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-purple-700">{analytics.operatorBreakdown.length}</p>
                    <p className="text-xs text-purple-600 mt-1">Active Operators</p>
                </div>
                <div className="bg-amber-50 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-amber-700">{analytics.topRoutes.length}</p>
                    <p className="text-xs text-amber-600 mt-1">Active Routes</p>
                </div>
            </div>

            {/* Monthly Revenue Line Chart */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                        <TrendingUp className="h-5 w-5 text-blue-600" /> Monthly Revenue
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {analytics.revenueByMonth.length === 0 ? (
                        <p className="text-center text-slate-500 py-8">No revenue data available yet</p>
                    ) : (
                        <ResponsiveContainer width="100%" height={240}>
                            <LineChart data={analytics.revenueByMonth}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                                <YAxis tick={{ fontSize: 11 }} width={60} tickFormatter={(v) => `₹${(v / 100).toLocaleString()}`} />
                                <Tooltip formatter={(v: number) => [`₹${(v / 100).toLocaleString('en-IN')}`, 'Revenue']} />
                                <Legend />
                                <Line type="monotone" dataKey="revenue" name="Revenue (paise→₹)" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                                <Line type="monotone" dataKey="count" name="Bookings" stroke="#16a34a" strokeWidth={2} dot={{ r: 3 }} strokeDasharray="4 2" yAxisId="right" hide />
                            </LineChart>
                        </ResponsiveContainer>
                    )}
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Booking Status Bar Chart */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <BarChart2 className="h-5 w-5 text-purple-600" /> Bookings by Status
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {bookingStatusData.length === 0 ? (
                            <p className="text-center text-slate-500 py-8">No booking data yet</p>
                        ) : (
                            <ResponsiveContainer width="100%" height={200}>
                                <BarChart data={bookingStatusData} layout="vertical" margin={{ left: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                                    <XAxis type="number" tick={{ fontSize: 11 }} />
                                    <YAxis type="category" dataKey="status" tick={{ fontSize: 11 }} width={70} />
                                    <Tooltip />
                                    <Bar dataKey="count" name="Bookings" radius={[0, 4, 4, 0]}>
                                        {bookingStatusData.map((_, index) => (
                                            <Cell key={index} fill={BAR_COLORS[index % BAR_COLORS.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        )}
                    </CardContent>
                </Card>

                {/* Top Operators */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <TrendingUp className="h-5 w-5 text-green-600" /> Top Operators by Revenue
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {analytics.operatorBreakdown.length === 0 ? (
                            <p className="text-center text-slate-500 py-8">No operator data yet</p>
                        ) : (
                            <div className="space-y-3">
                                {analytics.operatorBreakdown.slice(0, 6).map((op, i) => {
                                    const maxRevenue = analytics.operatorBreakdown[0]?.revenue || 1;
                                    const pct = (op.revenue / maxRevenue) * 100;
                                    return (
                                        <div key={i}>
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="text-sm font-medium text-slate-700 truncate max-w-[60%]">{op.companyName}</span>
                                                <span className="text-sm font-semibold text-slate-900">₹{(op.revenue / 100).toLocaleString('en-IN')}</span>
                                            </div>
                                            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full rounded-full transition-all"
                                                    style={{ width: `${pct}%`, backgroundColor: BAR_COLORS[i % BAR_COLORS.length] }}
                                                />
                                            </div>
                                            <p className="text-xs text-slate-500 mt-0.5">{op.bookings} bookings</p>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Popular Routes */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                        <MapPin className="h-5 w-5 text-amber-600" /> Popular Routes
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {analytics.topRoutes.length === 0 ? (
                        <p className="text-center text-slate-500 py-8">No route data yet</p>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {analytics.topRoutes.slice(0, 9).map((route, i) => (
                                <div key={i} className="flex items-center justify-between bg-slate-50 rounded-lg p-3">
                                    <span className="text-sm font-medium text-slate-700">
                                        {getLocationName(route.from)} → {getLocationName(route.to)}
                                    </span>
                                    <span className="ml-2 bg-blue-100 text-blue-700 text-xs font-bold px-2 py-0.5 rounded-full">
                                        {route.count}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
