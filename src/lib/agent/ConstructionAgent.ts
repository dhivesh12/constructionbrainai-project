import { UserInput, AnalysisResult, Zone, Suggestion, CostEstimate, RoomRequirements } from '../types';

export class ConstructionAgent {


    private static readonly COST_RATES = {
        RCC: { basic: 1600, standard: 2000, premium: 2500 },
        load_bearing: { basic: 1200, standard: 1500, premium: 1800 }
    };

    static analyze(input: UserInput): AnalysisResult {
        // 0. AI Command Interpretation (Simple NLP)
        if (input.ai_custom_command) {
            this.parseAICommand(input.ai_custom_command, input.requirements);
        }

        const errors: string[] = [];
        const warnings: string[] = [];

        // 1. Validation
        const builtUpArea = this.calculateTargetBuiltUpArea(input);

        // 2. Blueprint Generation (Factory Pattern)
        let layout: Zone[] = [];
        if (input.building.usage_type === 'commercial_shopping') {
            layout = this.generateShoppingComplexLayout(input);
        } else if (input.building.usage_type === 'commercial_business') {
            layout = this.generateBusinessLayout(input);
        } else {
            layout = this.generateResidentialLayout(input);
        }

        // 3. Cost Estimation
        const cost = this.estimateCost(input, builtUpArea);

        // 4. Boundary Validation & Global validation
        const { width_ft, length_ft } = input.plot;
        let maxLayoutX = 0;
        let maxLayoutY = 0;

        layout.forEach(z => {
            maxLayoutX = Math.max(maxLayoutX, z.x + z.width);
            maxLayoutY = Math.max(maxLayoutY, z.y + z.height);
        });

        if (maxLayoutX > width_ft || maxLayoutY > length_ft) {
            errors.push(`Layout exceeds plot limits! Required: ${Math.ceil(maxLayoutX)}'x${Math.ceil(maxLayoutY)}', Available: ${width_ft}'x${length_ft}'`);
        }

        return {
            valid: errors.length === 0,
            errors,
            warnings,
            blueprint: {
                zones: layout,
                total_area_sqft: builtUpArea
            },
            cost,
            suggestions: this.generateSuggestions(input, cost)
        };
    }

    private static parseAICommand(command: string, reqs: RoomRequirements) {
        const lower = command.toLowerCase();

        // Parse "Shops" (e.g., "5 shops", "add 10 shops")
        const shopMatch = lower.match(/(\d+)\s+shops?/);
        if (shopMatch) {
            reqs.additional_rooms.push(`Shop x${shopMatch[1]}`);
        }

        // Parse "Cabins"
        const cabinMatch = lower.match(/(\d+)\s+cabins?/);
        if (cabinMatch) {
            reqs.additional_rooms.push(`Cabin x${cabinMatch[1]}`);
        }

        // Parse "Conference Room"
        if (lower.includes('conference')) {
            reqs.additional_rooms.push('Conference Room');
        }

        // Parse Bedrooms/Bathrooms override
        const bedMatch = lower.match(/(\d+)\s+bedrooms?/);
        if (bedMatch) reqs.bedrooms = parseInt(bedMatch[1]);

        // GENERIC ROOM PARSING (Gym, Library, Theater, Store, Pooja, etc.)
        // Matches "add a gym", "with a library", "includes home theater"
        const keywords = ['gym', 'library', 'theater', 'study', 'pooja', 'store', 'office', 'servant'];
        keywords.forEach(keyword => {
            if (lower.includes(keyword)) {
                // Capitalize
                const cap = keyword.charAt(0).toUpperCase() + keyword.slice(1);
                // Check if not already added to avoid duplicates if user types "gym and gym"
                if (!reqs.additional_rooms.some(r => r.toLowerCase().includes(keyword))) {
                    reqs.additional_rooms.push(cap);
                }
            }
        });
    }

    private static generateShoppingComplexLayout(input: UserInput): Zone[] {
        const zones: Zone[] = [];
        const { width_ft, length_ft } = input.plot;

        // Central Corridor Logic
        const shopDepth = 12;
        const shopWidth = 10;

        // Two rows of shops with a corridor in between (if width allows)
        // Or one row if narrow.

        const isWide = width_ft > 25;

        if (isWide) {
            // Corridor in middle
            const midX = width_ft / 2;
            zones.push({ id: 'corridor', name: 'Main Walkway', type: 'circulation', x: midX - 4, y: 5, width: 8, height: length_ft - 10 });

            // Left Shops
            let y = 5;
            let count = 1;
            while (y + shopDepth < length_ft - 5) {
                zones.push({ id: `shop_l_${count}`, name: `Shop ${count}`, type: 'living', x: midX - 4 - shopWidth, y: y, width: shopWidth, height: shopDepth });
                count++;

                // Right Shops
                zones.push({ id: `shop_r_${count}`, name: `Shop ${count}`, type: 'living', x: midX + 4, y: y, width: shopWidth, height: shopDepth });
                count++;

                y += shopDepth + 0.5; // Wall
            }
        } else {
            // Single row
            let y = 5;
            let count = 1;
            while (y + shopDepth < length_ft - 5) {
                zones.push({ id: `shop_${count}`, name: `Shop ${count}`, type: 'living', x: 5, y: y, width: width_ft - 10, height: shopDepth });
                y += shopDepth + 1;
                count++;
            }
        }

        return zones;
    }

