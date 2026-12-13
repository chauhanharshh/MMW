import { useState, useEffect, useCallback } from 'react';
import {
  Plane, Clock, Users, Star, Filter, MapPin, ArrowLeft, AlertCircle, Loader2, Search
} from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { api } from '../../../lib/api';
import { getLocationName } from '../../../lib/locations';
import type { SearchParams, SelectedRoute } from '../../App';

interface SearchResultsProps {
  searchParams: SearchParams;
  onBookNowClick?: (route: SelectedRoute) => void;
  onBackClick?: () => void;
}

type SortKey = 'price' | 'price-desc' | 'departure';

export function SearchResults({ searchParams, onBookNowClick, onBackClick }: SearchResultsProps) {
  const [routes, setRoutes] = useState<SelectedRoute[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>('price');

  const fetchRoutes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.searchRoutes({
        from: searchParams.from,
        to: searchParams.to,
        date: searchParams.date,
        seats: searchParams.seats,
      });
      setRoutes(data.routes || []);
    } catch (err: unknown) {
      setError((err as { message?: string })?.message || 'Failed to load routes');
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchRoutes();
  }, [fetchRoutes]);

  const sorted = [...routes].sort((a, b) => {
    if (sortKey === 'price') return a.basePrice - b.basePrice;
    if (sortKey === 'price-desc') return b.basePrice - a.basePrice;
    return new Date(a.departureTime).getTime() - new Date(b.departureTime).getTime();
  });

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });

  const getDuration = (dep: string, arr: string) => {
    const mins = Math.round((new Date(arr).getTime() - new Date(dep).getTime()) / 60000);
    return `${Math.floor(mins / 60)}h ${mins % 60}m`;
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Search Summary Bar */}
      <div className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={onBackClick}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-xl font-semibold text-slate-900">Helicopter Search Results</h1>
                <p className="text-sm text-slate-600">
                  {[searchParams.from, searchParams.to]
                    .filter(Boolean)
                    .map(getLocationName)
                    .join(' → ') || 'All Routes'}
                  {searchParams.date ? ` • ${new Date(searchParams.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}` : ''}
                  {searchParams.seats ? ` • ${searchParams.seats} Passenger${searchParams.seats !== 1 ? 's' : ''}` : ''}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Select value={sortKey} onValueChange={(v) => setSortKey(v as SortKey)}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="price">Price: Low to High</SelectItem>
                  <SelectItem value="price-desc">Price: High to Low</SelectItem>
                  <SelectItem value="departure">Departure Time</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Loader2 className="h-10 w-10 text-[#2563eb] animate-spin" />
            <p className="text-slate-500">Searching available routes…</p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-6 py-4 text-red-700">
              <AlertCircle className="h-5 w-5" />
              <span>{error}</span>
            </div>
            <Button variant="outline" onClick={fetchRoutes}>Try Again</Button>
          </div>
        )}

        {/* No Results */}
        {!loading && !error && sorted.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center">
              <Search className="h-10 w-10 text-slate-400" />
            </div>
            <h2 className="text-xl font-semibold text-slate-700">No routes found</h2>
            <p className="text-slate-500 max-w-sm">
              No helicopter routes match your search. Try different dates or locations, or browse all routes by going back to the homepage.
            </p>
            <Button onClick={onBackClick}>Modify Search</Button>
          </div>
        )}

        {/* Results List */}
        {!loading && !error && sorted.length > 0 && (
          <div className="space-y-4">
            <p className="text-sm text-slate-500">{sorted.length} route{sorted.length !== 1 ? 's' : ''} found</p>
            {sorted.map((route) => (
              <Card key={route._id} className="hover:shadow-lg transition-all duration-300">
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Operator Info */}
                    <div className="lg:col-span-3">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-2xl">🚁</div>
                        <div>
                          <h3 className="font-semibold text-slate-900">
                            {route.operator?.companyName || 'Helicopter Operator'}
                          </h3>
                          <div className="flex items-center gap-1">
                            <Star className="h-3 w-3 fill-[#fbbf24] text-[#fbbf24]" />
                            <span className="text-xs text-slate-500">Certified Operator</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Flight Details */}
                    <div className="lg:col-span-5">
                      <div className="flex items-center gap-4 mb-3">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-slate-900">{formatTime(route.departureTime)}</div>
                          <div className="text-xs text-slate-500">Departure</div>
                        </div>
                        <div className="flex-1 relative">
                          <div className="border-t-2 border-dashed border-slate-300 relative">
                            <Plane className="h-4 w-4 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white text-[#2563eb] rotate-90" />
                          </div>
                          <div className="text-center text-xs text-slate-500 mt-1">
                            {getDuration(route.departureTime, route.arrivalTime)}
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-slate-900">{formatTime(route.arrivalTime)}</div>
                          <div className="text-xs text-slate-500">Arrival</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <MapPin className="h-4 w-4" />
                        <span>{getLocationName(route.from)} → {getLocationName(route.to)}</span>
                      </div>
                    </div>

                    {/* Pricing & Booking */}
                    <div className="lg:col-span-4 flex flex-col justify-between">
                      <div className="flex items-center gap-2 text-sm text-slate-600 mb-3">
                        <Users className="h-4 w-4" />
                        <span>{route.availableSeats} seat{route.availableSeats !== 1 ? 's' : ''} available</span>
                        {route.availableSeats <= 3 && route.availableSeats > 0 && (
                          <Badge className="bg-amber-100 text-amber-700 text-xs">Filling fast</Badge>
                        )}
                      </div>
                      <div>
                        <div className="text-right mb-3">
                          <div className="text-sm text-slate-500">Starting from</div>
                          <div className="text-3xl font-bold text-[#1e3a8a]">
                            ₹{route.basePrice.toLocaleString('en-IN')}
                          </div>
                          <div className="text-xs text-slate-500">per person</div>
                        </div>
                        <Button
                          className="w-full bg-gradient-to-r from-[#1e3a8a] to-[#2563eb] hover:from-[#2563eb] hover:to-[#3b82f6]"
                          onClick={() => window.dispatchEvent(new CustomEvent('mmw:open-enquiry', {
                            detail: `Flight: ${getLocationName(route.from)} to ${getLocationName(route.to)} (${formatTime(route.departureTime)})`
                          }))}
                        >
                          Enquire Now
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}