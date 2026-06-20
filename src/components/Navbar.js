'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const pathname = usePathname();

  const navItems = [
    { name: 'Dashboard', href: '/', icon: '📊' },
    { name: 'Transacciones', href: '/transacciones', icon: '💳' },
    { name: 'Control', href: '/presupuestos', icon: '📋' },
    { name: 'Recurrentes', href: '/recurrentes', icon: '🔄' },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <nav className="hidden md:flex flex-col w-[260px] bg-white border-r border-gray-200 h-screen sticky top-0 py-6 shrink-0">
        <div className="flex items-center gap-3 px-6 mb-8">
          <div className="bg-emerald-500 text-white w-8 h-8 rounded-md flex items-center justify-center text-lg">
            💰
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-gray-900 text-lg leading-none">Finanzas</span>
            <span className="text-[0.65rem] text-gray-400 mt-0.5">Gestión Interna</span>
          </div>
        </div>

        <div className="px-4">
          <div className="text-[0.65rem] font-bold text-gray-400 tracking-wider mb-3 pl-2">
            FINANZAS
          </div>
          <ul className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-[0.9rem] font-semibold transition-all ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <span className="text-lg">{item.icon}</span>
                    {item.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 pb-[env(safe-area-inset-bottom)]">
        <ul className="flex justify-around items-center px-2 py-1.5">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-all min-w-[60px] ${
                    isActive
                      ? 'text-emerald-600'
                      : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                  <span className="text-xl">{item.icon}</span>
                  <span className="text-[0.6rem] font-semibold leading-tight">{item.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