    private static generateBusinessLayout(input: UserInput): Zone[] {
        const zones: Zone[] = [];
        let currentY = 5;
        const usefulWidth = input.plot.width_ft - 6;

        // 1. Reception / Lobby
        zones.push({ id: 'lobby', name: 'Reception & Lobby', type: 'circulation', x: 3, y: currentY, width: usefulWidth, height: 10 });
        currentY += 12;

        // 2. Conference Room (if requested or default)
        const hasConf = input.requirements.additional_rooms.some(r => r.includes('Conference'));
        if (hasConf || input.plot.width_ft > 30) {
            zones.push({ id: 'conf', name: 'Conference Room', type: 'living', x: 3, y: currentY, width: 14, height: 16 });

            // Add Cabins next to it
            const remainingW = usefulWidth - 16;
            if (remainingW > 8) {
                zones.push({ id: 'cabin_1', name: 'MD Cabin', type: 'bedroom', x: 19, y: currentY, width: remainingW, height: 16 });
            }
            currentY += 18;
        }

        // 3. Workstations (Open Plan)
        const remainingH = input.plot.length_ft - currentY - 5;
        if (remainingH > 10) {
            zones.push({ id: 'work_area', name: 'Open Workstations', type: 'living', x: 3, y: currentY, width: usefulWidth, height: remainingH });
        }

        return zones;
    }

