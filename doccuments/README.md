# Cons AI - Intelligent Construction Planner

**Cons AI** is an AI-powered construction planning and estimation tool designed to help users generate preliminary blueprints and cost estimates for residential and commercial projects.

![Tech Stack](https://img.shields.io/badge/Tech-React%20%7C%20Vite%20%7C%20TypeScript%20%7C%20TailwindCSS-blue)
![Status](https://img.shields.io/badge/Status-Development-orange)

## 🚀 Features

- **Smart Layout Generation**: Automatically generates floor plans based on plot dimensions and usage type.
    - *Residential*: Optimizes for living comfort and flow.
    - *Commercial*: Maximizes utility for shops or office spaces.
- **Cost Estimation**: specific estimates for material (Cement, Steel, Bricks) and labor costs based on construction type (RCC, Load Bearing).
- **Natural Language Input**: Supports commands like "add 5 shops" or "add a gym" to customize the layout.
- **Validation**: Ensures the generated design fits within your plot boundaries.
- **PDF Export**: Download your blueprint and cost report as a PDF.

## 🛠️ Technology Stack

- **Frontend**: React + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Logic**: Custom Typescript 'ConstructionAgent'
- **Backend/DB**: Supabase (Optional/Configurable)

## 🏁 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm (v7 or higher)

### Installation

1.  **Clone the repository** (if you haven't already):
    ```bash
    git clone <repository-url>
    cd project
    ```

2.  **Install Dependencies**:
    ```bash
    npm install
    ```

3.  **Environment Setup**:
    - Create a `.env` file in the root directory if you plan to use Supabase features.
    - Add your Supabase credentials:
      ```env
      VITE_SUPABASE_URL=your_supabase_url
      VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
      ```
    - *Note: The core planning features work locally without Supabase.*

### Running the App

Start the development server:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser to view the application.

## 🏗️ Usage

1.  **Launch the App**: Click "Get Started" on the landing page.
2.  **Enter Plot Details**: Define your plot Size (Length x Width) and Budget.
3.  **Choose Type**: Select Residential, Commercial (Shopping), or Commercial (Business).
4.  **Add Requirements**: specifically list rooms (e.g., "3 Bedrooms") or use the AI input box (e.g., "I want a home theater and a library").
5.  **Generate**: Click "Generate Plan" to see your blueprint and cost breakdown.

## 📄 License

This project is licensed under the MIT License.
