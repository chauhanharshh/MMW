import { useState, useCallback, useEffect, memo } from 'react';
import {
    Users, Search, RefreshCw, ChevronDown, Loader2, AlertCircle, Shield,
    CheckCircle, XCircle, Ban, RotateCcw, Edit2, Key, Trash2
} from 'lucide-react';
import { Button } from '../../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Badge } from '../../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/table';
import { Skeleton } from '../../ui/skeleton';
import { api, type OperatorProfile } from '../../../../lib/api';

type StatusFilter = 'all' | 'pending' | 'active' | 'suspended' | 'rejected';

const STATUS_BADGE: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700 border-amber-200',
    active: 'bg-green-100 text-green-700 border-green-200',
    rejected: 'bg-red-100 text-red-700 border-red-200',
    suspended: 'bg-slate-100 text-slate-600 border-slate-200',
};

interface OperatorsTabProps {
    operators: OperatorProfile[];
    total: number;
    loading: boolean;
    error: string | null;
    actionLoading: string | null;
    editingCommission: string | null;
    commissionValue: string;
    onRefresh: () => void;
    onStatusFilterChange: (f: StatusFilter) => void;
    onSearchChange: (q: string) => void;
    statusFilter: StatusFilter;
    searchQuery: string;
    onApprove: (id: string) => void;
    onRejectRequest: (id: string) => void;
    onSuspendRequest: (id: string) => void;
    onUnsuspend: (id: string) => void;
    onBlock: (id: string) => void;
    onUnblock: (id: string) => void;
    onPasswordReset: (id: string) => void;
    onDelete: (id: string, name: string) => void;
    onCommissionEdit: (id: string, rate: number) => void;
    onCommissionChange: (v: string) => void;
    onCommissionSave: (id: string) => void;
    onCommissionCancel: () => void;
    onRowClick: (id: string) => void;
}