    private static generateResidentialLayout(input: UserInput): Zone[] {
        const zones: Zone[] = [];
        const { width_ft, length_ft } = input.plot;

        // Settings
        const wallThickness = 0.5;
        const setback = 3;
        const buildableWidth = width_ft - (setback * 2);


        // Helper to check collision
        const checkCollision = (x: number, y: number, w: number, h: number): boolean => {
            // Check plot bounds (respecting setbacks)
            if (x < setback || x + w > width_ft - setback) return true;
            if (y < setback || y + h > length_ft - setback) return true;

            // Check against existing zones
            for (const z of zones) {
                // simple AABB collision
                if (x < z.x + z.width && x + w > z.x &&
                    y < z.y + z.height && y + h > z.y) {
                    return true;
                }
            }
            return false;
        };

        // Helper to find a spot near a target zone
        const placeZone = (name: string, type: 'living' | 'bedroom' | 'kitchen' | 'bathroom' | 'circulation' | 'parking', w: number, h: number, target: Zone | null, preferredSide: 'right' | 'left' | 'top' | 'bottom' = 'bottom'): Zone | null => {
            let bestX = setback;
            let bestY = setback;
            let placed = false;

            // Strategy: Try preferred side first, then iterate others
            const sides = [preferredSide, 'bottom', 'right', 'left', 'top'];
            // Remove duplicates
            const uniqueSides = sides.filter((s, i) => sides.indexOf(s) === i);

            if (!target) {
                // If no target (first block), place at top-left (setback)
                if (!checkCollision(setback, setback, w, h)) {
                    bestX = setback; bestY = setback; placed = true;
                }
            } else {
                for (const side of uniqueSides) {
                    let testX = target.x;
                    let testY = target.y;

                    if (side === 'right') testX = target.x + target.width + wallThickness;
                    if (side === 'left') testX = target.x - w - wallThickness;
                    if (side === 'bottom') testY = target.y + target.height + wallThickness;
                    if (side === 'top') testY = target.y - h - wallThickness; // Place above

                    // Align options? (Center align, Top align)
                    // Let's try to align same axis
                    if (side === 'right' || side === 'left') {
                        // Align tops
                        if (!checkCollision(testX, testY, w, h)) { bestX = testX; bestY = testY; placed = true; break; }
                        // Align bottoms
                        testY = target.y + target.height - h;
                        if (!checkCollision(testX, testY, w, h)) { bestX = testX; bestY = testY; placed = true; break; }
                    } else {
                        // Align lefts
                        if (!checkCollision(testX, testY, w, h)) { bestX = testX; bestY = testY; placed = true; break; }
                        // Align rights
                        testX = target.x + target.width - w;
                        if (!checkCollision(testX, testY, w, h)) { bestX = testX; bestY = testY; placed = true; break; }
                    }
                }
            }

            // Fallback: Crude "Find any empty spot" scanning from top-left
            if (!placed) {
                const step = 2; // scan resolution
                outer: for (let y = setback; y < length_ft - h; y += step) {
                    for (let x = setback; x < width_ft - w; x += step) {
                        if (!checkCollision(x, y, w, h)) {
                            bestX = x; bestY = y; placed = true; break outer;
                        }
                    }
                }
            }

            if (placed) {
                const z = { id: name.toLowerCase().replace(/\s/g, '_'), name, type, x: bestX, y: bestY, width: w, height: h };
                zones.push(z);
                return z;
            }
            return null;
        };

        // --- PLACEMENT SEQUENCE ---

        // 1. Parking (Front)
        let parkingZone: Zone | null = null;
        if (input.requirements.parking) {
            parkingZone = placeZone('Parking', 'parking', 12, 16, null);
        }

        // 2. Living Room (The Hub) - Central or near Parking
        const livingW = Math.min(18, buildableWidth);
        const livingH = 16;
        const livingZone = placeZone('Living Room', 'living', livingW, livingH, parkingZone, 'right');

        if (!livingZone) return zones; // Critical failure if living room doesn't fit

        // 3. Kitchen & Dining (Hub: Living)
        if (input.requirements.kitchen) {
            let kitchenZone: Zone | null = null;
            // Try to place Dining first if requested, as it connects nicely to Living
            if (input.requirements.dining_room) {
                const diningZone = placeZone('Dining', 'living', 10, 12, livingZone, 'right'); // East of living
                if (diningZone) {
                    // Kitchen next to Dining
                    kitchenZone = placeZone('Kitchen', 'kitchen', 10, 10, diningZone, 'bottom'); // South of Dining
                    if (!kitchenZone) kitchenZone = placeZone('Kitchen', 'kitchen', 10, 10, diningZone, 'right');
                } else {
                    // Fallback if dining didn't fit right, try kitchen direct
                    kitchenZone = placeZone('Kitchen', 'kitchen', 10, 10, livingZone, 'right');
                }
            } else {
                kitchenZone = placeZone('Kitchen', 'kitchen', 10, 10, livingZone, 'right');
                if (!kitchenZone) kitchenZone = placeZone('Kitchen', 'kitchen', 10, 10, livingZone, 'bottom');
            }
        }

        // 4. Bedrooms (Hub: Living or attached to rear)
        for (let i = 0; i < input.requirements.bedrooms; i++) {
            // Find a reference point (Prefer Living, then other Bedrooms)
            // We want to group bedrooms.
            const lastBed = zones.find(z => z.type === 'bedroom' && z.id.includes(`bedroom_${i}`));
            const ref = lastBed || livingZone;

            // Try placing 'left' or 'bottom' of living zone to balance the kitchen on 'right'
            let placedBed;
            if (i === 0) {
                placedBed = placeZone(`Bedroom ${i + 1}`, 'bedroom', 12, 12, livingZone, 'left');
                if (!placedBed) placedBed = placeZone(`Bedroom ${i + 1}`, 'bedroom', 12, 12, livingZone, 'bottom');
            } else {
                placedBed = placeZone(`Bedroom ${i + 1}`, 'bedroom', 12, 12, ref, 'bottom');
                if (!placedBed) placedBed = placeZone(`Bedroom ${i + 1}`, 'bedroom', 12, 12, ref, 'right');
            }
        }

        // 5. Bathrooms (Hub: Bedrooms)
        for (let i = 0; i < input.requirements.bathrooms; i++) {
            // Attach to bedrooms
            const targetBed = zones.find(z => z.name === `Bedroom ${i + 1}`) || zones.find(z => z.type === 'bedroom');
            placeZone(`Bath ${i + 1}`, 'bathroom', 6, 8, targetBed || livingZone, 'right');
        }

        // 6. Custom Rooms
        input.requirements.additional_rooms.forEach(room => {
            let w = 10, h = 10;
            if (room.toLowerCase().includes('theater')) { w = 14; h = 16; }
            if (room.toLowerCase().includes('store')) { w = 6; h = 6; }

            placeZone(room, 'living', w, h, livingZone, 'bottom');
        });

        // 7. Staircase (if needed)
        if (input.requirements.staircase) {
            placeZone('Staircase', 'circulation', 8, 12, livingZone, 'left');
        }

        return zones;
    }

    private static calculateTargetBuiltUpArea(input: UserInput): number {
        // Simple approximation
        return Math.floor(input.plot.length_ft * input.plot.width_ft * 0.85 * input.building.floors);
    }

    private static estimateCost(input: UserInput, area: number): CostEstimate {
        const type = input.building.construction_type;
        const rates = this.COST_RATES[type];
        return {
            low: area * rates.basic,
            mid: area * rates.standard,
            high: area * rates.premium,
            materials: {
                cement_bags: Math.ceil(area * 0.45),
                steel_kg: Math.ceil(area * 3.5),
                bricks_count: Math.ceil(area * 18)
            },
            per_room_breakdown: {}
        };
    }

    private static generateSuggestions(input: UserInput, cost: CostEstimate): Suggestion[] {
        const suggs: Suggestion[] = [];
        if (cost.mid > input.building.budget_range_inr) {
            suggs.push({
                id: 'budget_alert',
                type: 'cost_optimization',
                title: 'Budget Exceeded',
                description: 'Try reducing built-up area or choosing standard finishes.',
                impact: 'High Cost Impact'
            });
        }
        return suggs;
    }
}
