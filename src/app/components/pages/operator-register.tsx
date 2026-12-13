import { useState } from 'react';
import { Loader2, Wind, Building2, FileText, User, Phone, Mail, Lock, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { api } from '../../../lib/api';
import { auth } from '../../../lib/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';

interface OperatorRegisterProps {
    onSuccess?: () => void;
    onBackToLogin?: () => void;
}

type FormState = {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
    phone: string;
    companyName: string;
    licenseNumber: string;
    contactPerson: string;
};

const initialForm: FormState = {
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    companyName: '',
    licenseNumber: '',
    contactPerson: '',
};

export function OperatorRegister({ onSuccess, onBackToLogin }: OperatorRegisterProps) {
    const [form, setForm] = useState<FormState>(initialForm);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
        if (error) setError(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (form.password !== form.confirmPassword) {
            setError('Passwords do not match');
            return;
        }
        if (form.password.length < 8) {
            setError('Password must be at least 8 characters');
            return;
        }

        setLoading(true);
        try {
            // 1. Register operator on backend (creates Firebase + Mongo records)
            await api.registerOperator({
                email: form.email,
                password: form.password,
                name: form.name,
                phone: form.phone,
                companyName: form.companyName,
                licenseNumber: form.licenseNumber,
                contactPerson: form.contactPerson || form.name,
            });

            // 2. Sign in to Firebase so the user has a session
            await signInWithEmailAndPassword(auth, form.email, form.password);

            setSuccess(true);
            if (onSuccess) onSuccess();
        } catch (err: unknown) {
            const e = err as { message?: string };
            setError(e?.message || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
                <Card className="max-w-md w-full">
                    <CardContent className="p-8 text-center">
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <CheckCircle className="h-8 w-8 text-green-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900 mb-2">Registration Submitted!</h2>
                        <p className="text-slate-600 mb-6">
                            Your operator account is now <strong>pending admin approval</strong>. You'll be able to
                            access the operator dashboard once an administrator reviews and approves your account.
                        </p>
                        <p className="text-sm text-slate-500 mb-6">
                            You are already signed in. You can check your approval status anytime by logging in.
                        </p>
                        <Button
                            className="w-full bg-[#1e3a8a] hover:bg-[#1e3a8a]/90"
                            onClick={() => onSuccess?.()}
                        >
                            Continue to Dashboard
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
            <div className="w-full max-w-2xl">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="flex items-center justify-center gap-2 mb-3">
                        <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center">
                            <Wind className="h-6 w-6 text-blue-400" />
                        </div>
                        <span className="text-2xl font-bold text-white">MapsMyWay</span>
                    </div>
                    <h1 className="text-3xl font-bold text-white mb-2">Register as Operator</h1>
                    <p className="text-slate-400">
                        Submit your details for admin approval to list helicopter services
                    </p>
                </div>

                <Card className="shadow-2xl">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg font-semibold text-slate-800">Operator Registration</CardTitle>
                        <p className="text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-md px-3 py-2 mt-2">
                            ⏳ Your account will be <strong>pending</strong> until an administrator approves it.
                        </p>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            {/* Personal Info */}
                            <div>
                                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Personal Information</p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Full Name *</label>
                                        <div className="relative">
                                            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                            <input
                                                name="name" required value={form.name} onChange={handleChange}
                                                placeholder="Your full name"
                                                className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number *</label>
                                        <div className="relative">
                                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                            <input
                                                name="phone" required value={form.phone} onChange={handleChange}
                                                placeholder="+91 98765 43210" type="tel"
                                                className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Company Info */}
                            <div>
                                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Company Details</p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Company Name *</label>
                                        <div className="relative">
                                            <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                            <input
                                                name="companyName" required value={form.companyName} onChange={handleChange}
                                                placeholder="Himalayan Heli Services Pvt. Ltd."
                                                className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">License Number *</label>
                                        <div className="relative">
                                            <FileText className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                            <input
                                                name="licenseNumber" required value={form.licenseNumber} onChange={handleChange}
                                                placeholder="DGCA-XXX-YYYY"
                                                className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        </div>
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Contact Person (optional)</label>
                                        <div className="relative">
                                            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                            <input
                                                name="contactPerson" value={form.contactPerson} onChange={handleChange}
                                                placeholder="Primary contact name"
                                                className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Account Credentials */}
                            <div>
                                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Account Credentials</p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Email Address *</label>
                                        <div className="relative">
                                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                            <input
                                                name="email" type="email" required value={form.email} onChange={handleChange}
                                                placeholder="operator@company.com"
                                                className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Password *</label>
                                        <div className="relative">
                                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                            <input
                                                name="password" type="password" required value={form.password} onChange={handleChange}
                                                placeholder="Min. 8 characters"
                                                className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Confirm Password *</label>
                                        <div className="relative">
                                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                            <input
                                                name="confirmPassword" type="password" required value={form.confirmPassword} onChange={handleChange}
                                                placeholder="Repeat password"
                                                className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Error */}
                            {error && (
                                <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">
                                    <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                                    <span>{error}</span>
                                </div>
                            )}

                            {/* Submit */}
                            <Button
                                type="submit" disabled={loading}
                                className="w-full bg-[#1e3a8a] hover:bg-[#1e3a8a]/90 text-white py-2.5"
                            >
                                {loading ? (
                                    <><Loader2 className="h-4 w-4 animate-spin mr-2" />Submitting Registration…</>
                                ) : (
                                    'Submit Operator Registration'
                                )}
                            </Button>

                            <p className="text-center text-sm text-slate-500">
                                Already have an account?{' '}
                                <button type="button" onClick={onBackToLogin} className="text-blue-600 hover:underline font-medium">
                                    Sign In
                                </button>
                            </p>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
