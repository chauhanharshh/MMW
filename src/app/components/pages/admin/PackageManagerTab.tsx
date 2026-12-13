import React, { useState, useEffect } from 'react';
import {
    Plus,
    Trash2,
    Edit2,
    Save,
    X,
    Search,
    Loader2,
    Package,
    Check,
    AlertCircle
} from 'lucide-react';
import { api } from '../../../../lib/api';
import { toast } from 'sonner';

interface EnquiryPackage {
    _id: string;
    name: string;
    category: 'tour' | 'chalo' | 'other';
    isActive: boolean;
    createdAt: string;
}

export function PackageManagerTab() {
    const [packages, setPackages] = useState<EnquiryPackage[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        category: 'tour' as 'tour' | 'chalo' | 'other',
        isActive: true
    });

    const fetchPackages = async () => {
        setLoading(true);
        try {
            const response = await api.getAllEnquiryPackages();
            setPackages(response.data);
        } catch (error) {
            toast.error('Failed to load packages');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPackages();
    }, []);

    const handleSave = async () => {
        if (!formData.name.trim()) {
            toast.error('Package name is required');
            return;
        }

        try {
            if (editingId) {
                await api.updateEnquiryPackage(editingId, formData);
                toast.success('Package updated');
            } else {
                await api.createEnquiryPackage(formData);
                toast.success('Package added');
            }
            setIsAdding(false);
            setEditingId(null);
            setFormData({ name: '', category: 'tour', isActive: true });
            fetchPackages();
        } catch (error: any) {
            toast.error(error.message || 'Failed to save package');
        }
    };

    const handleEdit = (pkg: EnquiryPackage) => {
        setEditingId(pkg._id);
        setFormData({
            name: pkg.name,
            category: pkg.category,
            isActive: pkg.isActive
        });
        setIsAdding(true);
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this package?')) return;
        try {
            await api.deleteEnquiryPackage(id);
            toast.success('Package deleted');
            fetchPackages();
        } catch (error) {
            toast.error('Failed to delete package');
        }
    };

    const toggleStatus = async (pkg: EnquiryPackage) => {
        try {
            await api.updateEnquiryPackage(pkg._id, { isActive: !pkg.isActive });
            toast.success(`Package ${pkg.isActive ? 'disabled' : 'enabled'}`);
            fetchPackages();
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const filteredPackages = packages.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Header Actions */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search packages..."
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <button
                    onClick={() => {
                        setIsAdding(true);
                        setEditingId(null);
                        setFormData({ name: '', category: 'tour', isActive: true });
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                >
                    <Plus className="h-4 w-4" />
                    Add New Package
                </button>
            </div>

            {/* Add/Edit Form Overlay */}
            {isAdding && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 animate-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-slate-900">
                                {editingId ? 'Edit Package' : 'Add New Package'}
                            </h3>
                            <button onClick={() => setIsAdding(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                                <X className="h-5 w-5 text-slate-500" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Package Name</label>
                                <input
                                    type="text"
                                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Category</label>
                                <select
                                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                                >
                                    <option value="tour">Tour Package</option>
                                    <option value="chalo">Chalo Series Destination</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    id="isActive"
                                    checked={formData.isActive}
                                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                                    className="rounded text-blue-600 focus:ring-blue-500"
                                />
                                <label htmlFor="isActive" className="text-sm font-medium text-slate-700">Active (Visible in enquiry form)</label>
                            </div>
                        </div>

                        <div className="flex gap-3 mt-8">
                            <button
                                onClick={() => setIsAdding(false)}
                                className="flex-1 px-4 py-2 border border-slate-200 text-slate-600 font-semibold rounded-lg hover:bg-slate-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                className="flex-1 px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                {editingId ? 'Save Changes' : 'Create Package'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Packages Table */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50 border-b border-slate-100">
                            <tr>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Name</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Category</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {loading ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-12 text-center">
                                        <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-2" />
                                        <span className="text-sm text-slate-500">Loading packages...</span>
                                    </td>
                                </tr>
                            ) : filteredPackages.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-12 text-center">
                                        <Package className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                                        <p className="text-slate-500">No packages found</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredPackages.map((pkg) => (
                                    <tr key={pkg._id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <span className="text-sm font-semibold text-slate-900">{pkg.name}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${pkg.category === 'tour' ? 'bg-blue-50 text-blue-700' :
                                                    pkg.category === 'chalo' ? 'bg-purple-50 text-purple-700' :
                                                        'bg-slate-100 text-slate-700'
                                                }`}>
                                                {pkg.category === 'tour' ? 'Tour Package' : pkg.category === 'chalo' ? 'Destination' : 'Other'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() => toggleStatus(pkg)}
                                                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium transition-colors ${pkg.isActive
                                                        ? 'bg-green-50 text-green-700 hover:bg-green-100'
                                                        : 'bg-red-50 text-red-700 hover:bg-red-100'
                                                    }`}
                                            >
                                                {pkg.isActive ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                                                {pkg.isActive ? 'Active' : 'Inactive'}
                                            </button>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => handleEdit(pkg)}
                                                    className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-all"
                                                    title="Edit"
                                                >
                                                    <Edit2 className="h-4 w-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(pkg._id)}
                                                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-all"
                                                    title="Delete"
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
