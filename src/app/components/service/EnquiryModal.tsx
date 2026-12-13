import { useState, useEffect } from 'react';
import { X, Loader2, CheckCircle, Package, User, Mail, Phone, MessageSquare } from 'lucide-react';
import { api } from '../../../lib/api';
import { useConfig } from '../../../contexts/ConfigContext';
import { toast } from 'sonner';
import { TREKS } from '../../../lib/treks-data';
import { ChevronDown } from 'lucide-react';

interface EnquiryModalProps {
    isOpen: boolean;
    onClose: () => void;
    selectedPackage?: string;
}

export function EnquiryModal({ isOpen, onClose, selectedPackage = '' }: EnquiryModalProps) {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        package: selectedPackage,
        customPackage: '',
        message: ''
    });
    const [packages, setPackages] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [fetchingPackages, setFetchingPackages] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchPackages = async () => {
            setFetchingPackages(true);
            try {
                const response = await api.getActiveEnquiryPackages();
                setPackages(response.data);
            } catch (err) {
                console.error('Failed to fetch packages', err);
            } finally {
                setFetchingPackages(false);
            }
        };

        if (isOpen) {
            fetchPackages();
            setFormData(prev => ({
                ...prev,
                package: selectedPackage,
                customPackage: ''
            }));
            setSuccess(false);
            setError(null);
        }
    }, [isOpen, selectedPackage]);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validation
        if (!formData.package) {
            setError('Please select a package');
            return;
        }
        if (formData.package === 'other' && !formData.customPackage.trim()) {
            setError('Please specify your package');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const finalPackage = formData.package === 'other' ? formData.customPackage : formData.package;
            await api.submitEnquiry({
                ...formData,
                package: finalPackage,
                source: window.location.href
            });
            setSuccess(true);
            toast.success('Enquiry submitted successfully!');
        } catch (err: any) {
            setError(err.message || 'Failed to submit enquiry. Please try again.');
            toast.error(err.message || 'Submission failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl animate-in zoom-in-95 duration-300 max-h-[90vh] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200">
                <div className="relative p-5 sm:p-8">
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
                    >
                        <X className="h-5 w-5" />
                    </button>

                    {success ? (
                        <div className="py-12 text-center animate-in zoom-in-95 duration-500">
                            <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                <CheckCircle className="h-10 w-10 text-green-500" />
                            </div>
                            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-3">Enquiry Received!</h2>
                            <p className="text-sm sm:text-base text-slate-600 mb-8 max-w-xs mx-auto">
                                Thank you for your interest. Our travel experts will contact you soon to plan your journey.
                            </p>
                            <button
                                onClick={onClose}
                                className="w-full sm:w-auto px-8 py-3 bg-[#1e3a8a] text-white font-semibold rounded-xl hover:bg-[#1e3a8a]/90 transition-all shadow-lg shadow-blue-900/10"
                            >
                                Close
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="mb-8">
                                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-1.5">Enquire Now</h2>
                                <p className="text-xs sm:text-sm text-slate-500">Fill in the details below and we'll get back to you with a custom plan.</p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                {/* Name */}
                                <div className="space-y-1.5">
                                    <label htmlFor="name" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                        <User className="h-3.5 w-3.5 text-slate-400" /> Full Name
                                    </label>
                                    <input
                                        type="text"
                                        id="name"
                                        required
                                        placeholder="Enter your name"
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]/20 focus:border-[#1e3a8a] transition-all text-[#1e3a8a] font-medium"
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {/* Email */}
                                    <div className="space-y-1.5">
                                        <label htmlFor="email" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                            <Mail className="h-3.5 w-3.5 text-slate-400" /> Email
                                        </label>
                                        <input
                                            type="email"
                                            id="email"
                                            required
                                            placeholder="Enter your email"
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]/20 focus:border-[#1e3a8a] transition-all text-[#1e3a8a] font-medium"
                                            value={formData.email}
                                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                                        />
                                    </div>
                                    {/* Phone */}
                                    <div className="space-y-1.5">
                                        <label htmlFor="phone" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                            <Phone className="h-3.5 w-3.5 text-slate-400" /> Phone Number
                                        </label>
                                        <input
                                            type="tel"
                                            id="phone"
                                            required
                                            placeholder="+91 00000 00000"
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]/20 focus:border-[#1e3a8a] transition-all text-[#1e3a8a] font-medium"
                                            value={formData.phone}
                                            onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                        />
                                    </div>
                                </div>

                                {/* Package Select */}
                                <div className="space-y-1.5">
                                    <label htmlFor="package" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                        <Package className="h-3.5 w-3.5 text-slate-400" /> Select Package
                                    </label>
                                    <div className="relative">
                                        <select
                                            id="package"
                                            required
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]/20 focus:border-[#1e3a8a] transition-all cursor-pointer appearance-none text-[#1e3a8a] font-medium"
                                            value={formData.package}
                                            onChange={e => setFormData({ ...formData, package: e.target.value })}
                                            disabled={fetchingPackages}
                                        >
                                            <option value="" className="text-slate-900">Select a package</option>
                                            
                                            {/* Tours */}
                                            <optgroup label="Tour Packages" className="text-slate-900 font-bold">
                                                {packages.filter(p => p.category === 'tour').map(p => (
                                                    <option key={p._id} value={p.name} className="text-slate-900">{p.name}</option>
                                                ))}
                                            </optgroup>

                                            {/* Treks */}
                                            <optgroup label="Trekking Expeditions" className="text-slate-900 font-bold">
                                                {/* Dynamic from DB */}
                                                {packages.filter(p => p.category === 'trek').map(p => (
                                                    <option key={p._id} value={p.name} className="text-slate-900">{p.name}</option>
                                                ))}
                                                {/* Static from treks-data if not already present */}
                                                {TREKS.map(t => (
                                                    <option key={t.slug} value={t.name} className="text-slate-900">{t.name}</option>
                                                ))}
                                            </optgroup>

                                            {/* Chalo Series */}
                                            <optgroup label="Chalo Series Destinations" className="text-slate-900 font-bold">
                                                {packages.filter(p => p.category === 'chalo').map(p => (
                                                    <option key={p._id} value={p.name} className="text-slate-900">{p.name}</option>
                                                ))}
                                            </optgroup>

                                            <option value="other" className="text-slate-900">Other</option>
                                        </select>
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                            <ChevronDown className="h-4 w-4" />
                                        </div>
                                    </div>
                                </div>

                                {/* Custom Package Input if 'Other' selected */}
                                {formData.package === 'other' && (
                                    <div className="space-y-1.5 animate-in slide-in-from-top-2 duration-300">
                                        <label htmlFor="customPackage" className="text-sm font-semibold text-slate-700">
                                            Please specify your package
                                        </label>
                                        <input
                                            type="text"
                                            id="customPackage"
                                            required
                                            placeholder="Enter package name"
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]/20 focus:border-[#1e3a8a] transition-all text-[#1e3a8a] font-medium"
                                            value={formData.customPackage}
                                            onChange={e => setFormData({ ...formData, customPackage: e.target.value })}
                                        />
                                    </div>
                                )}

                                {/* Message */}
                                <div className="space-y-1.5">
                                    <label htmlFor="message" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                        <MessageSquare className="h-3.5 w-3.5 text-slate-400" /> Optional Message
                                    </label>
                                    <textarea
                                        id="message"
                                        placeholder="Any specific requirements or questions?"
                                        rows={3}
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]/20 focus:border-[#1e3a8a] transition-all resize-none text-[#1e3a8a] font-medium"
                                        value={formData.message}
                                        onChange={e => setFormData({ ...formData, message: e.target.value })}
                                    />
                                </div>

                                {error && <p className="text-sm font-medium text-red-500">{error}</p>}

                                <button
                                    type="submit"
                                    disabled={loading || fetchingPackages}
                                    className="w-full py-4 bg-[#1e3a8a] text-white font-bold rounded-xl hover:bg-[#1e3a8a]/90 transition-all shadow-lg shadow-blue-900/10 flex items-center justify-center gap-2 disabled:bg-slate-300 disabled:shadow-none"
                                >
                                    {loading ? (
                                        <Loader2 className="h-5 w-5 animate-spin" />
                                    ) : (
                                        'Submit Enquiry'
                                    )}
                                </button>
                            </form>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
