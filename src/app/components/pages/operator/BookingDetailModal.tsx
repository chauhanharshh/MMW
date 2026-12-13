import {
    X, MapPin, Clock, CreditCard, User, Phone, Mail,
    Calendar, CheckCircle, XCircle, AlertCircle, RotateCcw
} from 'lucide-react';
import { Button } from '../../ui/button';
import { Badge } from '../../ui/badge';
import { getLocationName } from '../../../../lib/locations';

interface BookingPayment {
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    status: string;
    amount: number;
}

interface BookingDetail {
    _id: string;
    user?: { name?: string; email: string; phone?: string } | null;
    route?: { from: string; to: string; departureTime: string; arrivalTime?: string; basePrice: number } | null;
    payment?: BookingPayment | null;
    seats: number;
    status: string;
    createdAt: string;
    amount?: number;
}

interface BookingDetailModalProps {
    booking: BookingDetail;
    onClose: () => void;
}

const STATUS_INFO: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
    pending: { label: 'Pending Payment', color: 'bg-amber-100 text-amber-700', icon: <Clock className="h-4 w-4" /> },
    paid: { label: 'Payment Received', color: 'bg-blue-100 text-blue-700', icon: <CreditCard className="h-4 w-4" /> },
    confirmed: { label: 'Confirmed', color: 'bg-green-100 text-green-700', icon: <CheckCircle className="h-4 w-4" /> },
    cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-700', icon: <XCircle className="h-4 w-4" /> },
    refunded: { label: 'Refunded', color: 'bg-purple-100 text-purple-700', icon: <RotateCcw className="h-4 w-4" /> },
};

const STATUS_TIMELINE = ['pending', 'paid', 'confirmed'];

export function BookingDetailModal({ booking, onClose }: BookingDetailModalProps) {
    const statusInfo = STATUS_INFO[booking.status] || { label: booking.status, color: 'bg-slate-100 text-slate-600', icon: <AlertCircle className="h-4 w-4" /> };
    const isCancelled = booking.status === 'cancelled' || booking.status === 'refunded';
    const totalAmount = booking.amount ?? (booking.route ? booking.route.basePrice * booking.seats : 0);

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl w-full sm:max-w-lg max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between px-5 py-4 border-b sticky top-0 bg-white rounded-t-2xl z-10">
                    <div>
                        <h2 className="font-bold text-slate-900">Booking Details</h2>
                        <p className="text-xs text-slate-500 font-mono mt-0.5">{booking._id}</p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={onClose}>
                        <X className="h-5 w-5" />
                    </Button>
                </div>

                <div className="p-5 space-y-5">
                    {/* Status Badge */}
                    <div className="flex items-center gap-3">
                        <Badge className={`flex items-center gap-1.5 px-3 py-1 text-sm ${statusInfo.color}`}>
                            {statusInfo.icon}
                            {statusInfo.label}
                        </Badge>
                        <span className="text-sm text-slate-500">
                            {new Date(booking.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                    </div>

                    {/* Status Timeline */}
                    {!isCancelled && (
                        <div className="flex items-center gap-0">
                            {STATUS_TIMELINE.map((step, i) => {
                                const isCompleted = STATUS_TIMELINE.indexOf(booking.status) >= i;
                                const isCurrent = booking.status === step;
                                return (
                                    <div key={step} className="flex items-center flex-1">
                                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${isCompleted ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-500'
                                            } ${isCurrent ? 'ring-2 ring-blue-300' : ''}`}>
                                            {isCompleted ? '✓' : i + 1}
                                        </div>
                                        {i < STATUS_TIMELINE.length - 1 && (
                                            <div className={`flex-1 h-0.5 mx-1 ${STATUS_TIMELINE.indexOf(booking.status) > i ? 'bg-blue-600' : 'bg-slate-200'
                                                }`} />
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* Passenger Info */}
                    {booking.user && (
                        <div className="bg-slate-50 rounded-xl p-4 space-y-2">
                            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Passenger</h3>
                            <div className="flex items-center gap-2 text-sm">
                                <User className="h-4 w-4 text-slate-400" />
                                <span className="font-medium">{booking.user.name || '—'}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                                <Mail className="h-4 w-4 text-slate-400" />
                                <span>{booking.user.email}</span>
                            </div>
                            {booking.user.phone && (
                                <div className="flex items-center gap-2 text-sm">
                                    <Phone className="h-4 w-4 text-slate-400" />
                                    <span>{booking.user.phone}</span>
                                </div>
                            )}
                            <div className="flex items-center gap-2 text-sm">
                                <span className="text-slate-500">Seats booked:</span>
                                <span className="font-semibold">{booking.seats}</span>
                            </div>
                        </div>
                    )}

                    {/* Route Info */}
                    {booking.route && (
                        <div className="bg-blue-50 rounded-xl p-4 space-y-2">
                            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Flight Route</h3>
                            <div className="flex items-center gap-3 text-sm">
                                <MapPin className="h-4 w-4 text-blue-500 shrink-0" />
                                <span className="font-semibold text-slate-800">
                                    {getLocationName(booking.route.from)} → {getLocationName(booking.route.to)}
                                </span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-slate-600">
                                <Clock className="h-4 w-4 text-slate-400" />
                                <span>
                                    {new Date(booking.route.departureTime).toLocaleString('en-IN', {
                                        day: 'numeric', month: 'short', year: 'numeric',
                                        hour: '2-digit', minute: '2-digit'
                                    })}
                                    {booking.route.arrivalTime && (
                                        <> → {new Date(booking.route.arrivalTime).toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit' })}</>
                                    )}
                                </span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                                <span className="text-slate-500">Base price per seat:</span>
                                <span className="font-semibold">₹{booking.route.basePrice.toLocaleString('en-IN')}</span>
                            </div>
                        </div>
                    )}

                    {/* Payment Info */}
                    <div className="bg-green-50 rounded-xl p-4 space-y-2">
                        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Payment</h3>
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-slate-600">Total Amount</span>
                            <span className="text-lg font-bold text-slate-900">
                                ₹{(totalAmount > 0 && totalAmount < 1000000 ? totalAmount : totalAmount / 100).toLocaleString('en-IN')}
                            </span>
                        </div>
                        {booking.payment && (
                            <>
                                <div className="flex items-center justify-between text-xs text-slate-500">
                                    <span>Payment Status</span>
                                    <Badge className={`${STATUS_INFO[booking.payment.status]?.color || 'bg-slate-100 text-slate-600'} text-xs`}>
                                        {booking.payment.status}
                                    </Badge>
                                </div>
                                {booking.payment.razorpayPaymentId && (
                                    <div className="text-xs">
                                        <span className="text-slate-500">Razorpay Payment ID: </span>
                                        <span className="font-mono text-slate-700">{booking.payment.razorpayPaymentId}</span>
                                    </div>
                                )}
                                {booking.payment.razorpayOrderId && (
                                    <div className="text-xs">
                                        <span className="text-slate-500">Order ID: </span>
                                        <span className="font-mono text-slate-700">{booking.payment.razorpayOrderId}</span>
                                    </div>
                                )}
                            </>
                        )}
                    </div>

                    <div className="flex justify-end">
                        <Button onClick={onClose}>Close</Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
