import { DollarSign, Users, TrendingUp, FileText, Loader2 } from 'lucide-react';
import { Card, CardContent } from '../../ui/card';

interface RevenueData { totalPaid: number; count: number; }

interface AdminKpiCardsProps {
    revenue: RevenueData | null;
    revenueLoading: boolean;
    activeCount: number;
    pendingCount: number;
    suspendedCount: number;
}

export function AdminKpiCards({
    revenue, revenueLoading, activeCount, pendingCount, suspendedCount
}: AdminKpiCardsProps) {
    const fmt = (n: number) => n >= 100000 ? `₹${(n / 100000).toFixed(1)}L` : `₹${(n / 1000).toFixed(0)}K`;

    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">
            <Card className="border-l-4 border-l-blue-500">
                <CardContent className="p-4 sm:p-6">
                    <div className="flex items-center justify-between">
                        <div className="min-w-0">
                            <p className="text-xs sm:text-sm text-slate-600 truncate">Total Revenue</p>
                            {revenueLoading
                                ? <Loader2 className="h-5 w-5 animate-spin text-slate-400 mt-1" />
                                : <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">{fmt(revenue?.totalPaid || 0)}</p>
                            }
                            <p className="text-xs text-slate-500 mt-1 hidden sm:block">All-time</p>
                        </div>
                        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
                            <DollarSign className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600" />
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card className="border-l-4 border-l-green-500">
                <CardContent className="p-4 sm:p-6">
                    <div className="flex items-center justify-between">
                        <div className="min-w-0">
                            <p className="text-xs sm:text-sm text-slate-600 truncate">Active Operators</p>
                            <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">{activeCount}</p>
                            {pendingCount > 0 && <p className="text-xs text-amber-600 mt-1">{pendingCount} pending</p>}
                        </div>
                        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-100 rounded-lg flex items-center justify-center shrink-0">
                            <Users className="h-5 w-5 sm:h-6 sm:w-6 text-green-600" />
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card className="border-l-4 border-l-amber-500">
                <CardContent className="p-4 sm:p-6">
                    <div className="flex items-center justify-between">
                        <div className="min-w-0">
                            <p className="text-xs sm:text-sm text-slate-600 truncate">Pending Review</p>
                            <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">{pendingCount}</p>
                            <p className="text-xs text-slate-500 mt-1 hidden sm:block">Awaiting approval</p>
                        </div>
                        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-amber-100 rounded-lg flex items-center justify-center shrink-0">
                            <TrendingUp className="h-5 w-5 sm:h-6 sm:w-6 text-amber-600" />
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card className="border-l-4 border-l-slate-500">
                <CardContent className="p-4 sm:p-6">
                    <div className="flex items-center justify-between">
                        <div className="min-w-0">
                            <p className="text-xs sm:text-sm text-slate-600 truncate">Total Payments</p>
                            {revenueLoading
                                ? <Loader2 className="h-5 w-5 animate-spin text-slate-400 mt-1" />
                                : <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">{revenue?.count || 0}</p>
                            }
                            <p className="text-xs text-slate-500 mt-1 hidden sm:block">Transactions</p>
                        </div>
                        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-slate-100 rounded-lg flex items-center justify-center shrink-0">
                            <FileText className="h-5 w-5 sm:h-6 sm:w-6 text-slate-600" />
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
