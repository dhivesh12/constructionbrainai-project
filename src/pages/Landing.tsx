import { Bot, Zap, Shield, ArrowRight } from 'lucide-react';

interface LandingProps {
    onGetStarted: () => void;
}

export function Landing({ onGetStarted }: LandingProps) {
    return (
        <div className="flex flex-col min-h-full">
            {/* Hero Section */}
            <section className="relative px-6 py-24 md:py-32 bg-white overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-indigo-50 -z-10" />
                <div className="max-w-6xl mx-auto text-center">
                    <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-gray-900 mb-8">
                        Construction<span className="text-indigo-600">BrainAI</span>
                    </h1>
                    <p className="text-xl md:text-2xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed">
                        Revolutionizing construction management with advanced artificial intelligence.
                        Optimize workflows, predict risks, and automate reporting in real-time.
                    </p>
                    <button
                        onClick={onGetStarted}
                        className="inline-flex items-center gap-2 px-8 py-4 text-lg font-semibold text-white bg-indigo-600 rounded-full hover:bg-indigo-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1"
                    >
                        Start Analyzing <ArrowRight className="w-5 h-5" />
                    </button>
                </div>
            </section>

            {/* Features Grid */}
            <section className="px-6 py-20 bg-gray-50">
                <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-12">
                    <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                        <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-6">
                            <Bot className="w-6 h-6 text-blue-600" />
                        </div>
                        <h3 className="text-xl font-bold mb-4">AI Analysis</h3>
                        <p className="text-gray-600">Deep learning algorithms analyze site data to provide actionable insights.</p>
                    </div>
                    <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                        <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center mb-6">
                            <Zap className="w-6 h-6 text-amber-600" />
                        </div>
                        <h3 className="text-xl font-bold mb-4">Real-time Updates</h3>
                        <p className="text-gray-600">Instant synchronization across all your devices and team members.</p>
                    </div>
                    <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                        <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mb-6">
                            <Shield className="w-6 h-6 text-emerald-600" />
                        </div>
                        <h3 className="text-xl font-bold mb-4">Safety First</h3>
                        <p className="text-gray-600">Predictive safety monitoring to prevent accidents before they happen.</p>
                    </div>
                </div>
            </section>
        </div>
    );
}
