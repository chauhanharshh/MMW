import { useState, useEffect, useCallback } from 'react';
import {
  User, LogOut, Calendar, Clock, MapPin, CreditCard, Settings,
  AlertCircle, Loader2, Search, CheckCircle2, XCircle, Home
} from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Separator } from '../ui/separator';
import { useAuth } from '../../../contexts/AuthContext';
import { api } from '../../../lib/api';
import { getLocationName } from '../../../lib/locations';

interface UserDashboardProps {
  onBackToHome?: () => void;
  onLogout?: () => void;
}

interface Booking {
  _id: string;
  route: {
    from: string;
    to: string;
    departureTime: string;
    arrivalTime: string;
    basePrice: number;
    operator?: { companyName: string };
  };
  seats: number;
  status: 'pending' | 'paid' | 'confirmed' | 'cancelled' | 'refunded';
  totalAmount?: number;
  createdAt: string;
}

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  pending: { label: 'Pending Payment', className: 'bg-amber-100 text-amber-700' },
  paid: { label: 'Paid', className: 'bg-blue-100 text-blue-700' },
  confirmed: { label: 'Confirmed', className: 'bg-green-100 text-green-700' },
  cancelled: { label: 'Cancelled', className: 'bg-red-100 text-red-700' },
  refunded: { label: 'Refunded', className: 'bg-slate-100 text-slate-700' },
};

