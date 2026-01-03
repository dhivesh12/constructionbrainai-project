export type Orientation = 'north' | 'south' | 'east' | 'west';
export type ConstructionType = 'RCC' | 'load_bearing';
export type MaterialGrade = 'basic' | 'standard' | 'premium';
export type InteriorStyle = 'modern' | 'classic' | 'industrial' | 'minimalist';
export type BuildingUsage = 'residential' | 'commercial_shopping' | 'commercial_business';

export interface PlotDetails {
    length_ft: number;
    width_ft: number;
    orientation: Orientation;
    location: string;
    coordinates?: {
        lat: number;
        lng: number;
    };
}

export interface BuildingSpecs {
    floors: number;
    construction_type: ConstructionType;
    budget_range_inr: number;
    usage_type: BuildingUsage;
    interior_style: InteriorStyle;
}

export interface RoomRequirements {
    bedrooms: number;
    bathrooms: number;
    kitchen: boolean;
    living_room: boolean;
    dining_room: boolean;
    staircase: boolean;
    parking: boolean;
    additional_rooms: string[];
}

export interface UserInput {
    plot: PlotDetails;
    building: BuildingSpecs;
    requirements: RoomRequirements;
    ai_custom_command?: string;
}

export interface Suggestion {
    id: string;
    type: 'cost_optimization' | 'layout_improvement' | 'constructability';
    title: string;
    description: string;
    impact: string;
}

export interface MaterialEstimate {
    cement_bags: number;
    steel_kg: number;
    bricks_count: number;
}

export interface CostEstimate {
    low: number;
    mid: number;
    high: number;
    materials: MaterialEstimate;
    per_room_breakdown: Record<string, number>;
}

export interface Zone {
    id: string;
    name: string;
    x: number;
    y: number;
    width: number;
    height: number;
    type: 'living' | 'bedroom' | 'kitchen' | 'bathroom' | 'circulation' | 'parking';
}

export interface AnalysisResult {
    valid: boolean;
    errors: string[];
    warnings: string[];
    blueprint: {
        zones: Zone[];
        total_area_sqft: number;
    };
    cost: CostEstimate;
    suggestions: Suggestion[];
}
