import { UserInput, BuildingUsage, InteriorStyle, Orientation } from '../lib/types';
import { Building2, Ruler, MapPin, Palette, Home, Search } from 'lucide-react';
import { LocationMap } from './LocationMap';

interface InputFormProps {
    data: UserInput;
    onChange: (data: UserInput) => void;
}

export function InputForm({ data, onChange }: InputFormProps) {
    const updatePlot = (key: string, value: string | number | boolean | object) => {
        onChange({ ...data, plot: { ...data.plot, [key]: value } });
    };

    const updateBuilding = (key: string, value: string | number | boolean | object) => {
        onChange({ ...data, building: { ...data.building, [key]: value } });
    };

    const updateReqs = (key: string, value: string | number | boolean | object) => {
        onChange({ ...data, requirements: { ...data.requirements, [key]: value } });
    };

    const totalArea = data.plot.length_ft * data.plot.width_ft;

    return (
        <div className="space-y-8 bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-full overflow-y-auto">
            <div>
                <h3 className="text-lg font-semibold flex items-center gap-2 mb-4 text-gray-800">
                    <Ruler className="w-5 h-5 text-blue-600" />
                    Plot Dimensions & Location
                </h3>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Length (ft)</label>
                        <input
                            type="number"
                            value={data.plot.length_ft}
                            onChange={(e) => updatePlot('length_ft', Number(e.target.value))}
                            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-gray-50"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Width (ft)</label>
                        <input
                            type="number"
                            value={data.plot.width_ft}
                            onChange={(e) => updatePlot('width_ft', Number(e.target.value))}
                            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-gray-50"
                        />
                    </div>
                </div>
                <div className="mt-2 text-sm text-gray-500">
                    Total Plot Area: <span className="font-semibold text-gray-900">{totalArea} sq.ft</span>
                </div>

                <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> Location & Coordinates
                    </label>
                    <div className="space-y-2">
                        <div className="flex gap-2">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search location..."
                                    value={data.plot.location || ''}
                                    onChange={(e) => updatePlot('location', e.target.value)}
                                    className="w-full pl-9 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-gray-50 text-sm"
                                />
                            </div>
                        </div>
                        <LocationMap
                            lat={data.plot.coordinates?.lat || 0}
                            lng={data.plot.coordinates?.lng || 0}
                            onLocationSelect={(lat, lng) => updatePlot('coordinates', { lat, lng })}
                        />
                        <div className="text-xs text-gray-500 text-right">
                            {data.plot.coordinates ?
                                `${data.plot.coordinates.lat.toFixed(4)}, ${data.plot.coordinates.lng.toFixed(4)}` :
                                'Drag marker to set exact location'
                            }
                        </div>
                    </div>
                </div>

                <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Orientation</label>
                    <select
                        value={data.plot.orientation}
                        onChange={(e) => updatePlot('orientation', e.target.value as Orientation)}
                        className="w-full px-3 py-2 border rounded-lg bg-gray-50"
                    >
                        <option value="north">North Facing</option>
                        <option value="south">South Facing</option>
                        <option value="east">East Facing</option>
                        <option value="west">West Facing</option>
                    </select>
                </div>
            </div>

            <div className="border-t pt-6">
                <h3 className="text-lg font-semibold flex items-center gap-2 mb-4 text-gray-800">
                    <Building2 className="w-5 h-5 text-indigo-600" />
                    Building Type & Usage
                </h3>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Usage Type</label>
                        <select
                            value={data.building.usage_type}
                            onChange={(e) => updateBuilding('usage_type', e.target.value as BuildingUsage)}
                            className="w-full px-3 py-2 border rounded-lg bg-gray-50"
                        >
                            <option value="residential">Residential (Individual House)</option>
                            <option value="commercial_shopping">Shopping Complex</option>
                            <option value="commercial_business">Business / Office</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Floors</label>
                        <input
                            type="range"
                            min="1"
                            max="5"
                            value={data.building.floors}
                            onChange={(e) => updateBuilding('floors', Number(e.target.value))}
                            className="w-full accent-indigo-600"
                        />
                        <div className="text-right text-sm text-gray-600">{data.building.floors} Floors</div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Budget (INR)</label>
                        <input
                            type="number"
                            value={data.building.budget_range_inr}
                            onChange={(e) => updateBuilding('budget_range_inr', Number(e.target.value))}
                            className="w-full px-3 py-2 border rounded-lg bg-gray-50"
                        />
                    </div>
                </div>
            </div>

            <div className="border-t pt-6">
                <h3 className="text-lg font-semibold flex items-center gap-2 mb-4 text-gray-800">
                    <span className="text-purple-600">✨</span> AI Command
                </h3>
                <textarea
                    placeholder="e.g., 'Add 6 small shops and a 10ft wide corridor' or 'Large conference room with 4 cabins'"
                    value={data.ai_custom_command || ''}
                    onChange={(e) => onChange({ ...data, ai_custom_command: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 bg-purple-50 h-24 text-sm"
                />
            </div>

            <div className="border-t pt-6">
                <h3 className="text-lg font-semibold flex items-center gap-2 mb-4 text-gray-800">
                    <Palette className="w-5 h-5 text-pink-600" />
                    Style & Interior
                </h3>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Interior Style</label>
                    <select
                        value={data.building.interior_style}
                        onChange={(e) => updateBuilding('interior_style', e.target.value as InteriorStyle)}
                        className="w-full px-3 py-2 border rounded-lg bg-gray-50"
                    >
                        <option value="modern">Modern</option>
                        <option value="classic">Classic</option>
                        <option value="industrial">Industrial</option>
                        <option value="minimalist">Minimalist</option>
                    </select>
                </div>
            </div>

            <div className="border-t pt-6">
                <h3 className="text-lg font-semibold flex items-center gap-2 mb-4 text-gray-800">
                    <Home className="w-5 h-5 text-emerald-600" />
                    Requirements
                </h3>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Bedrooms</label>
                        <div className="flex items-center gap-3 mt-1">
                            <button
                                onClick={() => updateReqs('bedrooms', Math.max(0, data.requirements.bedrooms - 1))}
                                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center"
                            >-</button>
                            <span>{data.requirements.bedrooms}</span>
                            <button
                                onClick={() => updateReqs('bedrooms', data.requirements.bedrooms + 1)}
                                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center"
                            >+</button>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Bathrooms</label>
                        <div className="flex items-center gap-3 mt-1">
                            <button
                                onClick={() => updateReqs('bathrooms', Math.max(0, data.requirements.bathrooms - 1))}
                                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center"
                            >-</button>
                            <span>{data.requirements.bathrooms}</span>
                            <button
                                onClick={() => updateReqs('bathrooms', data.requirements.bathrooms + 1)}
                                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center"
                            >+</button>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-4">
                    {['living_room', 'kitchen', 'dining_room', 'staircase', 'parking'].map((k) => (
                        <label key={k} className="flex items-center gap-2 text-sm text-gray-700 capitalize cursor-pointer">
                            <input
                                type="checkbox"
                                checked={data.requirements[k as keyof typeof data.requirements] as boolean}
                                onChange={(e) => updateReqs(k, e.target.checked)}
                                className="rounded text-emerald-600 focus:ring-emerald-500"
                            />
                            {k.replace('_', ' ')}
                        </label>
                    ))}
                </div>
            </div>
        </div>
    );
}
