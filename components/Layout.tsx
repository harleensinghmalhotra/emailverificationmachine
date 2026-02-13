import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import { Menu } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  currentPage: string;
  onNavigate: (page: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, currentPage, onNavigate }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Sidebar currentPage={currentPage} onNavigate={onNavigate} />

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 w-full bg-white border-b border-gray-200 z-50 flex items-center justify-between p-4">
        <span className="font-bold text-gray-900">10xSpeed Verifier</span>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          <Menu className="text-gray-600" />
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-gray-800 bg-opacity-75" onClick={() => setMobileMenuOpen(false)}>
          <div className="bg-white w-64 h-full p-4" onClick={(e) => e.stopPropagation()}>
             <nav className="space-y-2 mt-12">
                {['dashboard', 'single', 'bulk', 'settings'].map(page => (
                    <button 
                        key={page}
                        onClick={() => { onNavigate(page); setMobileMenuOpen(false); }}
                        className={`block w-full text-left px-4 py-3 rounded-lg capitalize ${currentPage === page ? 'bg-indigo-50 text-indigo-600' : 'text-gray-600'}`}
                    >
                        {page}
                    </button>
                ))}
             </nav>
          </div>
        </div>
      )}

      <main className="flex-1 overflow-auto w-full pt-16 md:pt-0">
        <div className="max-w-7xl mx-auto p-4 md:p-8 h-full">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;