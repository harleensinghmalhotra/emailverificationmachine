import React from 'react';
import { Home, Search, Layers, Settings, Zap } from 'lucide-react';

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentPage, onNavigate }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'single', label: 'Single Verify', icon: Search },
    { id: 'bulk', label: 'Bulk Verify', icon: Layers },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col h-full hidden md:flex">
      <div className="p-6 border-b border-gray-100 flex items-center">
        <div className="bg-indigo-600 p-1.5 rounded-lg mr-3">
          <Zap className="text-white w-5 h-5" />
        </div>
        <div>
           <span className="block text-lg font-bold text-gray-900 leading-none">10xSpeed</span>
           <span className="text-xs text-gray-400 font-medium">Verifier</span>
        </div>
      </div>
      
      <nav className="flex-grow p-4 space-y-1">
        {navItems.map((item) => {
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center px-4 py-3 rounded-xl transition-colors font-medium ${
                isActive
                  ? 'bg-indigo-50 text-indigo-600'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <item.icon className={`w-5 h-5 mr-3 ${isActive ? 'text-indigo-600' : 'text-gray-400'}`} />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="p-6 border-t border-gray-100">
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl p-4 text-white">
          <p className="text-xs text-gray-400 mb-1">Status</p>
          <div className="flex items-center">
             <div className="w-2 h-2 rounded-full bg-green-400 mr-2 animate-pulse"></div>
             <span className="text-sm font-medium">System Online</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;