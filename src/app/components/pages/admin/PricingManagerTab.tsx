import { useState, useEffect } from 'react';
import { 
    Plus, Edit2, Trash2, Tag, Percent, Star, Check, X, 
    ChevronRight, Loader2, Save, MoveUp, MoveDown, Plane
} from 'lucide-react';
import { Button } from '../../ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../ui/card';
import { Skeleton } from '../../ui/skeleton';
import { api, type PricingCard, type HelicopterRoute } from '../../../../lib/api';

type ManagerMode = 'cards' | 'helicopter';

export function PricingManagerTab() {
    const [mode, setMode] = useState<ManagerMode>('cards');
    const [cards, setCards] = useState<PricingCard[]>([]);
    const [heliRoutes, setHeliRoutes] = useState<HelicopterRoute[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Form states
    const [editingCard, setEditingCard] = useState<Partial<PricingCard> | null>(null);
    const [editingHeli, setEditingHeli] = useState<Partial<HelicopterRoute> | null>(null);

    const fetchData = async () => {
        setLoading(true);
        setError(null);
        try {
            const [cardsRes, heliRes] = await Promise.all([
                api.getAdminPricingCards(),
                api.getAdminHelicopterRoutes()
            ]);
            setCards(cardsRes.data);
            setHeliRoutes(heliRes.data);
        } catch (err: any) {
            setError(err.message || 'Failed to fetch pricing data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // --- Card Handlers ---

    const handleSaveCard = async () => {
        if (!editingCard?.title || !editingCard?.price) {
            alert('Title and Price are required');
            return;
        }

        setSubmitting(true);
        try {
            if (editingCard._id) {
                await api.updatePricingCard(editingCard._id, editingCard);
            } else {
                await api.createPricingCard(editingCard);
            }
            await fetchData();
            setEditingCard(null);
        } catch (err: any) {
            alert(err.message || 'Failed to save card');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteCard = async (id: string) => {
        if (!confirm('Are you sure you want to delete this card?')) return;
        try {
            await api.deletePricingCard(id);
            await fetchData();
        } catch (err: any) {
            alert(err.message || 'Failed to delete card');
        }
    };

    // --- Heli Handlers ---

    const handleSaveHeli = async () => {
        if (!editingHeli?.route || !editingHeli?.price || !editingHeli?.type) {
            alert('Route, Type and Price are required');
            return;
        }

        setSubmitting(true);
        try {
            if (editingHeli._id) {
                await api.updateHelicopterRoute(editingHeli._id, editingHeli);
            } else {
                await api.createHelicopterRoute(editingHeli);
            }
            await fetchData();
            setEditingHeli(null);
        } catch (err: any) {
            alert(err.message || 'Failed to save route');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteHeli = async (id: string) => {
        if (!confirm('Are you sure you want to delete this route?')) return;
        try {
            await api.deleteHelicopterRoute(id);
            await fetchData();
        } catch (err: any) {
            alert(err.message || 'Failed to delete route');
        }
    };

    if (loading) return <PricingSkeleton />;

    return (
        <div className="space-y-6">
            {/* Header Card */}
            <Card className="border-none shadow-sm bg-gradient-to-br from-[#1e3a8a] to-blue-800 text-white">
                <CardHeader>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <CardTitle className="text-xl">Pricing Manager</CardTitle>
                            <CardDescription className="text-blue-100">
                                Manage tour cards, trekking expeditions, and helicopter service prices.
                            </CardDescription>
                        </div>
                        <div className="flex bg-white/10 p-1 rounded-lg backdrop-blur-sm self-start">
                            <button
                                onClick={() => setMode('cards')}
                                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${mode === 'cards' ? 'bg-white text-[#1e3a8a] shadow-sm' : 'text-white hover:bg-white/10'}`}
                            >
                                Tour & Trek Cards
                            </button>
                            <button
                                onClick={() => setMode('helicopter')}
                                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${mode === 'helicopter' ? 'bg-white text-[#1e3a8a] shadow-sm' : 'text-white hover:bg-white/10'}`}
                            >
                                Helicopter Routes
                            </button>
                        </div>
                    </div>
                </CardHeader>
            </Card>

            {error && (
                <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl flex items-center gap-2 text-sm">
                    <X className="h-4 w-4" /> {error}
                </div>
            )}

            {mode === 'cards' ? (
                <div className="space-y-4">
                    <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                        <h3 className="font-semibold text-slate-800">Tour & Trek Packages</h3>
                        <Button 
                            onClick={() => setEditingCard({ category: 'tour', features: [], isActive: true, isBestSeller: false })}
                            className="bg-[#1e3a8a] hover:bg-blue-900"
                        >
                            <Plus className="h-4 w-4 mr-2" /> Add New Card
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {cards.map(card => (
                            <PricingCardRow 
                                key={card._id} 
                                card={card} 
                                onEdit={setEditingCard} 
                                onDelete={handleDeleteCard} 
                            />
                        ))}
                    </div>

                    {cards.length === 0 && !loading && (
                        <div className="text-center py-20 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                            <Tag className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                            <p className="text-slate-500">No pricing cards found. Create your first one!</p>
                        </div>
                    )}
                </div>
            ) : (
                <div className="space-y-4">
                    <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                        <h3 className="font-semibold text-slate-800">Helicopter Services</h3>
                        <Button 
                            onClick={() => setEditingHeli({ route: '', type: 'Shuttle', price: '', isActive: true })}
                            className="bg-[#1e3a8a] hover:bg-blue-900"
                        >
                            <Plus className="h-4 w-4 mr-2" /> Add Route
                        </Button>
                    </div>

                    <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 border-b border-slate-100">
                                <tr>
                                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Route</th>
                                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Type</th>
                                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Price</th>
                                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {heliRoutes.map(route => (
                                    <tr key={route._id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4 font-medium text-slate-900">{route.route}</td>
                                        <td className="px-6 py-4 text-slate-600">{route.type}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="text-[#1e3a8a] font-semibold">{route.price}</span>
                                                {route.originalPrice && (
                                                    <span className="text-[10px] text-slate-400 line-through">{route.originalPrice}</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            {route.isActive ? (
                                                <span className="px-2 py-1 bg-green-50 text-green-600 text-[10px] font-bold rounded uppercase">Active</span>
                                            ) : (
                                                <span className="px-2 py-1 bg-slate-100 text-slate-500 text-[10px] font-bold rounded uppercase">Hidden</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right space-x-2">
                                            <Button variant="ghost" size="sm" onClick={() => setEditingHeli(route)}>
                                                <Edit2 className="h-4 w-4 text-slate-400 hover:text-blue-600" />
                                            </Button>
                                            <Button variant="ghost" size="sm" onClick={() => handleDeleteHeli(route._id)}>
                                                <Trash2 className="h-4 w-4 text-slate-400 hover:text-red-600" />
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {heliRoutes.length === 0 && !loading && (
                        <div className="text-center py-20 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                            <Plane className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                            <p className="text-slate-500">No helicopter routes found.</p>
                        </div>
                    )}
                </div>
            )}

            {/* Editing Card Modal/Overlay */}
            {editingCard && (
                <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
                        <CardHeader className="border-b sticky top-0 bg-white z-10">
                            <div className="flex items-center justify-between">
                                <CardTitle>{editingCard._id ? 'Edit Pricing Card' : 'Add Pricing Card'}</CardTitle>
                                <Button variant="ghost" size="sm" onClick={() => setEditingCard(null)}>
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium">Title</label>
                                    <input 
                                        type="text" 
                                        className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 uppercase"
                                        value={editingCard.title || ''}
                                        onChange={e => setEditingCard({...editingCard, title: e.target.value})}
                                        placeholder="e.g. SPIRITUAL HARIDWAR"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium">Category</label>
                                    <select 
                                        className="w-full border rounded-lg px-3 py-2 text-sm"
                                        value={editingCard.category || 'tour'}
                                        onChange={e => setEditingCard({...editingCard, category: e.target.value as any})}
                                    >
                                        <option value="tour">Tour Package</option>
                                        <option value="trek">Trek Package</option>
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium">Original Price (Strike-through)</label>
                                    <input 
                                        type="text" 
                                        className="w-full border rounded-lg px-3 py-2 text-sm"
                                        value={editingCard.originalPrice || ''}
                                        onChange={e => setEditingCard({...editingCard, originalPrice: e.target.value})}
                                        placeholder="e.g. ₹5,500"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium">Final Price</label>
                                    <input 
                                        type="text" 
                                        className="w-full border rounded-lg px-3 py-2 text-sm font-bold text-blue-600"
                                        value={editingCard.price || ''}
                                        onChange={e => setEditingCard({...editingCard, price: e.target.value})}
                                        placeholder="e.g. ₹4,999"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium">Price Basis (Suffix)</label>
                                    <input 
                                        type="text" 
                                        className="w-full border rounded-lg px-3 py-2 text-sm"
                                        value={editingCard.priceUnit || ''}
                                        onChange={e => setEditingCard({...editingCard, priceUnit: e.target.value})}
                                        placeholder="e.g. /person"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium">Duration</label>
                                    <input 
                                        type="text" 
                                        className="w-full border rounded-lg px-3 py-2 text-sm"
                                        value={editingCard.duration || ''}
                                        onChange={e => setEditingCard({...editingCard, duration: e.target.value})}
                                        placeholder="e.g. 2 Days"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium">Discount Label (Optional)</label>
                                    <input 
                                        type="text" 
                                        className="w-full border rounded-lg px-3 py-2 text-sm"
                                        value={editingCard.discountText || ''}
                                        onChange={e => setEditingCard({...editingCard, discountText: e.target.value})}
                                        placeholder="e.g. 10% OFF"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium">Display Order</label>
                                    <input 
                                        type="number" 
                                        className="w-full border rounded-lg px-3 py-2 text-sm"
                                        value={editingCard.displayOrder || 0}
                                        onChange={e => setEditingCard({...editingCard, displayOrder: parseInt(e.target.value)})}
                                    />
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <label className="text-sm font-medium">Features / Details</label>
                                    <Button 
                                        size="sm" 
                                        variant="outline" 
                                        onClick={() => setEditingCard({...editingCard, features: [...(editingCard.features || []), '']})}
                                    >
                                        Add Feature
                                    </Button>
                                </div>
                                {(editingCard.features || []).map((feat, idx) => (
                                    <div key={idx} className="flex gap-2">
                                        <input 
                                            type="text" 
                                            className="flex-1 border rounded-lg px-3 py-1.5 text-sm"
                                            value={feat}
                                            onChange={e => {
                                                const newFeats = [...(editingCard.features || [])];
                                                newFeats[idx] = e.target.value;
                                                setEditingCard({...editingCard, features: newFeats});
                                            }}
                                            placeholder="e.g. Deluxe Hotels"
                                        />
                                        <Button variant="ghost" size="sm" onClick={() => {
                                            const newFeats = (editingCard.features || []).filter((_, i) => i !== idx);
                                            setEditingCard({...editingCard, features: newFeats});
                                        }}>
                                            <X className="h-4 w-4 text-red-400" />
                                        </Button>
                                    </div>
                                ))}
                            </div>

                            <div className="pt-4 border-t flex flex-wrap gap-4">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input 
                                        type="checkbox" 
                                        checked={editingCard.isActive} 
                                        onChange={e => setEditingCard({...editingCard, isActive: e.target.checked})} 
                                    />
                                    <span className="text-sm">Active & Visible</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input 
                                        type="checkbox" 
                                        checked={editingCard.isBestSeller} 
                                        onChange={e => setEditingCard({...editingCard, isBestSeller: e.target.checked})} 
                                    />
                                    <span className="text-sm">Mark as Best Seller / Popular</span>
                                </label>
                            </div>

                            <div className="pt-6 flex justify-end gap-3">
                                <Button variant="outline" onClick={() => setEditingCard(null)} disabled={submitting}>Cancel</Button>
                                <Button 
                                    onClick={handleSaveCard} 
                                    disabled={submitting}
                                    className="bg-[#1e3a8a] min-w-[100px]"
                                >
                                    {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Save className="h-4 w-4 mr-2" /> Save</>}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* Editing Heli Modal */}
            {editingHeli && (
                <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <Card className="w-full max-w-lg shadow-2xl">
                        <CardHeader className="border-b">
                            <div className="flex items-center justify-between">
                                <CardTitle>{editingHeli._id ? 'Edit Heli Route' : 'Add Heli Route'}</CardTitle>
                                <Button variant="ghost" size="sm" onClick={() => setEditingHeli(null)}>
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent className="p-6 space-y-4">
                            <div className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium">Route Name</label>
                                    <input 
                                        type="text" 
                                        className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none"
                                        value={editingHeli.route || ''}
                                        onChange={e => setEditingHeli({...editingHeli, route: e.target.value})}
                                        placeholder="e.g. Phata to Kedarnath"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium">Service Type</label>
                                    <input 
                                        type="text" 
                                        className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none"
                                        value={editingHeli.type || ''}
                                        onChange={e => setEditingHeli({...editingHeli, type: e.target.value})}
                                        placeholder="e.g. Shuttle (Round Trip)"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium">Original Price (Strike-through)</label>
                                    <input 
                                        type="text" 
                                        className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none"
                                        value={editingHeli.originalPrice || ''}
                                        onChange={e => setEditingHeli({...editingHeli, originalPrice: e.target.value})}
                                        placeholder="e.g. ₹6,500"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium">Final Price / Range</label>
                                    <input 
                                        type="text" 
                                        className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none font-bold text-blue-600"
                                        value={editingHeli.price || ''}
                                        onChange={e => setEditingHeli({...editingHeli, price: e.target.value})}
                                        placeholder="e.g. ₹5,500 - ₹7,500"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4 pt-2">
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-medium">Order</label>
                                        <input 
                                            type="number" 
                                            className="w-full border rounded-lg px-3 py-2 text-sm"
                                            value={editingHeli.displayOrder || 0}
                                            onChange={e => setEditingHeli({...editingHeli, displayOrder: parseInt(e.target.value)})}
                                        />
                                    </div>
                                    <div className="flex items-end pb-3">
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input 
                                                type="checkbox" 
                                                checked={editingHeli.isActive} 
                                                onChange={e => setEditingHeli({...editingHeli, isActive: e.target.checked})} 
                                            />
                                            <span className="text-sm">Is Active</span>
                                        </label>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-6 border-t flex justify-end gap-3">
                                <Button variant="outline" onClick={() => setEditingHeli(null)} disabled={submitting}>Cancel</Button>
                                <Button 
                                    onClick={handleSaveHeli} 
                                    disabled={submitting}
                                    className="bg-[#1e3a8a] min-w-[100px]"
                                >
                                    {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Save className="h-4 w-4 mr-2" /> Save</>}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
}

function PricingCardRow({ card, onEdit, onDelete }: { 
    card: PricingCard; 
    onEdit: (c: PricingCard) => void;
    onDelete: (id: string) => void;
}) {
    return (
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex flex-col sm:flex-row gap-4 group">
            <div className="flex-1 space-y-2">
                <div className="flex items-start justify-between">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                                {card.category}
                            </span>
                            {card.isBestSeller && (
                                <span className="bg-amber-100 text-amber-700 text-[9px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1 uppercase">
                                    <Star className="h-2 w-2 fill-current" /> Featured
                                </span>
                            )}
                            {!card.isActive && (
                                <span className="bg-slate-100 text-slate-500 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase">Hidden</span>
                            )}
                        </div>
                        <h4 className="font-bold text-slate-900 group-hover:text-[#1e3a8a] transition-colors">{card.title}</h4>
                    </div>
                    <div className="text-right">
                        {card.originalPrice && (
                            <p className="text-[10px] text-slate-400 line-through leading-none mb-0.5">{card.originalPrice}</p>
                        )}
                        <p className="font-bold text-[#1e3a8a]">{card.price}</p>
                        <p className="text-[10px] text-slate-400">{card.priceUnit}</p>
                    </div>
                </div>
                
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                    {card.duration && (
                        <span className="text-xs text-slate-500 flex items-center gap-1.5">
                            <ChevronRight className="h-3 w-3" /> {card.duration}
                        </span>
                    )}
                    {card.discountText && (
                        <span className="text-xs text-green-600 font-medium flex items-center gap-1.5">
                            <Tag className="h-3 w-3" /> {card.discountText}
                        </span>
                    )}
                </div>

                <div className="pt-2">
                    <p className="text-[10px] text-slate-400 mb-1 uppercase tracking-tight">Details:</p>
                    <div className="flex flex-wrap gap-1.5">
                        {card.features.slice(0, 3).map((f, i) => (
                            <span key={i} className="text-[10px] bg-slate-50 text-slate-600 px-2 py-0.5 rounded-full border border-slate-100">
                                {f}
                            </span>
                        ))}
                        {card.features.length > 3 && (
                            <span className="text-[10px] text-slate-400">+{card.features.length - 3} more</span>
                        )}
                    </div>
                </div>
            </div>

            <div className="flex sm:flex-col justify-end gap-2 shrink-0 border-t sm:border-t-0 sm:border-l border-slate-50 pt-3 sm:pt-0 sm:pl-4">
                <Button variant="ghost" size="sm" onClick={() => onEdit(card)} className="hover:bg-blue-50">
                    <Edit2 className="h-4 w-4 text-blue-600" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => onDelete(card._id)} className="hover:bg-red-50">
                    <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
            </div>
        </div>
    );
}

function PricingSkeleton() {
    return (
        <div className="space-y-6">
            <Skeleton className="h-24 w-full rounded-2xl" />
            <div className="flex justify-between items-center gap-4">
                <Skeleton className="h-10 w-48" />
                <Skeleton className="h-10 w-32" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-40 w-full rounded-xl" />)}
            </div>
        </div>
    );
}
