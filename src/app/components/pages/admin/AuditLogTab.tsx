import { Activity, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Badge } from '../../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/table';
import type { AuditLogEntry } from '../../../../lib/api';

interface AuditLogTabProps {
    logs: AuditLogEntry[];
    loading: boolean;
}

const ACTION_COLORS: Record<string, string> = {
    'operator.approve': 'bg-green-50 text-green-700 border-green-200',
    'operator.reject': 'bg-red-50 text-red-700 border-red-200',
    'operator.suspend': 'bg-amber-50 text-amber-700 border-amber-200',
    'operator.unsuspend': 'bg-blue-50 text-blue-700 border-blue-200',
    'operator.delete': 'bg-red-100 text-red-800 border-red-300',
    'config.update': 'bg-purple-50 text-purple-700 border-purple-200',
};

export function AuditLogTab({ logs, loading }: AuditLogTabProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" /> Admin Audit Log
                </CardTitle>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
                    </div>
                ) : logs.length === 0 ? (
                    <div className="text-center py-12 text-slate-500">
                        <Activity className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                        <p className="font-semibold">No audit events yet</p>
                        <p className="text-sm">Actions taken on operators will appear here</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Action</TableHead>
                                    <TableHead>Admin</TableHead>
                                    <TableHead>Operator</TableHead>
                                    <TableHead>Details</TableHead>
                                    <TableHead>Timestamp</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {logs.map((log) => (
                                    <TableRow key={log._id}>
                                        <TableCell>
                                            <Badge className={`text-xs border ${ACTION_COLORS[log.action] || 'bg-blue-50 text-blue-700 border-blue-200'}`}>
                                                {log.action}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-sm">
                                            {typeof log.adminId === 'object' ? log.adminId.email : '—'}
                                        </TableCell>
                                        <TableCell className="text-sm">
                                            {typeof log.operatorId === 'object' && log.operatorId ? log.operatorId.companyName : '—'}
                                        </TableCell>
                                        <TableCell className="text-xs text-slate-500 max-w-[200px] truncate" title={JSON.stringify(log.metadata)}>
                                            {JSON.stringify(log.metadata)}
                                        </TableCell>
                                        <TableCell className="text-xs text-slate-500 whitespace-nowrap">
                                            {new Date(log.createdAt).toLocaleString('en-IN')}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
