import { useState, useEffect, useCallback, memo } from 'react';
import { Plane, Plus, Edit2, Loader2, AlertCircle, RefreshCw, Clock, MapPin } from 'lucide-react';
import { Button } from '../../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Badge } from '../../ui/badge';
import { Skeleton } from '../../ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/table';
import { api, type OperatorRoute } from '../../../../lib/api';
import { getLocationName } from '../../../../lib/locations';

interface RoutesTabProps {
    onEditRoute: (route: OperatorRoute) => void;
    onAddRoute: () => void;
}

const STATUS_COLORS: Record<string, string> = {
    active: 'bg-green-100 text-green-700',
    inactive: 'bg-slate-100 text-slate-600',
};

export const RoutesTab = memo(function RoutesTab({ onEditRoute, onAddRoute }: RoutesTabProps) {
    const [routes, setRoutes] = useState<OperatorRoute[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchRoutes = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await api.getOperatorRoutes();
            setRoutes(data || []);
        } catch (err: unknown) {
            setError((err as { message?: string })?.message || 'Failed to load routes');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchRoutes(); }, [fetchRoutes]);

    const formatDate = (iso: string) =>
        new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

    const formatTime = (iso: string) =>
        new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                        <Plane className="h-5 w-5" /> My Routes ({routes.length})
                    </CardTitle>
                    <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={fetchRoutes}>
                            <RefreshCw className="h-4 w-4" />
                        </Button>
                        <Button
                            size="sm"
                            className="bg-[#1e3a8a] hover:bg-[#1e3a8a]/90"
                            onClick={onAddRoute}
                        >
                            <Plus className="h-4 w-4 mr-1" /> Add Route
                        </Button>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <div className="space-y-3">
                        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
                    </div>
                ) : error ? (
                    <div className="flex items-center gap-2 text-red-600 py-8">
                        <AlertCircle className="h-5 w-5 shrink-0" />
                        <span className="text-sm">{error}</span>
                    </div>
                ) : routes.length === 0 ? (
                    <div className="text-center py-16 text-slate-500">
                        <Plane className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                        <p className="font-semibold">No routes yet</p>
                        <p className="text-sm mb-4">Add your first helicopter route to start receiving bookings</p>
                        <Button onClick={onAddRoute} className="bg-[#1e3a8a] hover:bg-[#1e3a8a]/90">
                            <Plus className="h-4 w-4 mr-2" /> Add First Route
                        </Button>
                    </div>
                ) : (
                    <>
                        {/* Mobile card layout */}
                        <div className="sm:hidden space-y-3">
                            {routes.map((route) => (
                                <div key={route._id} className="bg-slate-50 rounded-xl p-4 space-y-2">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                                            <MapPin className="h-4 w-4 text-blue-500" />
                                            {getLocationName(route.from)} → {getLocationName(route.to)}
                                        </div>
                                        <Badge className={`text-xs ${STATUS_COLORS[route.status] || 'bg-slate-100 text-slate-600'}`}>
                                            {route.status}
                                        </Badge>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs text-slate-500">
                                        <Clock className="h-3 w-3" />
                                        {formatDate(route.departureTime)} at {formatTime(route.departureTime)}
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="font-semibold text-slate-900">₹{route.basePrice.toLocaleString('en-IN')}</span>
                                        <span className="text-slate-500">{route.bookedSeats}/{route.totalSeats} seats</span>
                                    </div>
                                    <Button
                                        size="sm" variant="outline" className="w-full"
                                        onClick={() => onEditRoute(route)}
                                    >
                                        <Edit2 className="h-3 w-3 mr-1" /> Edit Route
                                    </Button>
                                </div>
                            ))}
                        </div>

                        {/* Desktop table layout */}
                        <div className="hidden sm:block overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Route</TableHead>
                                        <TableHead>Departure</TableHead>
                                        <TableHead>Price</TableHead>
                                        <TableHead>Seats</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Added</TableHead>
                                        <TableHead>Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {routes.map((route) => {
                                        const availPct = ((route.totalSeats - route.bookedSeats) / route.totalSeats) * 100;
                                        return (
                                            <TableRow key={route._id}>
                                                <TableCell>
                                                    <div className="flex items-center gap-1 font-medium text-slate-800">
                                                        <MapPin className="h-4 w-4 text-blue-500 shrink-0" />
                                                        {getLocationName(route.from)} → {getLocationName(route.to)}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="text-sm">{formatDate(route.departureTime)}</div>
                                                    <div className="text-xs text-slate-500 flex items-center gap-1">
                                                        <Clock className="h-3 w-3" />{formatTime(route.departureTime)}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="font-semibold">
                                                    ₹{route.basePrice.toLocaleString('en-IN')}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="text-sm">{route.bookedSeats}/{route.totalSeats}</div>
                                                    <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden mt-1 w-16">
                                                        <div
                                                            className="h-full bg-blue-500 rounded-full"
                                                            style={{ width: `${100 - availPct}%` }}
                                                        />
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge className={`text-xs ${STATUS_COLORS[route.status] || 'bg-slate-100 text-slate-600'}`}>
                                                        {route.status}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-xs text-slate-500">
                                                    {formatDate(route.createdAt)}
                                                </TableCell>
                                                <TableCell>
                                                    <Button
                                                        size="sm" variant="outline"
                                                        onClick={() => onEditRoute(route)}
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
                    </>
                )}
            </CardContent>
        </Card>
    );
});
