import { useState, useEffect, useCallback } from 'react';
import {
    X, Loader2, TrendingUp, MapPin, Calendar, Users,
    CheckCircle, Ban, Key, Building2, FileText, Phone
} from 'lucide-react';
import { Button } from '../../ui/button';
import { Badge } from '../../ui/badge';
import { Skeleton } from '../../ui/skeleton';
import { api, type OperatorDetails } from '../../../../lib/api';
import { getLocationName } from '../../../../lib/locations';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

const STATUS_BADGE: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700',
    active: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
    suspended: 'bg-slate-100 text-slate-600',
};

const BOOKING_STATUS_COLORS: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700',
    paid: 'bg-blue-100 text-blue-700',
    confirmed: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
};

interface OperatorDetailModalProps {
    operatorId: string;
    onClose: () => void;
    onApprove: (id: string) => void;
    onSuspendRequest: (id: string) => void;
    onPasswordReset: (id: string) => void;
    actionLoading: string | null;
}

export function OperatorDetailModal({
    operatorId, onClose, onApprove, onSuspendRequest, onPasswordReset, actionLoading
}: OperatorDetailModalProps) {
    const [details, setDetails] = useState<OperatorDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchDetails = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await api.getOperatorDetails(operatorId);
            setDetails(data);
        } catch (err: unknown) {
            setError((err as { message?: string })?.message || 'Failed to load operator details');
        } finally {
            setLoading(false);
        }
    }, [operatorId]);

    useEffect(() => { fetchDetails(); }, [fetchDetails]);

    const op = details?.operator;

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl my-8">
                {/* Modal Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b bg-gradient-to-r from-[#1e3a8a] to-[#2563eb] rounded-t-2xl">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                            <Building2 className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-white">
                                {loading ? 'Loading...' : op?.companyName || 'Operator Details'}
                            </h2>
                            <p className="text-white/70 text-xs">{op?.user?.email}</p>
                        </div>
                    </div>
                    <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:bg-white/20">
                        <X className="h-5 w-5" />
                    </Button>
                </div>

                <div className="p-6 space-y-6">
                    {loading ? (
                        <div className="space-y-4">
                            {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
                        </div>
                    ) : error ? (
                        <div className="text-center py-8 text-red-600">
                            <p>{error}</p>
                            <Button className="mt-4" onClick={fetchDetails}>Retry</Button>
                        </div>
                    ) : op && details ? (
                        <>
                            {/* Profile Info */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="bg-slate-50 rounded-xl p-4 space-y-2">
                                    <h3 className="font-semibold text-slate-800 text-sm uppercase tracking-wide">Profile</h3>
                                    <div className="flex items-center gap-2 text-sm">
                                        <Building2 className="h-4 w-4 text-slate-400" />
                                        <span className="text-slate-700">{op.companyName}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm">
                                        <FileText className="h-4 w-4 text-slate-400" />
                                        <span className="text-slate-700 font-mono text-xs">{op.licenseNumber}</span>
                                    </div>
                                    {op.contactPerson && (
                                        <div className="flex items-center gap-2 text-sm">
                                            <Users className="h-4 w-4 text-slate-400" />
                                            <span className="text-slate-700">{op.contactPerson}</span>
                                        </div>
                                    )}
                                    {(op.phone || op.user?.phone) && (
                                        <div className="flex items-center gap-2 text-sm">
                                            <Phone className="h-4 w-4 text-slate-400" />
                                            <span className="text-slate-700">{op.phone || op.user?.phone}</span>
                                        </div>
                                    )}
                                </div>

                                <div className="bg-slate-50 rounded-xl p-4 space-y-2">
                                    <h3 className="font-semibold text-slate-800 text-sm uppercase tracking-wide">Account</h3>
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm text-slate-600">Status:</span>
                                        <Badge className={`text-xs ${STATUS_BADGE[op.status] || 'bg-slate-100 text-slate-600'}`}>{op.status}</Badge>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm">
                                        <span className="text-slate-600">Commission:</span>
                                        <span className="font-semibold text-slate-800">{op.commissionRate}%</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm">
                                        <span className="text-slate-600">Routes:</span>
                                        <span className="font-semibold text-slate-800">{details.routeCount}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm">
                                        <Calendar className="h-4 w-4 text-slate-400" />
                                        <span className="text-slate-600">Joined {new Date(op.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Revenue Summary + Chart */}
                            {details.revenueSummary.monthly.length > 0 && (
                                <div className="bg-slate-50 rounded-xl p-4">
                                    <div className="flex items-center justify-between mb-3">
                                        <h3 className="font-semibold text-slate-800 text-sm uppercase tracking-wide flex items-center gap-2">
                                            <TrendingUp className="h-4 w-4" /> Revenue
                                        </h3>
                                        <span className="text-lg font-bold text-slate-900">
                                            ₹{(details.revenueSummary.total / 100).toLocaleString('en-IN')}
                                        </span>
                                    </div>
                                    <ResponsiveContainer width="100%" height={140}>
                                        <LineChart data={details.revenueSummary.monthly}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                            <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                                            <YAxis tick={{ fontSize: 10 }} width={50} tickFormatter={(v) => `₹${(v / 100).toLocaleString()}`} />
                                            <Tooltip formatter={(v: number) => [`₹${(v / 100).toLocaleString()}`, 'Revenue']} />
                                            <Line type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={2} dot={false} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            )}

                            {/* Recent Bookings */}
                            {details.recentBookings.length > 0 && (
                                <div>
                                    <h3 className="font-semibold text-slate-800 text-sm uppercase tracking-wide mb-3">Recent Bookings</h3>
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-sm">
                                            <thead>
                                                <tr className="border-b text-left text-xs text-slate-500 uppercase">
                                                    <th className="pb-2 pr-4">Passenger</th>
                                                    <th className="pb-2 pr-4">Route</th>
                                                    <th className="pb-2 pr-4">Amount</th>
                                                    <th className="pb-2">Status</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                                {details.recentBookings.slice(0, 8).map((b) => (
                                                    <tr key={b._id}>
                                                        <td className="py-2 pr-4">
                                                            <div>{b.user?.name || '—'}</div>
                                                            <div className="text-xs text-slate-400">{b.user?.email}</div>
                                                        </td>
                                                        <td className="py-2 pr-4 text-xs">
                                                            {b.route ? (
                                                                <span className="flex items-center gap-1">
                                                                    <MapPin className="h-3 w-3 text-slate-400" />
                                                                    {getLocationName(b.route.from)} → {getLocationName(b.route.to)}
                                                                </span>
                                                            ) : '—'}
                                                        </td>
                                                        <td className="py-2 pr-4 font-semibold">
                                                            ₹{(b.amount / 100).toLocaleString('en-IN')}
                                                        </td>
                                                        <td className="py-2">
                                                            <Badge className={`text-xs ${BOOKING_STATUS_COLORS[b.status] || 'bg-slate-100 text-slate-600'}`}>
                                                                {b.status}
                                                            </Badge>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}

                            {/* Action Buttons */}
                            <div className="flex gap-3 pt-2 border-t flex-wrap">
                                {op.status === 'pending' && (
                                    <Button
                                        className="bg-green-600 hover:bg-green-700"
                                        onClick={() => onApprove(op._id)}
                                        disabled={!!actionLoading}
                                    >
                                        {actionLoading?.includes(':approve') ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle className="h-4 w-4 mr-2" />}
                                        Approve Operator
                                    </Button>
                                )}
                                {op.status === 'active' && (
                                    <Button
                                        variant="outline" className="text-red-600 border-red-200 hover:bg-red-50"
                                        onClick={() => onSuspendRequest(op._id)}
                                        disabled={!!actionLoading}
                                    >
                                        <Ban className="h-4 w-4 mr-2" /> Suspend
                                    </Button>
                                )}
                                <Button
                                    variant="outline" className="text-blue-600 border-blue-200 hover:bg-blue-50"
                                    onClick={() => onPasswordReset(op._id)}
                                    disabled={!!actionLoading}
                                >
                                    <Key className="h-4 w-4 mr-2" /> Reset Password
                                </Button>
                                <Button variant="outline" onClick={onClose} className="ml-auto">Close</Button>
                            </div>
                        </>
                    ) : null}
                </div>
            </div>
        </div>
    );
}