export const OperatorsTab = memo(function OperatorsTab({
    operators, total, loading, error, actionLoading,
    editingCommission, commissionValue,
    onRefresh, onStatusFilterChange, onSearchChange, statusFilter, searchQuery,
    onApprove, onRejectRequest, onSuspendRequest, onUnsuspend, onBlock, onUnblock,
    onPasswordReset, onDelete,
    onCommissionEdit, onCommissionChange, onCommissionSave, onCommissionCancel,
    onRowClick,
}: OperatorsTabProps) {
    return (
        <Card>
            <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <CardTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5" /> Operators ({total})
                    </CardTitle>
                    <div className="flex items-center gap-2 flex-wrap">
                        {/* Search */}
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <input
                                className="pl-9 pr-3 py-1.5 border border-slate-200 bg-slate-50 rounded-lg text-sm transition-colors focus:outline-none focus:border-blue-500 focus:bg-white focus:shadow-[0_0_0_3px_rgba(59,130,246,0.12)] w-44"
                                placeholder="Search operators..."
                                value={searchQuery}
                                onChange={(e) => onSearchChange(e.target.value)}
                            />
                        </div>
                        {/* Status filter */}
                        <div className="relative">
                            <select
                                className="appearance-none border border-slate-200 bg-slate-50 rounded-lg px-3 py-1.5 pr-8 text-sm transition-colors focus:outline-none focus:border-blue-500 focus:bg-white focus:shadow-[0_0_0_3px_rgba(59,130,246,0.12)]"
                                value={statusFilter}
                                onChange={(e) => onStatusFilterChange(e.target.value as StatusFilter)}
                            >
                                <option value="all">All Statuses</option>
                                <option value="pending">Pending</option>
                                <option value="active">Active</option>
                                <option value="suspended">Suspended</option>
                                <option value="rejected">Rejected</option>
                            </select>
                            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                        </div>
                        <Button size="sm" variant="outline" onClick={onRefresh}>
                            <RefreshCw className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <div className="space-y-3">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <Skeleton key={i} className="h-12 w-full" />
                        ))}
                    </div>
                ) : error ? (
                    <div className="flex items-center gap-2 text-red-600 py-8">
                        <AlertCircle className="h-5 w-5 shrink-0" />
                        <span className="text-sm">{error}</span>
                    </div>
                ) : operators.length === 0 ? (
                    <div className="text-center py-16 text-slate-500">
                        <Shield className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                        <p className="font-semibold">No operators found</p>
                        <p className="text-sm">Try adjusting your search or filter</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Company</TableHead>
                                    <TableHead className="hidden md:table-cell">Contact</TableHead>
                                    <TableHead className="hidden lg:table-cell">License</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="hidden sm:table-cell">Commission</TableHead>
                                    <TableHead className="hidden lg:table-cell">Joined</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {operators.map((op) => {
                                    const isActing = !!(actionLoading?.startsWith(op._id));
                                    return (
                                        <TableRow
                                            key={op._id}
                                            className="cursor-pointer hover:bg-slate-50"
                                            onClick={(e) => {
                                                // Don't open modal when clicking action buttons
                                                if ((e.target as HTMLElement).closest('button,input,select')) return;
                                                onRowClick(op._id);
                                            }}
                                        >
                                            <TableCell>
                                                <div className="font-semibold text-slate-900">{op.companyName}</div>
                                                <div className="text-xs text-slate-500">{op.user?.email}</div>
                                            </TableCell>
                                            <TableCell className="hidden md:table-cell">
                                                <div className="text-sm">{op.contactPerson || op.user?.name || '—'}</div>
                                                <div className="text-xs text-slate-500">{op.phone || op.user?.phone || ''}</div>
                                            </TableCell>
                                            <TableCell className="font-mono text-xs hidden lg:table-cell">{op.licenseNumber}</TableCell>
                                            <TableCell>
                                                <Badge className={`text-xs border ${STATUS_BADGE[op.status] || 'bg-slate-100 text-slate-600'}`}>
                                                    {op.status}
                                                </Badge>
                                                {op.rejectionReason && (
                                                    <p className="text-xs text-red-500 mt-1 max-w-[100px] truncate" title={op.rejectionReason}>
                                                        {op.rejectionReason}
                                                    </p>
                                                )}
                                                {op.suspensionReason && (
                                                    <p className="text-xs text-slate-500 mt-1 max-w-[100px] truncate" title={op.suspensionReason}>
                                                        {op.suspensionReason}
                                                    </p>
                                                )}
                                            </TableCell>
                                            <TableCell className="hidden sm:table-cell">
                                                {editingCommission === op._id ? (
                                                    <div className="flex items-center gap-1">
                                                        <input
                                                            type="number" min="0" max="100"
                                                            className="w-14 border rounded px-2 py-1 text-xs"
                                                            value={commissionValue}
                                                            onChange={(e) => onCommissionChange(e.target.value)}
                                                            onClick={(e) => e.stopPropagation()}
                                                        />
                                                        <button className="text-green-600 hover:text-green-700 text-xs font-medium" onClick={(e) => { e.stopPropagation(); onCommissionSave(op._id); }} disabled={isActing}>✓</button>
                                                        <button className="text-slate-400 hover:text-slate-600 text-xs" onClick={(e) => { e.stopPropagation(); onCommissionCancel(); }}>✕</button>
                                                    </div>
                                                ) : (
                                                    <button
                                                        className="text-sm text-slate-700 hover:text-blue-600 flex items-center gap-1"
                                                        onClick={(e) => { e.stopPropagation(); onCommissionEdit(op._id, op.commissionRate); }}
                                                    >
                                                        {op.commissionRate}%
                                                        <Edit2 className="h-3 w-3" />
                                                    </button>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-xs text-slate-500 whitespace-nowrap hidden lg:table-cell">
                                                {new Date(op.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-1 flex-wrap" onClick={(e) => e.stopPropagation()}>
                                                    {op.status === 'pending' && (
                                                        <Button
                                                            size="sm" className="h-7 text-xs bg-green-600 hover:bg-green-700 text-white"
                                                            onClick={() => onApprove(op._id)} disabled={isActing}
                                                        >
                                                            {actionLoading === op._id + ':approve'
                                                                ? <Loader2 className="h-3 w-3 animate-spin" />
                                                                : <><CheckCircle className="h-3 w-3 mr-1" />Approve</>}
                                                        </Button>
                                                    )}
                                                    {(op.status === 'pending' || op.status === 'active') && (
                                                        <Button
                                                            size="sm" variant="outline" className="h-7 text-xs text-red-600 border-red-200 hover:bg-red-50"
                                                            onClick={() => op.status === 'pending' ? onRejectRequest(op._id) : onSuspendRequest(op._id)}
                                                            disabled={isActing}
                                                            title={op.status === 'pending' ? 'Reject Application' : 'Suspend Operator'}
                                                        >
                                                            {op.status === 'pending'
                                                                ? <><XCircle className="h-3 w-3 mr-1" />Reject</>
                                                                : <><Ban className="h-3 w-3 mr-1" />Suspend</>}
                                                        </Button>
                                                    )}
                                                    {op.status === 'active' && (
                                                        <Button
                                                            size="sm" variant="outline" className="h-7 text-xs text-slate-700 border-slate-300 hover:bg-slate-100"
                                                            onClick={() => {
                                                                if (!confirm('BLOCK this operator? This immediately revokes all API access.')) return;
                                                                onBlock(op._id);
                                                            }}
                                                            disabled={isActing} title="Block Operator"
                                                        >
                                                            <Ban className="h-3 w-3" />
                                                        </Button>
                                                    )}
                                                    {op.status === 'suspended' && (
                                                        <>
                                                            <Button
                                                                size="sm" variant="outline" className="h-7 text-xs text-green-600 border-green-200 hover:bg-green-50"
                                                                onClick={() => onUnsuspend(op._id)} disabled={isActing} title="Reactivate Operator"
                                                            >
                                                                {actionLoading === op._id + ':unsuspend'
                                                                    ? <Loader2 className="h-3 w-3 animate-spin" />
                                                                    : <><RotateCcw className="h-3 w-3 mr-1" />Reactivate</>}
                                                            </Button>
                                                            <Button
                                                                size="sm" variant="outline" className="h-7 text-xs text-blue-600 border-blue-200 hover:bg-blue-50"
                                                                onClick={() => onUnblock(op._id)} disabled={isActing} title="Unblock"
                                                            >
                                                                <CheckCircle className="h-3 w-3" />
                                                            </Button>
                                                        </>
                                                    )}
                                                    <Button
                                                        size="sm" variant="outline" className="h-7 text-xs text-blue-600 border-blue-200 hover:bg-blue-50"
                                                        onClick={() => onPasswordReset(op._id)} disabled={isActing} title="Send password reset"
                                                    >
                                                        <Key className="h-3 w-3" />
                                                    </Button>
                                                    <Button
                                                        size="sm" variant="outline" className="h-7 text-xs text-red-600 border-red-200 hover:bg-red-50"
                                                        onClick={() => onDelete(op._id, op.companyName)} disabled={isActing} title="Delete operator"
                                                    >
                                                        <Trash2 className="h-3 w-3" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </div>
                )}
            </CardContent>
        </Card>
    );
});
