
'use client';

import { usePathname } from 'next/navigation';
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function LayoutGuard({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isAdminPath = pathname.startsWith('/admin') || pathname.startsWith('/api/admin');

    if (isAdminPath || pathname === '/') {
        return <>{children}</>;
    }

    return (
        <>
            <Header />
            <main className="min-h-screen">
                {children}
            </main>
            <Footer />
        </>
    );
}
