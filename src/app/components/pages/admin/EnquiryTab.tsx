import { useState, useEffect } from 'react';
import {
    Search,
    Filter,
    MoreHorizontal,
    CheckCircle,
    Clock,
    Trash2,
    Mail,
    Phone,
    Package,
    ExternalLink,
    Loader2,
    User
} from 'lucide-react';
import { api } from '../../../../lib/api';
import { toast } from 'sonner';

interface Enquiry {
    _id: string;
    name: string;
    email: string;
    phone: string;
    package: string;
    message?: string;
    source: string;
    status: 'new' | 'contacted' | 'resolved';
    createdAt: string;
}

interface EnquiryTabProps {
    initialEnquiries: Enquiry[];
    onRefresh: () => void;
}

export function EnquiryTab({ initialEnquiries, onRefresh }: EnquiryTabProps) {
    const [enquiries, setEnquiries] = useState<Enquiry[]>(initialEnquiries);
    const [loading, setLoading] = useState(false);
    const [filter, setFilter] = useState<'all' | 'new' | 'contacted' | 'resolved'>('all');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        setEnquiries(initialEnquiries);
    }, [initialEnquiries]);

    const fetchEnquiries = async () => {
        onRefresh();
    };

    const handleUpdateStatus = async (id: string, status: Enquiry['status']) => {
        try {
            await api.updateEnquiryStatus(id, status);
            setEnquiries(prev => prev.map(e => e._id === id ? { ...e, status } : e));
            toast.success(`Enquiry marked as ${status}`);
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this enquiry?')) return;
        try {
            await api.deleteEnquiry(id);
            setEnquiries(prev => prev.filter(e => e._id !== id));
            toast.success('Enquiry deleted');
        } catch (error) {
            toast.error('Failed to delete enquiry');
        }
    };

    const filteredEnquiries = enquiries.filter(e => {
        const matchesFilter = filter === 'all' || e.status === filter;
        const matchesSearch =
            e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            e.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            e.package.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const getStatusBadge = (status: Enquiry['status']) => {
        switch (status) {
            case 'new':
                return <span className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider bg-blue-50 text-blue-600 rounded-full flex items-center gap-1.5 w-fit"><Clock className="h-3 w-3" /> New</span>;
            case 'contacted':
                return <span className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider bg-amber-50 text-amber-600 rounded-full flex items-center gap-1.5 w-fit"><MoreHorizontal className="h-3 w-3" /> Contacted</span>;
            case 'resolved':
                return <span className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider bg-green-50 text-green-600 rounded-full flex items-center gap-1.5 w-fit"><CheckCircle className="h-3 w-3" /> Resolved</span>;
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-xl font-bold text-slate-900">Tour Enquiries</h2>
                    <p className="text-sm text-slate-500">Manage and respond to customer enquiries from the website.</p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={fetchEnquiries}
                        className="p-2 text-slate-500 hover:text-[#1e3a8a] hover:bg-slate-100 rounded-lg transition-colors"
                        title="Refresh"
                    >
                        <MoreHorizontal className="h-5 w-5" />
                    </button>
                </div>
            </div>

            {/* Filters & Search */}
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search by name, email or package..."
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]/10 focus:border-[#1e3a8a] transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-xl w-fit">
                    {(['all', 'new', 'contacted', 'resolved'] as const).map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all ${filter === f
                                ? 'bg-white text-[#1e3a8a] shadow-sm'
                                : 'text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            {f.charAt(0).toUpperCase() + f.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            {/* Table */}
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50 border-bottom border-slate-100">
                                <th className="px-6 py-4 text-[13px] font-bold text-slate-600 uppercase tracking-wider">User Details</th>
                                <th className="px-6 py-4 text-[13px] font-bold text-slate-600 uppercase tracking-wider">Package & Date</th>
                                <th className="px-6 py-4 text-[13px] font-bold text-slate-600 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-4 text-[13px] font-bold text-slate-600 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-20 text-center">
                                        <Loader2 className="h-8 w-8 text-[#1e3a8a] animate-spin mx-auto mb-3" />
                                        <p className="text-sm text-slate-500 font-medium">Loading enquiries...</p>
                                    </td>
                                </tr>
                            ) : filteredEnquiries.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-20 text-center">
                                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <Mail className="h-8 w-8 text-slate-300" />
                                        </div>
                                        <p className="text-slate-500 font-medium font-medium">No enquiries found</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredEnquiries.map((enquiry) => (
                                    <tr key={enquiry._id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 bg-blue-50 rounded-full flex items-center justify-center text-[#1e3a8a]">
                                                    <User className="h-5 w-5" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-slate-900">{enquiry.name}</p>
                                                    <div className="flex items-center gap-3 mt-1">
                                                        <a href={`mailto:${enquiry.email}`} className="text-xs text-slate-500 hover:text-[#1e3a8a] flex items-center gap-1">
                                                            <Mail className="h-3 w-3" /> {enquiry.email}
                                                        </a>
                                                        <a href={`tel:${enquiry.phone}`} className="text-xs text-slate-500 hover:text-[#1e3a8a] flex items-center gap-1">
                                                            <Phone className="h-3 w-3" /> {enquiry.phone}
                                                        </a>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-2 mb-1.5">
                                                <Package className="h-3.5 w-3.5 text-[#1e3a8a]" />
                                                <span className="text-sm font-semibold text-slate-900">{enquiry.package}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Clock className="h-3.5 w-3.5 text-slate-400" />
                                                <span className="text-xs text-slate-500">{new Date(enquiry.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                                            </div>
                                            {enquiry.message && (
                                                <p className="mt-2 p-2 bg-slate-50 border border-slate-100 rounded text-xs text-slate-600 line-clamp-2 italic">
                                                    "{enquiry.message}"
                                                </p>
                                            )}
                                        </td>
                                        <td className="px-6 py-5">
                                            {getStatusBadge(enquiry.status)}
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                {enquiry.status === 'new' && (
                                                    <button
                                                        onClick={() => handleUpdateStatus(enquiry._id, 'contacted')}
                                                        className="p-2 bg-amber-50 text-amber-600 hover:bg-amber-100 rounded-lg transition-colors"
                                                        title="Mark as Contacted"
                                                    >
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </button>
                                                )}
                                                {enquiry.status !== 'resolved' && (
                                                    <button
                                                        onClick={() => handleUpdateStatus(enquiry._id, 'resolved')}
                                                        className="p-2 bg-green-50 text-green-600 hover:bg-green-100 rounded-lg transition-colors"
                                                        title="Mark as Resolved"
                                                    >
                                                        <CheckCircle className="h-4 w-4" />
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => handleDelete(enquiry._id)}
                                                    className="p-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                                                    title="Delete Enquiry"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
