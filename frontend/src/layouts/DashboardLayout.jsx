import { useState } from 'react';
import { HiBars3 } from 'react-icons/hi2';
import Sidebar from './Sidebar';

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-dark-950">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar — mobile only */}
        <header className="lg:hidden flex items-center h-14 px-4 border-b border-dark-800 bg-dark-900/80 backdrop-blur-lg sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 -ml-2 rounded-lg text-dark-400 hover:text-dark-200 hover:bg-dark-800"
          >
            <HiBars3 className="w-5 h-5" />
          </button>
          <span className="ml-3 text-sm font-semibold gradient-text">TaskFlow</span>
        </header>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
