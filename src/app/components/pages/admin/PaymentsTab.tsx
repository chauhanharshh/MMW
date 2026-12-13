import { useState, useEffect, useCallback, useRef } from 'react';
import {
    CreditCard, Search, Download, Printer, ChevronLeft, ChevronRight,
    Loader2, AlertCircle, RefreshCw, SlidersHorizontal
} from 'lucide-react';
import { Button } from '../../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Badge } from '../../ui/badge';
import { Skeleton } from '../../ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/table';
import { api, type PaymentRecord, type OperatorProfile } from '../../../../lib/api';
import { getLocationName } from '../../../../lib/locations';

const STATUS_BADGE: Record<string, string> = {
    created: 'bg-slate-100 text-slate-600 border-slate-200',
    paid: 'bg-green-100 text-green-700 border-green-200',
    failed: 'bg-red-100 text-red-700 border-red-200',
    refunded: 'bg-amber-100 text-amber-700 border-amber-200',
};

const PAGE_SIZE = 20;

interface PaymentsTabProps {
    operators: OperatorProfile[];
}

export function PaymentsTab({ operators }: PaymentsTabProps) {
    const [payments, setPayments] = useState<PaymentRecord[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Filters
    const [statusFilter, setStatusFilter] = useState('');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [operatorId, setOperatorId] = useState('');
    const [search, setSearch] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

    const totalPages = Math.ceil(total / PAGE_SIZE);

    const fetchPayments = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const result = await api.getAdminPayments({
                page,
                limit: PAGE_SIZE,
                ...(statusFilter && { status: statusFilter }),
                ...(fromDate && { from: fromDate }),
                ...(toDate && { to: toDate }),
                ...(operatorId && { operatorId }),
                ...(search && { search }),
            });
            setPayments(result.payments);
            setTotal(result.pagination.total);
        } catch (err: unknown) {
            setError((err as { message?: string })?.message || 'Failed to load payments');
        } finally {
            setLoading(false);
        }
    }, [page, statusFilter, fromDate, toDate, operatorId, search]);

    useEffect(() => { fetchPayments(); }, [fetchPayments]);

    const handleSearchChange = (val: string) => {
        setSearchInput(val);
        if (searchTimeout.current) clearTimeout(searchTimeout.current);
        searchTimeout.current = setTimeout(() => {
            setSearch(val);
            setPage(1);
        }, 400);
    };

    const handleFilterChange = (setter: (v: string) => void) => (v: string) => {
        setter(v);
        setPage(1);
    };

    // CSV Export
    const handleCsvExport = () => {
        if (payments.length === 0) return;
        const headers = ['ID', 'Date', 'Razorpay Order', 'Razorpay Payment', 'Amount (₹)', 'Status', 'User Email', 'Operator', 'Route'];
        const rows = payments.map((p) => [
            p._id,
            new Date(p.createdAt).toLocaleDateString('en-IN'),
            p.razorpayOrderId || '',
            p.razorpayPaymentId || '',
            ((p.amount || 0) / 100).toFixed(2),
            p.status,
            p.user?.email || '',
            p.operator?.companyName || '',
            p.route ? `${getLocationName(p.route.from)} → ${getLocationName(p.route.to)}` : '',
        ]);
        const csv = [headers, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `payments_${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    // Print / PDF
    const handlePrint = () => {
        const printContent = `
      <html><head><title>MapsMyWay Payments Ledger</title>
      <style>
        body { font-family: 'Lato', 'Inter', sans-serif; font-size: 12px; }
        table { width: 100%; border-collapse: collapse; }
        th, td { border: 1px solid #ccc; padding: 6px 8px; text-align: left; }
        th { background: #f1f5f9; font-weight: bold; }
        h1 { font-size: 18px; margin-bottom: 8px; }
        .meta { color: #64748b; margin-bottom: 12px; font-size: 11px; }
      </style></head><body>
      <h1>Payments Ledger — MapsMyWay</h1>
      <p class="meta">Generated: ${new Date().toLocaleString('en-IN')} | Total records: ${total}</p>
      <table>
        <thead><tr>
          <th>Date</th><th>Razorpay Payment ID</th><th>Amount</th><th>Status</th>
          <th>User</th><th>Operator</th><th>Route</th>
        </tr></thead>
        <tbody>${payments.map((p) => `<tr>
          <td>${new Date(p.createdAt).toLocaleDateString('en-IN')}</td>
          <td>${p.razorpayPaymentId || '—'}</td>
          <td>₹${((p.amount || 0) / 100).toLocaleString('en-IN')}</td>
          <td>${p.status}</td>
          <td>${p.user?.email || '—'}</td>
          <td>${p.operator?.companyName || '—'}</td>
          <td>${p.route ? `${getLocationName(p.route.from)} → ${getLocationName(p.route.to)}` : '—'}</td>
        </tr>`).join('')}</tbody>
      </table></body></html>`;
        const w = window.open('', '_blank');
        if (w) { w.document.write(printContent); w.document.close(); w.print(); }
    };

    return (
        <Card>
            <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <CardTitle className="flex items-center gap-2">
                        <CreditCard className="h-5 w-5" /> Payments Ledger
                        <span className="text-sm font-normal text-slate-500">({total} total)</span>
                    </CardTitle>
                    <div className="flex items-center gap-2 flex-wrap">
                        <Button size="sm" variant="outline" onClick={handleCsvExport} disabled={payments.length === 0}>
                            <Download className="h-4 w-4 mr-1" /> CSV
                        </Button>
                        <Button size="sm" variant="outline" onClick={handlePrint} disabled={payments.length === 0}>
                            <Printer className="h-4 w-4 mr-1" /> Print
                        </Button>
                        <Button size="sm" variant="outline" onClick={fetchPayments}>
                            <RefreshCw className="h-4 w-4" />
                        </Button>
                    </div>
                </div>

                {/* Filters Row */}
                <div className="flex flex-wrap gap-2 pt-2">
                    {/* Search */}
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            className="pl-9 pr-3 py-1.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-52"
                            placeholder="Razorpay ID / Booking ID / Email"
                            value={searchInput}
                            onChange={(e) => handleSearchChange(e.target.value)}
                        />
                    </div>

                    {/* Status */}
                    <select
                        className="border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={statusFilter}
                        onChange={(e) => handleFilterChange(setStatusFilter)(e.target.value)}
                    >
                        <option value="">All Statuses</option>
                        <option value="created">Created</option>
                        <option value="paid">Paid</option>
                        <option value="failed">Failed</option>
                        <option value="refunded">Refunded</option>
                    </select>

                    {/* Operator */}
                    <select
                        className="border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={operatorId}
                        onChange={(e) => handleFilterChange(setOperatorId)(e.target.value)}
                    >
                        <option value="">All Operators</option>
                        {operators.filter(o => o.status === 'active').map((o) => (
                            <option key={o._id} value={o._id}>{o.companyName}</option>
                        ))}
                    </select>

                    {/* Date Range */}
                    <div className="flex items-center gap-1">
                        <SlidersHorizontal className="h-4 w-4 text-slate-400" />
                        <input
                            type="date" value={fromDate}
                            onChange={(e) => handleFilterChange(setFromDate)(e.target.value)}
                            className="border rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <span className="text-slate-400 text-sm">–</span>
                        <input
                            type="date" value={toDate}
                            onChange={(e) => handleFilterChange(setToDate)(e.target.value)}
                            className="border rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                </div>
            </CardHeader>

            <CardContent>
                {loading ? (
                    <div className="space-y-3">
                        {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
                    </div>
                ) : error ? (
                    <div className="flex items-center gap-2 text-red-600 py-8">
                        <AlertCircle className="h-5 w-5 shrink-0" />
                        <span className="text-sm">{error}</span>
                    </div>
                ) : payments.length === 0 ? (
                    <div className="text-center py-16 text-slate-500">
                        <CreditCard className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                        <p className="font-semibold">No payments found</p>
                        <p className="text-sm">Try adjusting your filters</p>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Payment ID</TableHead>
                                        <TableHead>Amount</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="hidden md:table-cell">User</TableHead>
                                        <TableHead className="hidden lg:table-cell">Operator</TableHead>
                                        <TableHead className="hidden lg:table-cell">Route</TableHead>
                                        <TableHead className="hidden xl:table-cell">Refund</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {payments.map((p) => (
                                        <TableRow key={p._id}>
                                            <TableCell className="text-xs text-slate-500 whitespace-nowrap">
                                                {new Date(p.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </TableCell>
                                            <TableCell>
                                                <div className="font-mono text-xs text-slate-700">{p.razorpayPaymentId?.slice(-10) || '—'}</div>
                                                {p.razorpayOrderId && (
                                                    <div className="font-mono text-xs text-slate-400">{p.razorpayOrderId.slice(-10)}</div>
                                                )}
                                            </TableCell>
                                            <TableCell className="font-semibold text-slate-900">
                                                ₹{((p.amount || 0) / 100).toLocaleString('en-IN')}
                                            </TableCell>
                                            <TableCell>
                                                <Badge className={`text-xs border ${STATUS_BADGE[p.status] || 'bg-slate-100 text-slate-600'}`}>
                                                    {p.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-sm hidden md:table-cell">
                                                <div>{p.user?.name || '—'}</div>
                                                <div className="text-xs text-slate-400">{p.user?.email}</div>
                                            </TableCell>
                                            <TableCell className="text-sm hidden lg:table-cell">
                                                {p.operator?.companyName || '—'}
                                            </TableCell>
                                            <TableCell className="text-xs hidden lg:table-cell">
                                                {p.route ? (
                                                    <span>{getLocationName(p.route.from)} → {getLocationName(p.route.to)}</span>
                                                ) : '—'}
                                            </TableCell>
                                            <TableCell className="text-xs hidden xl:table-cell">
                                                {p.refundId ? (
                                                    <div>
                                                        <div className="font-mono">{p.refundId.slice(-8)}</div>
                                                        {p.refundAmount && <div className="text-slate-500">₹{(p.refundAmount / 100).toLocaleString()}</div>}
                                                    </div>
                                                ) : '—'}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex items-center justify-between mt-4 pt-4 border-t">
                                <p className="text-sm text-slate-500">
                                    Page {page} of {totalPages} · {total} records
                                </p>
                                <div className="flex items-center gap-2">
                                    <Button
                                        size="sm" variant="outline"
                                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                                        disabled={page === 1}
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                    </Button>
                                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                        const pageNum = page <= 3 ? i + 1 : page - 2 + i;
                                        if (pageNum < 1 || pageNum > totalPages) return null;
                                        return (
                                            <Button
                                                key={pageNum} size="sm"
                                                variant={pageNum === page ? 'default' : 'outline'}
                                                onClick={() => setPage(pageNum)}
                                                className="w-8 h-8 p-0"
                                            >
                                                {pageNum}
                                            </Button>
                                        );
                                    })}
                                    <Button
                                        size="sm" variant="outline"
                                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                        disabled={page === totalPages}
                                    >
                                        <ChevronRight className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </CardContent>
        </Card>
    );
}
