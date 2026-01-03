import { useState, useEffect } from 'react';
import { InputForm } from '../components/InputForm';
import { BlueprintCanvas } from '../components/BlueprintCanvas';
import { ConstructionAgent } from '../lib/agent/ConstructionAgent';
import { UserInput, AnalysisResult } from '../lib/types';
import { Save, FileText, Share2 } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const INITIAL_DATA: UserInput = {
    plot: {
        length_ft: 50,
        width_ft: 40,
        orientation: 'north',
        location: ''
    },
    building: {
        floors: 1,
        construction_type: 'RCC',
        budget_range_inr: 2500000,
        usage_type: 'residential',
        interior_style: 'modern'
    },
    requirements: {
        bedrooms: 2,
        bathrooms: 2,
        kitchen: true,
        living_room: true,
        dining_room: true,
        staircase: true,
        parking: true,
        additional_rooms: []
    }
};

export function Dashboard() {
    const [inputData, setInputData] = useState<UserInput>(INITIAL_DATA);
    const [result, setResult] = useState<AnalysisResult | null>(null);

    // Auto-analyze whenever inputs change
    useEffect(() => {
        const analysis = ConstructionAgent.analyze(inputData);
        setResult(analysis);
    }, [inputData]);

    const handleExportPDF = async () => {
        const dashboardElement = document.getElementById('dashboard-content');
        if (!dashboardElement) return;

        const btn = document.getElementById('export-btn');
        if (btn) btn.innerText = 'Generating...';

        try {
            const canvas = await html2canvas(dashboardElement, {
                scale: 2, // Better quality
                useCORS: true,
                backgroundColor: '#ffffff',
                onclone: (clonedDoc) => {
                    // You can manipulate the cloned document here before screenshot
                    const content = clonedDoc.getElementById('dashboard-content');
                    if (content) {
                        content.style.height = 'auto'; // Expand height
                        content.style.overflow = 'visible';
                    }
                }
            });

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'landscape',
                unit: 'mm',
                format: 'a4'
            });

            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const imgHeight = (canvas.height * pdfWidth) / canvas.width;

            pdf.setFontSize(22);
            pdf.setTextColor(40, 40, 40);
            pdf.text('Construction AI - Project Report', 10, 15);

            pdf.setFontSize(10);
            pdf.setTextColor(100, 100, 100);
            pdf.text(`Generated on ${new Date().toLocaleDateString()}`, 10, 22);

            // Add Project Details Summary Text
            pdf.setFontSize(11);
            pdf.setTextColor(0, 0, 0);
            const leftColX = 10;
            const rightColX = 100;
            let currentY = 35;

            pdf.text(`Location: ${inputData.plot.location || 'N/A'}`, leftColX, currentY);
            if (inputData.plot.coordinates) {
                pdf.text(`Coords: ${inputData.plot.coordinates.lat.toFixed(4)}, ${inputData.plot.coordinates.lng.toFixed(4)}`, rightColX, currentY);
            }
            currentY += 6;
            pdf.text(`Plot Size: ${inputData.plot.width_ft}' x ${inputData.plot.length_ft}' (${inputData.plot.width_ft * inputData.plot.length_ft} sqft)`, leftColX, currentY);
            pdf.text(`Usage: ${inputData.building.usage_type}`, rightColX, currentY);

            currentY += 10;

            // Image
            const imgY = currentY;
            // If image is too tall, scale it down
            const maxImgHeight = pdfHeight - imgY - 10;
            let printH = imgHeight;
            let printW = pdfWidth - 20;

            if (printH > maxImgHeight) {
                const ratio = maxImgHeight / printH;
                printH = maxImgHeight;
                printW = printW * ratio;
            }

            pdf.addImage(imgData, 'PNG', 10, imgY, printW, printH);
            pdf.save(`ConstructionAI_Report_${new Date().getTime()}.pdf`);
        } catch (error) {
            console.error('PDF Export failed', error);
            alert('Failed to generate PDF. Please try again.');
        } finally {
            if (btn) btn.innerText = 'Export PDF';
        }
    };

    return (
        <div className="h-[calc(100vh-4rem)] flex flex-col">
            {/* Header Actions */}
            <header className="px-6 py-4 bg-white border-b flex justify-between items-center">
                <div>
                    <h1 className="text-xl font-bold text-gray-900">Project Workspace</h1>
                    <p className="text-sm text-gray-500">Design your dream space</p>
                </div>
                <div className="flex gap-3">
                    <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border rounded-lg hover:bg-gray-50">
                        <Share2 className="w-4 h-4" /> Share
                    </button>
                    <button
                        id="export-btn"
                        onClick={handleExportPDF}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border rounded-lg hover:bg-gray-50"
                    >
                        <FileText className="w-4 h-4" /> Export PDF
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700">
                        <Save className="w-4 h-4" /> Save Project
                    </button>
                </div>
            </header>

            {/* Main Split View */}
            <div className="flex-1 overflow-hidden flex">
                {/* Left Panel: Inputs */}
                <div className="w-1/3 min-w-[400px] border-r border-gray-200 bg-gray-50 overflow-y-auto">
                    <InputForm data={inputData} onChange={setInputData} />
                </div>

                {/* Right Panel: Canvas & Results */}
                <div id="dashboard-content" className="flex-1 flex flex-col bg-slate-100 p-0 overflow-hidden relative">
                    {/* Canvas Area - Full Height */}
                    <div className="absolute inset-0 bg-white">
                        <BlueprintCanvas plot={inputData.plot} analysis={result} />
                    </div>

                    {/* Floating Overlay for Stats */}
                    <div className="absolute top-4 right-4 z-10 w-72 pointer-events-none">
                        {/* Stats Card */}
                        {result && (
                            <div className="bg-white/95 backdrop-blur-sm border border-slate-200 p-4 rounded-xl shadow-lg pointer-events-auto">
                                <div className="flex justify-between items-center mb-3">
                                    <h3 className="text-sm font-semibold text-gray-900">Project Estimates</h3>
                                    <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wide">Live</span>
                                </div>

                                <div className="space-y-3">
                                    <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                                        <span className="text-xs text-gray-500 uppercase font-medium">Est. Cost</span>
                                        <span className="text-lg font-bold text-gray-900">₹ {(result.cost.mid / 100000).toFixed(2)} L</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs text-gray-500 uppercase font-medium">Area</span>
                                        <span className="text-sm font-medium text-gray-900">{result.blueprint.total_area_sqft} sq.ft</span>
                                    </div>

                                    {/* Suggestions Collapsed/Minimal */}
                                    {result.suggestions.length > 0 && (
                                        <div className="pt-2 border-t border-gray-100 mt-2">
                                            <div className="text-xs text-indigo-600 font-medium mb-1">AI Suggestion:</div>
                                            <p className="text-xs text-gray-600 leading-relaxed">
                                                {result.suggestions[0].description}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Error Alert */}
                        {result?.valid === false && (
                            <div className="mt-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg shadow-sm pointer-events-auto">
                                <span className="text-sm font-medium">{result.errors[0]}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
