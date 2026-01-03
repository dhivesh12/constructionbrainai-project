# Tech Stack & Application Architecture

## 1. Technology Stack

### Frontend
- **Framework**: [React](https://react.dev/) (v18.3.1) - Core UI library.
- **Build Tool**: [Vite](https://vitejs.dev/) (v5.4.2) - Fast development server and bundler.
- **Language**: [TypeScript](https://www.typescriptlang.org/) - Type-safe JavaScript.
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) (v3.4.1) - Utility-first CSS framework.
- **Icons**: [Lucide React](https://lucide.dev/) - Consistent icon set.
- **Mapping**: [Leaflet](https://leafletjs.com/) & [React Leaflet](https://react-leaflet.js.org/) - Interactive maps (referenced in dependencies).
- **PDF Generation**: [jspdf](https://github.com/parallax/jsPDF) & [html2canvas](https://html2canvas.hertzen.com/) - Exporting blueprints/reports.

### Backend / Services
- **Backend-as-a-Service**: [Supabase](https://supabase.com/) - Used for potential authentication, database, and storage (configured in `src/lib/supabase.ts`).
- **Architecture Type**: Client-side Heavy / Single Page Application (SPA). The core "AI" logic runs entirely in the browser.

## 2. Application Architecture

The application follows a standard **Single Page Application (SPA)** architecture where the bulk of the logic, including the construction planning algorithms, is executed on the client side.

### Core Modules

1.  **AI / Logic Layer (`src/lib/agent/`)**
    *   **ConstructionAgent**: The heart of the application. It acts as a domain-specific expert system.
    *   **Responsibilities**:
        *   **Input Parsing**: Interprets natural language commands (e.g., "add 5 shops").
        *   **Layout Generation**: Uses algorithmic approaches (Factory Pattern) to generate layouts for:
            *   *Residential*: Optimized for living rooms, bedrooms, kitchen placement.
            *   *Commercial (Shopping)*: Maximizes shop frontage and corridors.
            *   *Commercial (Business)*: Focuses on lobby, conference rooms, and workstations.
        *   **Cost Estimation**: Calculates material and labor costs based on built-up area and construction type (RCC, Load Bearing).
        *   **Validation**: Ensures generated layouts fit within plot boundaries.

2.  **UI Layer (`src/pages/`, `src/components/`)**
    *   **Landing Page**: Entry point for users.
    *   **Dashboard**: Main interaction area where users input plot details and view results.
    *   **Layout**: Handles navigation and common page structure.

3.  **Data Layer**
    *   **Supabase Client**: Initialized for data persistence (if connected).
    *   **Local State**: React `useState` manages the immediate session data (current page, user inputs).

### Data Flow

1.  **User Input**: User provides Plot Size, usage type (Residential/Commercial), and Requirements via the UI.
2.  **Processing**: `ConstructionAgent.analyze(input)` is called.
3.  **Generation**: The Agent generates a `Blueprint` (zone coordinates) and `CostEstimate`.
4.  **Visualization**: The UI renders the blueprints (likely using Canvas or DOM elements) and displays cost breakdowns.
5.  **Export**: Users can export these details to PDF (via `jspdf`).

## 3. Directory Structure

```
src/
├── components/     # Reusable UI components
├── lib/
│   ├── agent/      # Core Logic (ConstructionAgent.ts)
│   └── supabase.ts # Supabase configuration
├── pages/          # Main application views (Landing, Dashboard)
├── App.tsx         # Root component & Routing logic
└── main.tsx        # Entry point
```
