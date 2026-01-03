import { ReactNode } from 'react';
import { HardHat } from 'lucide-react';

interface LayoutProps {
    children: ReactNode;
    currentPage: 'landing' | 'dashboard';
    onNavigate: (page: 'landing' | 'dashboard') => void;
}

export function Layout({ children, currentPage, onNavigate }: LayoutProps) {
    return (
        <div className="min-h-screen bg-white flex flex-col">
            <nav className="border-b border-gray-100 bg-white sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <div
                            className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
                            onClick={() => onNavigate('landing')}
                        >
                            <div className="bg-indigo-600 p-2 rounded-lg">
                                <HardHat className="w-6 h-6 text-white" />
                            </div>
                            <span className="text-xl font-bold text-gray-900">ConstructionBrainAI</span>
                        </div>

                        <div className="flex gap-4">
                            <button
                                onClick={() => onNavigate('dashboard')}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${currentPage === 'dashboard'
                                    ? 'bg-indigo-50 text-indigo-700'
                                    : 'text-gray-600 hover:text-gray-900'
                                    }`}
                            >
                                Dashboard
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="flex-grow">
                {children}
            </main>


        </div>
    );
}
