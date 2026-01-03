import { useEffect, useRef, useState, useCallback } from 'react';
import { AnalysisResult, PlotDetails } from '../lib/types';

interface BlueprintCanvasProps {
    plot: PlotDetails;
    analysis: AnalysisResult | null;
}

const getZoneColor = (type: string) => {
    switch (type) {
        case 'living': return '#e0f2fe'; // Sky blue
        case 'bedroom': return '#fce7f3'; // Pinkish
        case 'kitchen': return '#dcfce7'; // Greenish
        case 'bathroom': return '#f3f4f6'; // Gray
        case 'parking': return '#f1f5f9'; // Slate
        case 'circulation': return '#ffffff'; // White
        default: return '#ffffff';
    }
};

const drawGrid = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    const step = 20;
    ctx.beginPath();
    for (let x = 0; x < w; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
    }
    for (let y = 0; y < h; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
    }
    ctx.stroke();
};

export function BlueprintCanvas({ plot, analysis }: BlueprintCanvasProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // State to force re-render on resize
    const [, setDimensions] = useState({ width: 0, height: 0 });

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const resizeObserver = new ResizeObserver((entries) => {
            for (const entry of entries) {
                setDimensions({
                    width: entry.contentRect.width,
                    height: entry.contentRect.height
                });
            }
        });

        resizeObserver.observe(container);
        return () => resizeObserver.disconnect();
    }, []);

    const draw = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number) => {
        ctx.clearRect(0, 0, width, height);

        // Background - Professional Blue or clean White
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);

        // Grid (Subtle)
        drawGrid(ctx, width, height);

        // Calculate Scale Factor (Auto Fit with Padding)
        const padding = 40;
        const availWidth = width - (padding * 2);
        const availHeight = height - (padding * 2);

        const imgRatio = availWidth / availHeight;
        const plotRatio = plot.width_ft / plot.length_ft;

        let scale;
        if (plotRatio > imgRatio) {
            scale = availWidth / plot.width_ft;
        } else {
            scale = availHeight / plot.length_ft;
        }

        // Center
        const plotPixelWidth = plot.width_ft * scale;
        const plotPixelHeight = plot.length_ft * scale;
        const startX = (width - plotPixelWidth) / 2;
        const startY = (height - plotPixelHeight) / 2;

        // --- DRAWING LOGIC --- //

        // 1. Plot Boundary
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3;
        ctx.strokeRect(startX, startY, plotPixelWidth, plotPixelHeight);

        // 2. Zones (Fill)
        if (analysis && analysis.blueprint) {
            analysis.blueprint.zones.forEach(zone => {
                const zx = startX + (zone.x * scale);
                const zy = startY + (zone.y * scale);
                const zw = zone.width * scale;
                const zh = zone.height * scale;

                // Subtle Fill
                ctx.fillStyle = getZoneColor(zone.type);
                ctx.fillRect(zx, zy, zw, zh);

                // Room Name
                if (zw > 30 && zh > 30) {
                    ctx.fillStyle = '#111827';
                    ctx.font = `600 ${Math.max(10, scale * 0.4)}px Inter, sans-serif`;
                    ctx.textAlign = 'center';
                    ctx.fillText(zone.name, zx + zw / 2, zy + zh / 2);

                    // Dimensions
                    ctx.font = `400 ${Math.max(8, scale * 0.3)}px Inter, sans-serif`;
                    ctx.fillStyle = '#4b5563';
                    const dimText = `${Math.round(zone.width)}' x ${Math.round(zone.height)}'`;
                    ctx.fillText(dimText, zx + zw / 2, zy + zh / 2 + (scale * 0.5));
                }
            });

            // 3. Walls (Double Lines for "CAD" look)
            // We draw walls around every zone. Overlapping walls merge visually.
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 2;

            analysis.blueprint.zones.forEach(zone => {
                const zx = startX + (zone.x * scale);
                const zy = startY + (zone.y * scale);
                const zw = zone.width * scale;
                const zh = zone.height * scale;
                ctx.strokeRect(zx, zy, zw, zh);
            });

            // 4. Doors (Heuristic)
            // Draw a door/opening on the "inner" most edge or towards circulation
            analysis.blueprint.zones.forEach(zone => {
                if (zone.type === 'parking') return; // Open

                const zx = startX + (zone.x * scale);
                const zy = startY + (zone.y * scale);
                const zw = zone.width * scale;
                const zh = zone.height * scale;

                // Simple schematic door: White break in the line
                const doorSize = 3 * scale; // 3ft door

                // Heuristic: Place door roughly centered on the side closest to center of house? 
                // Or just random for visual 'feel' if not fully graph-connected.
                // Let's place it on the 'bottom' edge for top rooms, 'top' edge for bottom rooms relative to center.

                ctx.fillStyle = '#ffffff'; // Erase wall for door
                ctx.strokeStyle = '#000000';

                // Example: Door always on bottom right corner for now (simplistic)
                if (zw > doorSize) {
                    ctx.fillRect(zx + zw - doorSize - 2, zy + zh - 1, doorSize, 4);

                    // Draw Arc
                    ctx.beginPath();
                    ctx.arc(zx + zw - doorSize - 2, zy + zh, doorSize, 1.5 * Math.PI, 0);
                    ctx.stroke();
                }
            });
        }
    }, [plot, analysis]);

    useEffect(() => {
        const canvas = canvasRef.current;
        const container = containerRef.current;
        if (!canvas || !container) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Match canvas physical size to display size for sharpness
        const dpr = window.devicePixelRatio || 1;
        const rect = container.getBoundingClientRect();

        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;

        ctx.scale(dpr, dpr);
        // Set CSS size strictly
        canvas.style.width = `${rect.width}px`;
        canvas.style.height = `${rect.height}px`;

        draw(ctx, rect.width, rect.height);

    }, [plot, analysis, setDimensions, draw]); // Dependent on dimensions state

    return (
        <div ref={containerRef} className="w-full h-full bg-slate-50 relative overflow-hidden">
            <canvas ref={canvasRef} className="block w-full h-full" />
            {!analysis && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="text-center p-6 bg-white/80 backdrop-blur rounded-xl shadow-sm border border-slate-200">
                        <p className="text-slate-400 font-medium">Ready to design</p>
                        <p className="text-xs text-slate-300 mt-1">Enter details to generate blueprint</p>
                    </div>
                </div>
            )}
        </div>
    );
}
