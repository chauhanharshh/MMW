import { useState } from 'react';
import {
  Check, Shield, User, ArrowLeft, Plus, Trash2, Loader2, AlertCircle,
  CheckCircle2, MapPin, Clock, CreditCard
} from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { api } from '../../../lib/api';
import type { SelectedRoute } from '../../App';

declare global {
  interface Window {
    Razorpay: new (opts: object) => { open: () => void };
  }
}

interface Passenger {
  firstName: string;
  lastName: string;
  age: string;
  gender: string;
}

interface BookingPageProps {
  selectedRoute: SelectedRoute | null;
  onBackClick?: () => void;
  onBookingComplete?: () => void;
}

const STEPS = [
  { number: 1, title: 'Passenger Details', icon: User },
  { number: 2, title: 'Review', icon: Check },
  { number: 3, title: 'Payment', icon: CreditCard },
];

export function BookingPage({ selectedRoute, onBackClick, onBookingComplete }: BookingPageProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [passengers, setPassengers] = useState<Passenger[]>([
    { firstName: '', lastName: '', age: '', gender: '' }
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [paymentDone, setPaymentDone] = useState(false);

  const totalSeats = passengers.length;
  const baseTotal = (selectedRoute?.basePrice || 0) * totalSeats;
  const taxes = Math.round(baseTotal * 0.18);
  const grandTotal = baseTotal + taxes;

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  const getDuration = (dep: string, arr: string) => {
    const mins = Math.round((new Date(arr).getTime() - new Date(dep).getTime()) / 60000);
    return `${Math.floor(mins / 60)}h ${mins % 60}m`;
  };

  const updatePassenger = (idx: number, field: keyof Passenger, value: string) => {
    setPassengers((prev) => prev.map((p, i) => (i === idx ? { ...p, [field]: value } : p)));
  };

  const addPassenger = () => {
    if (!selectedRoute || passengers.length >= selectedRoute.availableSeats) return;
    setPassengers((prev) => [...prev, { firstName: '', lastName: '', age: '', gender: '' }]);
  };

  const removePassenger = (idx: number) => {
    if (passengers.length <= 1) return;
    setPassengers((prev) => prev.filter((_, i) => i !== idx));
  };

  const validateStep1 = () => {
    for (const p of passengers) {
      if (!p.firstName.trim() || !p.lastName.trim() || !p.age || !p.gender) {
        setError('Please fill in all passenger details');
        return false;
      }
      if (Number(p.age) < 1 || Number(p.age) > 120) {
        setError('Please enter a valid age for all passengers');
        return false;
      }
    }
    setError(null);
    return true;
  };

  const handleProceedToReview = () => {
    if (!validateStep1()) return;
    setCurrentStep(2);
  };

  const handleCreateBookingAndPay = async () => {
    if (!selectedRoute) return;

    setLoading(true);
    setError(null);

    try {
      // Step 1: Create booking in MongoDB
      const booking = await api.createBooking({
        routeId: selectedRoute._id,
        seats: totalSeats,
      });
      setBookingId(booking._id);

      // Step 2: Create Razorpay order
      const { order } = await api.createPaymentOrder(booking._id);

      // Step 3: Load Razorpay checkout SDK if not already loaded
      if (!window.Razorpay) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://checkout.razorpay.com/v1/checkout.js';
          script.onload = () => resolve();
          script.onerror = () => reject(new Error('Failed to load Razorpay SDK'));
          document.head.appendChild(script);
        });
      }

      // Step 4: Open Razorpay checkout
      const rzpOptions = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: 'MapsMyWay',
        description: `${selectedRoute.from} → ${selectedRoute.to}`,
        order_id: order.id,
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          try {
            await api.verifyPayment({
              bookingId: booking._id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            setPaymentDone(true);
            setCurrentStep(3);
          } catch {
            setError('Payment verification failed. Contact support with your payment ID.');
          } finally {
            setLoading(false);
          }
        },
        prefill: {
          name: `${passengers[0].firstName} ${passengers[0].lastName}`,
        },
        theme: { color: '#1e3a8a' },
        modal: {
          ondismiss: () => {
            setLoading(false);
            setError('Payment was cancelled. Your seat is reserved for 10 minutes.');
          },
        },
      };

      const rzp = new window.Razorpay(rzpOptions);
      rzp.open();
    } catch (err: unknown) {
      setError((err as { message?: string })?.message || 'Failed to initiate payment');
      setLoading(false);
    }
  };

  if (!selectedRoute) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <h2 className="text-xl font-semibold text-slate-700">No route selected</h2>
          <Button onClick={onBackClick}>Back to Search</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="container mx-auto px-4">
        <Button variant="ghost" className="mb-6" onClick={onBackClick}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Search
        </Button>

        {/* Progress Stepper */}
        <div className="mb-8">
          <div className="max-w-2xl mx-auto">
            <div className="relative">
              <div className="absolute top-5 left-0 w-full h-1 bg-slate-200">
                <div
                  className="h-full bg-gradient-to-r from-[#1e3a8a] to-[#2563eb] transition-all duration-500"
                  style={{ width: `${((currentStep - 1) / (STEPS.length - 1)) * 100}%` }}
                />
              </div>
              <div className="relative flex justify-between">
                {STEPS.map((step) => (
                  <div key={step.number} className="flex flex-col items-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${currentStep >= step.number
                          ? 'bg-gradient-to-r from-[#1e3a8a] to-[#2563eb] text-white shadow-lg'
                          : 'bg-white border-2 border-slate-200 text-slate-400'
                        }`}
                    >
                      {currentStep > step.number ? <Check className="h-5 w-5" /> : <step.icon className="h-5 w-5" />}
                    </div>
                    <span className="text-xs mt-2 text-slate-600 hidden md:block">{step.title}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2">
            {/* ─── Step 1: Passenger Details ─── */}
            {currentStep === 1 && (
              <Card>
                <CardHeader>
                  <CardTitle>Passenger Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {error && (
                    <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      {error}
                    </div>
                  )}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-sm text-blue-800">
                      Please enter details for all {passengers.length} passenger{passengers.length > 1 ? 's' : ''}.
                      Seats are temporarily reserved for 10 minutes once you proceed to payment.
                    </p>
                  </div>

                  {passengers.map((p, i) => (
                    <div key={i} className="border rounded-lg p-4 space-y-4 bg-white relative">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                          <User className="h-5 w-5 text-[#2563eb]" />
                          Passenger {i + 1}
                          {i === 0 && <Badge variant="secondary" className="ml-2">Primary</Badge>}
                        </h3>
                        {i > 0 && (
                          <Button
                            variant="ghost" size="sm"
                            onClick={() => removePassenger(i)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4 mr-1" /> Remove
                          </Button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label>First Name *</Label>
                          <Input
                            placeholder="First name"
                            value={p.firstName}
                            onChange={(e) => updatePassenger(i, 'firstName', e.target.value)}
                          />
                        </div>
                        <div>
                          <Label>Last Name *</Label>
                          <Input
                            placeholder="Last name"
                            value={p.lastName}
                            onChange={(e) => updatePassenger(i, 'lastName', e.target.value)}
                          />
                        </div>
                        <div>
                          <Label>Age *</Label>
                          <Input
                            type="number" placeholder="Age" min={1} max={120}
                            value={p.age}
                            onChange={(e) => updatePassenger(i, 'age', e.target.value)}
                          />
                        </div>
                        <div>
                          <Label>Gender *</Label>
                          <select
                            className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                            value={p.gender}
                            onChange={(e) => updatePassenger(i, 'gender', e.target.value)}
                          >
                            <option value="">Select gender</option>
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                            <option value="other">Other / Prefer not to say</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  ))}

                  {selectedRoute && passengers.length < selectedRoute.availableSeats && (
                    <Button
                      type="button" variant="outline"
                      className="w-full border-2 border-dashed border-[#2563eb] text-[#2563eb] hover:bg-blue-50"
                      onClick={addPassenger}
                    >
                      <Plus className="h-5 w-5 mr-2" /> Add Another Passenger
                    </Button>
                  )}

                  <div className="flex justify-end pt-4 border-t">
                    <Button
                      className="bg-gradient-to-r from-[#1e3a8a] to-[#2563eb]"
                      onClick={handleProceedToReview}
                    >
                      Review & Pay →
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* ─── Step 2: Review ─── */}
            {currentStep === 2 && (
              <Card>
                <CardHeader>
                  <CardTitle>Review Your Booking</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {error && (
                    <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      {error}
                    </div>
                  )}

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h3 className="font-semibold mb-2">Flight Details</h3>
                    <div className="text-sm space-y-1 text-slate-700">
                      <p><strong>Route:</strong> {selectedRoute.from} → {selectedRoute.to}</p>
                      <p><strong>Operator:</strong> {selectedRoute.operator?.companyName}</p>
                      <p><strong>Date:</strong> {formatDate(selectedRoute.departureTime)}</p>
                      <p><strong>Departure:</strong> {formatTime(selectedRoute.departureTime)}</p>
                      <p><strong>Arrival:</strong> {formatTime(selectedRoute.arrivalTime)}</p>
                      <p><strong>Duration:</strong> {getDuration(selectedRoute.departureTime, selectedRoute.arrivalTime)}</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Passengers ({passengers.length})</h4>
                    <div className="bg-slate-50 rounded-lg p-4 space-y-1 text-sm">
                      {passengers.map((p, i) => (
                        <p key={i}>
                          <strong>Passenger {i + 1}:</strong> {p.firstName} {p.lastName}, Age {p.age}, {p.gender}
                        </p>
                      ))}
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <h4 className="font-semibold mb-3">Cancellation Policy</h4>
                    <ul className="text-sm text-slate-600 space-y-1">
                      <li>• Free cancellation up to 48 hours before departure</li>
                      <li>• 50% refund for cancellations 24–48 hours before departure</li>
                      <li>• No refund within 24 hours</li>
                      <li>• Weather-related cancellations: Full refund or reschedule</li>
                    </ul>
                  </div>

                  <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-lg p-3">
                    <Shield className="h-4 w-4 text-green-600" />
                    <span className="text-sm text-green-700">Secure payment powered by Razorpay</span>
                  </div>

                  <div className="flex justify-between pt-4 border-t">
                    <Button variant="outline" onClick={() => { setCurrentStep(1); setError(null); }}>
                      ← Edit Details
                    </Button>
                    <Button
                      className="bg-gradient-to-r from-[#1e3a8a] to-[#2563eb]"
                      onClick={handleCreateBookingAndPay}
                      disabled={loading}
                    >
                      {loading ? (
                        <span className="flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" /> Processing…
                        </span>
                      ) : (
                        `Pay ₹${grandTotal.toLocaleString('en-IN')}`
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* ─── Step 3: Confirmation ─── */}
            {currentStep === 3 && paymentDone && (
              <Card>
                <CardContent className="py-12 text-center space-y-6">
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="h-12 w-12 text-green-600" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">Booking Confirmed!</h2>
                    <p className="text-slate-600">
                      Your helicopter booking from <strong>{selectedRoute.from}</strong> to{' '}
                      <strong>{selectedRoute.to}</strong> has been confirmed.
                    </p>
                    {bookingId && (
                      <p className="text-sm text-slate-500 mt-2">
                        Booking ID: <code className="bg-slate-100 px-2 py-0.5 rounded">{bookingId}</code>
                      </p>
                    )}
                  </div>
                  <Button
                    className="bg-gradient-to-r from-[#1e3a8a] to-[#2563eb]"
                    onClick={onBookingComplete}
                  >
                    View My Bookings
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Booking Summary Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-20">
              <CardHeader>
                <CardTitle>Booking Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-slate-500 mt-1" />
                  <div className="text-sm">
                    <div className="font-semibold">{selectedRoute.from} → {selectedRoute.to}</div>
                    <div className="text-slate-500">{selectedRoute.operator?.companyName}</div>
                  </div>
                </div>

                <Separator />

                <div className="text-sm space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Date</span>
                    <span className="font-medium">{formatDate(selectedRoute.departureTime)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Departure</span>
                    <span className="font-medium">{formatTime(selectedRoute.departureTime)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Arrival</span>
                    <span className="font-medium">{formatTime(selectedRoute.arrivalTime)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 flex items-center gap-1">
                      <Clock className="h-3 w-3" /> Duration
                    </span>
                    <span className="font-medium">{getDuration(selectedRoute.departureTime, selectedRoute.arrivalTime)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Passengers</span>
                    <span className="font-medium">{passengers.length}</span>
                  </div>
                </div>

                <Separator />

                <div className="text-sm space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Base Fare</span>
                    <span>₹{baseTotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Taxes & Fees (18%)</span>
                    <span>₹{taxes.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <Separator />

                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-[#1e3a8a]">₹{grandTotal.toLocaleString('en-IN')}</span>
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                  <p className="text-xs text-amber-800">
                    <strong>Note:</strong> All bookings subject to availability and weather conditions.
                    Seats are locked for 10 minutes upon booking creation.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}