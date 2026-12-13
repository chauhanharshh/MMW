import { useEffect, useState } from 'react';
import { Shield, LogOut, Home, ChevronDown } from 'lucide-react';
import { Button } from '../../ui/button';
import { useAuth } from '../../../../contexts/AuthContext';

interface AdminHeaderProps {
    title?: string;
    subtitle?: string;
}

export function AdminHeader({
    title = 'Admin Dashboard',
    subtitle = 'MapsMyWay Control Center',
}: AdminHeaderProps) {
    const { logout, profile } = useAuth();
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 4);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const handleLogout = async () => {
        try {
            await logout();
            window.location.href = '/';
        } catch {
            console.error('Logout failed');
        }
    };

    const handleHome = () => {
        window.location.href = '/';
    };

    const adminName = profile?.name || profile?.email?.split('@')[0] || 'Admin';

    return (
        <header
            role="banner"
            className={`sticky top-0 z-40 transition-all duration-200 ${scrolled
                    ? 'bg-white/95 backdrop-blur-sm shadow-sm border-b border-slate-200'
                    : 'bg-white border-b border-slate-200'
                }`}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="flex items-center justify-between h-14 gap-4">

                    {/* Left: Brand */}
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="flex items-center justify-center w-8 h-8 bg-[#1e3a8a] rounded-lg shrink-0">
                            <Shield className="h-4 w-4 text-white" />
                        </div>
                        <div className="min-w-0 hidden sm:block">
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-semibold text-slate-900 truncate">{title}</span>
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold tracking-wide bg-[#1e3a8a] text-white uppercase shrink-0">
                                    Super Admin
                                </span>
                            </div>
                            <p className="text-xs text-slate-500 leading-none mt-0.5">{subtitle}</p>
                        </div>
                        {/* Mobile: compact brand */}
                        <div className="sm:hidden">
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold tracking-wide bg-[#1e3a8a] text-white uppercase">
                                Super Admin
                            </span>
                        </div>
                    </div>

                    {/* Right: Desktop controls */}
                    <div className="hidden sm:flex items-center gap-1 shrink-0">
                        {/* Admin identity */}
                        <button
                            type="button"
                            onClick={() => setMenuOpen((o) => !o)}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                            aria-expanded={menuOpen}
                            aria-haspopup="menu"
                        >
                            <span className="w-6 h-6 rounded-full bg-[#1e3a8a]/10 text-[#1e3a8a] flex items-center justify-center text-xs font-semibold shrink-0">
                                {adminName[0].toUpperCase()}
                            </span>
                            <span className="font-medium max-w-[120px] truncate">{adminName}</span>
                            <ChevronDown className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        </button>

                        <div className="w-px h-5 bg-slate-200 mx-1" />

                        <Button
                            variant="ghost"
                            size="sm"
                            aria-label="Back to home"
                            onClick={handleHome}
                            className="text-slate-600 hover:text-slate-900 h-8 px-3"
                        >
                            <Home className="h-4 w-4 mr-1.5" />
                            Home
                        </Button>

                        <Button
                            variant="ghost"
                            size="sm"
                            aria-label="Log out"
                            onClick={handleLogout}
                            className="text-slate-600 hover:text-red-600 hover:bg-red-50 h-8 px-3"
                        >
                            <LogOut className="h-4 w-4 mr-1.5" />
                            Logout
                        </Button>
                    </div>

                    {/* Mobile: icon-only buttons */}
                    <div className="flex sm:hidden items-center gap-1 shrink-0">
                        <Button
                            variant="ghost"
                            size="sm"
                            aria-label="Back to home"
                            onClick={handleHome}
                            className="h-8 w-8 p-0 text-slate-600"
                        >
                            <Home className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            aria-label="Log out"
                            onClick={handleLogout}
                            className="h-8 w-8 p-0 text-slate-600 hover:text-red-600 hover:bg-red-50"
                        >
                            <LogOut className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </div>
        </header>
    );
}
