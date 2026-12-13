import { Edit2, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Badge } from '../../ui/badge';
import { Button } from '../../ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/table';
import type { OperatorProfile } from '../../../../lib/api';

interface CommissionTabProps {
    operators: OperatorProfile[];
    loading: boolean;
    editingId: string | null;
    editValue: string;
    actionLoading: string | null;
    onStartEdit: (id: string, current: number) => void;
    onEditChange: (v: string) => void;
    onSave: (id: string) => void;
    onCancelEdit: () => void;
}

export function CommissionTab({
    operators, loading, editingId, editValue, actionLoading,
    onStartEdit, onEditChange, onSave, onCancelEdit,
}: CommissionTabProps) {
    const activeOperators = operators.filter((o) => o.status === 'active');

    return (
        <Card>
            <CardHeader>
                <CardTitle>Commission Rate Control</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                    <p className="text-sm text-blue-800">
                        <strong>Per-operator commission rates</strong> can also be edited inline in the Operator Management tab.
                        Commission is deducted from the operator's share of each completed booking.
                    </p>
                </div>
                {loading ? (
                    <div className="text-center py-8">
                        <Loader2 className="h-6 w-6 animate-spin mx-auto text-slate-400" />
                    </div>
                ) : activeOperators.length === 0 ? (
                    <div className="text-center py-8 text-slate-500">
                        <p>No active operators found</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Company</TableHead>
                                    <TableHead>Contact</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Current Rate</TableHead>
                                    <TableHead>Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {activeOperators.map((op) => {
                                    const isActing = actionLoading?.startsWith(op._id);
                                    return (
                                        <TableRow key={op._id}>
                                            <TableCell className="font-medium">{op.companyName}</TableCell>
                                            <TableCell className="text-sm text-slate-500">{op.contactPerson || '—'}</TableCell>
                                            <TableCell>
                                                <Badge className="text-xs bg-green-100 text-green-700">active</Badge>
                                            </TableCell>
                                            <TableCell>
                                                {editingId === op._id ? (
                                                    <div className="flex items-center gap-2">
                                                        <input
                                                            type="number" min="0" max="100"
                                                            className="w-20 border border-slate-200 bg-slate-50 rounded-lg px-2 py-1 text-sm transition-colors focus:outline-none focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.12)]"
                                                            value={editValue}
                                                            onChange={(e) => onEditChange(e.target.value)}
                                                        />
                                                        <span className="text-slate-500 text-sm">%</span>
                                                        <button className="text-green-600 font-medium text-sm hover:text-green-700" onClick={() => onSave(op._id)} disabled={isActing ?? false}>
                                                            {actionLoading === op._id + ':commission' ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Save'}
                                                        </button>
                                                        <button className="text-slate-400 text-sm hover:text-slate-600" onClick={onCancelEdit}>Cancel</button>
                                                    </div>
                                                ) : (
                                                    <span className="text-sm font-semibold">{op.commissionRate}%</span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <Button
                                                    size="sm" variant="outline"
                                                    onClick={() => onStartEdit(op._id, op.commissionRate)}
                                                    disabled={isActing ?? false}
                                                >
                                                    <Edit2 className="h-3 w-3 mr-1" /> Edit
                                                </Button>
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
}
