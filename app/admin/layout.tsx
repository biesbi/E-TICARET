
'use client';

import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'react-hot-toast';
import {
    LayoutDashboard,
    ShoppingBag,
    Package,
    Settings,
    LogOut,
    Globe,
    Menu,
    X,
    Bell,
    Search,
    User,
    Users,
    Layout,
    Tag,
    Calculator,
    Sparkles
} from 'lucide-react';
import { useState, useEffect } from 'react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Login sayfasında layout kullanma
    if (pathname === '/admin') {
        return (
            <div className="bg-slate-50 min-h-screen">
                {children}
            </div>
        );
    }

    const menuItems = [
        { icon: <LayoutDashboard className="w-5 h-5" />, label: 'Gösterge Paneli', href: '/admin/dashboard' },
        { icon: <ShoppingBag className="w-5 h-5" />, label: 'Siparişler', href: '/admin/orders' },
        { icon: <Users className="w-5 h-5" />, label: 'Kullanıcılar', href: '/admin/users' },
        { icon: <Package className="w-5 h-5" />, label: 'Envanter & Üretim', href: '/admin/products' },
        { icon: <Sparkles className="w-5 h-5" />, label: 'AI Stüdyo', href: '/admin/ai-studio' },
        { icon: <Layout className="w-5 h-5" />, label: 'Vitrin Yönetimi', href: '/admin/banners' },
        { icon: <Tag className="w-5 h-5" />, label: 'Kupon Yönetimi', href: '/admin/coupons' },
        { icon: <Settings className="w-5 h-5" />, label: 'Ayarlar', href: '/admin/settings' },
    ];

    const handleLogout = () => {
        if (!confirm('Çıkış yapmak istediğinize emin misiniz?')) return;
        document.cookie = 'admin_token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
        localStorage.removeItem('admin_logged_in');
        localStorage.removeItem('user');
        toast.success('Başarıyla çıkış yapıldı');
        window.location.href = '/';
    };

    return (
        <div className="min-h-screen bg-slate-50/50 flex flex-col font-sans transition-all duration-500">

            {/* Main Wrapper */}
            <div className="flex flex-1">
                {/* Modern Sidebar */}
                <aside
                    className={`bg-slate-900 text-white flex flex-col fixed inset-y-0 z-50 transition-all duration-500 ease-in-out shadow-2xl ${isSidebarOpen ? 'w-72' : 'w-24'
                        }`}
                >
                    {/* Sidebar Header */}
                    <div className="h-20 flex items-center justify-between px-6 border-b border-slate-800/50">
                        {isSidebarOpen ? (
                            <Link href="/admin/dashboard" className="flex items-center gap-3 group">
                                <div className="w-10 h-10 bg-amber-500 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-500/20 group-hover:scale-110 transition-transform">
                                    <Globe className="w-6 h-6 text-slate-900" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="font-black text-lg tracking-tight leading-none">Hazel Admin</span>
                                    <span className="text-[10px] text-amber-500 font-bold uppercase tracking-widest mt-1">E-Commerce Pro</span>
                                </div>
                            </Link>
                        ) : (
                            <div className="mx-auto w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/20">
                                <Globe className="w-5 h-5 text-slate-900" />
                            </div>
                        )}
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 p-4 space-y-2 mt-6 overflow-y-auto custom-scrollbar">
                        {menuItems.map((item) => {
                            const isActive = pathname === item.href;
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`flex items-center gap-4 px-4 py-4 rounded-[1.25rem] transition-all duration-300 group relative ${isActive
                                        ? 'bg-amber-500 text-slate-900 font-black shadow-xl shadow-amber-500/20'
                                        : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
                                        }`}
                                    title={!isSidebarOpen ? item.label : ''}
                                >
                                    <div className={`${isActive ? 'scale-110' : 'group-hover:scale-110'} transition-transform duration-300`}>
                                        {item.icon}
                                    </div>
                                    {isSidebarOpen && <span className="text-[15px]">{item.label}</span>}
                                    {isActive && isSidebarOpen && (
                                        <div className="absolute right-4 w-1.5 h-1.5 bg-slate-900 rounded-full"></div>
                                    )}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Sidebar Footer */}
                    <div className="p-4 border-t border-slate-800/50 space-y-2">
                        <Link
                            href="/"
                            className={`flex items-center gap-4 w-full px-4 py-4 text-slate-400 hover:text-white hover:bg-slate-800/50 rounded-2xl transition-all ${!isSidebarOpen && 'justify-center font-bold'}`}
                        >
                            <Globe className="w-5 h-5" />
                            {isSidebarOpen && <span className="text-sm font-medium">Mağazayı Görüntüle</span>}
                        </Link>
                        <button
                            onClick={handleLogout}
                            className={`flex items-center gap-4 w-full px-4 py-4 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-2xl transition-all ${!isSidebarOpen && 'justify-center'}`}
                        >
                            <LogOut className="w-5 h-5" />
                            {isSidebarOpen && <span className="text-sm font-bold uppercase tracking-widest">Çıkış Yap</span>}
                        </button>
                    </div>
                </aside>

                {/* Content Area */}
                <main
                    className={`flex-1 flex flex-col transition-all duration-500 ease-in-out ${isSidebarOpen ? 'ml-72' : 'ml-24'
                        }`}
                >
                    {/* High-End Topbar */}
                    <header
                        className={`h-22 px-10 flex items-center justify-between sticky top-0 z-40 transition-all duration-300 ${scrolled
                            ? 'bg-white/80 backdrop-blur-xl border-b border-slate-100 shadow-sm py-4'
                            : 'bg-transparent py-8'
                            }`}
                    >
                        <div className="flex items-center gap-6">
                            <button
                                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                                className="p-3 bg-white border border-slate-200 rounded-2xl text-slate-600 hover:text-slate-900 hover:shadow-md transition-all active:scale-90"
                            >
                                {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                            </button>
                            <div className="hidden md:flex items-center gap-2 text-slate-400 font-bold text-xs uppercase tracking-widest">
                                <span>Panel</span>
                                <span>/</span>
                                <span className="text-slate-900">
                                    {menuItems.find(i => i.href === pathname)?.label || 'Genel'}
                                </span>
                            </div>
                        </div>

                        <div className="flex items-center gap-6">
                            {/* Mock Search */}
                            <div className="hidden lg:flex items-center bg-white border border-slate-200 rounded-2xl w-64 px-4 py-2 group focus-within:border-amber-500 transition-all">
                                <Search className="w-4 h-4 text-slate-400 group-focus-within:text-amber-500" />
                                <input type="text" placeholder="Hızlı ara..." className="bg-transparent border-none outline-none text-xs ml-2 font-medium w-full" />
                            </div>

                            <button className="relative p-3 bg-white border border-slate-200 rounded-2xl text-slate-400 hover:text-slate-900 transition-all hover:shadow-md">
                                <Bell className="w-5 h-5" />
                                <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-amber-500 rounded-full border-2 border-white"></span>
                            </button>

                            <div className="flex items-center gap-4 pl-6 border-l border-slate-200">
                                <div className="text-right hidden sm:block">
                                    <p className="text-sm font-black text-slate-900 tracking-tight leading-none">Yönetici</p>
                                    <p className="text-[10px] text-emerald-500 font-bold uppercase mt-1">Süper Admin</p>
                                </div>
                                <div className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center text-white shadow-xl shadow-slate-900/20 group cursor-pointer hover:scale-105 transition-transform">
                                    <User className="w-5 h-5 group-hover:animate-pulse" />
                                </div>
                            </div>
                        </div>
                    </header>

                    {/* Page Content Holder */}
                    <div className="px-10 pb-10">
                        {children}
                    </div>
                </main>
            </div>

            {/* Custom Styles for Scrollbar */}
            <style jsx global>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #334155;
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #475569;
                }
            `}</style>
        </div>
    );
}