export function UserDashboard({ onBackToHome, onLogout }: UserDashboardProps) {
  const { profile, firebaseUser, refreshProfile } = useAuth();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingsError, setBookingsError] = useState<string | null>(null);

  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Sync local form fields from profile
  useEffect(() => {
    if (profile) {
      setProfileName(profile.name || '');
      setProfilePhone(profile.phone || '');
    } else if (firebaseUser) {
      setProfileName(firebaseUser.displayName || '');
    }
  }, [profile, firebaseUser]);

  const fetchBookings = useCallback(async () => {
    setBookingsLoading(true);
    setBookingsError(null);
    try {
      const data = await api.getUserBookings();
      setBookings(data || []);
    } catch (err: unknown) {
      setBookingsError((err as { message?: string })?.message || 'Failed to load bookings');
    } finally {
      setBookingsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleProfileSave = async () => {
    setProfileLoading(true);
    setProfileError(null);
    setProfileSuccess(false);
    try {
      await api.updateProfile({ name: profileName, phone: profilePhone });
      await refreshProfile();
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 3000);
    } catch (err: unknown) {
      setProfileError((err as { message?: string })?.message || 'Failed to update profile');
    } finally {
      setProfileLoading(false);
    }
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });

  const displayName = profile?.name || firebaseUser?.displayName || 'Traveller';
  const displayEmail = profile?.email || firebaseUser?.email || '';

  const confirmedBookings = bookings.filter((b) => ['paid', 'confirmed'].includes(b.status));

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Sidebar + Content Layout */}
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 min-h-screen bg-white border-r shadow-sm flex flex-col py-8 px-4">
          {/* Avatar */}
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#1e3a8a] to-[#2563eb] flex items-center justify-center text-white text-2xl font-bold mb-3">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <h2 className="font-bold text-slate-900 text-lg">{displayName}</h2>
            <p className="text-xs text-slate-500 truncate w-full text-center">{displayEmail}</p>
            <Badge className="mt-2 bg-blue-100 text-blue-700 text-xs capitalize">{profile?.role || 'user'}</Badge>
          </div>

          <Separator className="mb-4" />

          <div className="flex-1 space-y-1">
            <Button variant="ghost" className="w-full justify-start text-slate-700 gap-2" onClick={onBackToHome}>
              <Home className="h-4 w-4" /> Back to Home
            </Button>
          </div>

          <Separator className="my-4" />

          <Button
            variant="ghost"
            className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50 gap-2"
            onClick={onLogout}
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </Button>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-slate-900">My Dashboard</h1>
            <p className="text-slate-500 text-sm">Welcome back, {displayName}!</p>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <Card>
              <CardContent className="p-5 flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Calendar className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{bookings.length}</div>
                  <div className="text-xs text-slate-500">Total Bookings</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5 flex items-center gap-4">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <CheckCircle2 className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{confirmedBookings.length}</div>
                  <div className="text-xs text-slate-500">Confirmed</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5 flex items-center gap-4">
                <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                  <XCircle className="h-6 w-6 text-red-500" />
                </div>
                <div>
                  <div className="text-2xl font-bold">
                    {bookings.filter((b) => b.status === 'cancelled').length}
                  </div>
                  <div className="text-xs text-slate-500">Cancelled</div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="bookings">
            <TabsList>
              <TabsTrigger value="bookings">My Bookings</TabsTrigger>
              <TabsTrigger value="profile">Profile Settings</TabsTrigger>
            </TabsList>

            {/* ─── Bookings Tab ─── */}
            <TabsContent value="bookings" className="space-y-4 mt-4">
              {bookingsLoading && (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-8 w-8 text-[#2563eb] animate-spin" />
                </div>
              )}

              {!bookingsLoading && bookingsError && (
                <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-red-700">
                  <AlertCircle className="h-4 w-4" />
                  <span className="text-sm">{bookingsError}</span>
                  <Button variant="ghost" size="sm" onClick={fetchBookings} className="ml-auto">
                    Retry
                  </Button>
                </div>
              )}

              {!bookingsLoading && !bookingsError && bookings.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 text-center gap-4">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center">
                    <Search className="h-8 w-8 text-slate-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-700">No bookings yet</h3>
                  <p className="text-slate-500 text-sm max-w-sm">
                    You haven't made any bookings. Search for helicopter routes and book your first journey!
                  </p>
                  <Button onClick={onBackToHome}>Browse Routes</Button>
                </div>
              )}

              {!bookingsLoading && !bookingsError && bookings.map((booking) => (
                <Card key={booking._id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-5">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          {booking.route ? (
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4 text-[#2563eb]" />
                              <span className="font-semibold text-slate-900">
                                {getLocationName(booking.route.from)} → {getLocationName(booking.route.to)}
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-500 text-sm">Route unavailable</span>
                          )}
                          <Badge className={`text-xs ${STATUS_CONFIG[booking.status]?.className || 'bg-slate-100 text-slate-600'}`}>
                            {STATUS_CONFIG[booking.status]?.label || booking.status}
                          </Badge>
                        </div>

                        {booking.route && (
                          <div className="flex flex-wrap gap-4 text-sm text-slate-600">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {formatDate(booking.route.departureTime)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {formatTime(booking.route.departureTime)}
                            </span>
                            <span className="flex items-center gap-1">
                              <User className="h-3 w-3" />
                              {booking.seats} Passenger{booking.seats !== 1 ? 's' : ''}
                            </span>
                          </div>
                        )}

                        <p className="text-xs text-slate-400">
                          Booked on {formatDate(booking.createdAt)} •{' '}
                          <code className="bg-slate-100 px-1 rounded">{booking._id.slice(-8).toUpperCase()}</code>
                        </p>
                      </div>

                      <div className="text-right">
                        {booking.totalAmount != null && (
                          <div className="text-xl font-bold text-[#1e3a8a]">
                            ₹{booking.totalAmount.toLocaleString('en-IN')}
                          </div>
                        )}
                        {booking.route && (
                          <div className="text-xs text-slate-500">
                            ₹{booking.route.basePrice.toLocaleString('en-IN')} × {booking.seats} seat{booking.seats !== 1 ? 's' : ''}
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>

            {/* ─── Profile Tab ─── */}
            <TabsContent value="profile" className="mt-4">
              <Card className="max-w-xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5" /> Profile Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                  {profileError && (
                    <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
                      <AlertCircle className="h-4 w-4" />
                      {profileError}
                    </div>
                  )}
                  {profileSuccess && (
                    <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-lg px-4 py-3 text-sm text-green-700">
                      <CheckCircle2 className="h-4 w-4" />
                      Profile updated successfully!
                    </div>
                  )}

                  <div>
                    <Label htmlFor="profile-email">Email Address</Label>
                    <Input
                      id="profile-email"
                      type="email"
                      value={displayEmail}
                      disabled
                      className="bg-slate-50 text-slate-500"
                    />
                    <p className="text-xs text-slate-400 mt-1">Email cannot be changed</p>
                  </div>

                  <div>
                    <Label htmlFor="profile-name">Full Name</Label>
                    <Input
                      id="profile-name"
                      type="text"
                      placeholder="Your full name"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="profile-phone">Phone Number</Label>
                    <div className="relative">
                      <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <Input
                        id="profile-phone"
                        type="tel"
                        placeholder="+91 XXXXX XXXXX"
                        className="pl-10"
                        value={profilePhone}
                        onChange={(e) => setProfilePhone(e.target.value)}
                      />
                    </div>
                  </div>

                  <Button
                    onClick={handleProfileSave}
                    disabled={profileLoading}
                    className="bg-gradient-to-r from-[#1e3a8a] to-[#2563eb]"
                  >
                    {profileLoading ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" /> Saving…
                      </span>
                    ) : 'Save Changes'}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}