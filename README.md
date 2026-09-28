# Hansi Cakes - E-commerce Frontend

A modern, elegant, and production-quality e-commerce frontend for Hansi Cakes, a Sri Lankan premium cake business.

## Project Overview

This project provides a fully functional frontend shopping experience, built with the expectation that it will later be integrated with a real backend, payment gateway, and admin panel. It features a beautiful, feminine design system, interactive mock cart/checkout flows, delivery distance calculations, and more.

## Tech Stack

- **React 18**
- **TypeScript**
- **Vite**
- **Tailwind CSS**
- **React Router v6**
- **Lucide React** (Icons)
- **Google Maps API** (Places Autocomplete)

## Installation

1. Clone the repository
2. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`
3. Create a \`.env\` file in the root directory and copy the contents from \`.env.example\`.

## Google Maps Setup

To enable the address autocomplete and distance calculation during checkout, you must provide a valid Google Maps API key.

1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project or select an existing one.
3. Enable the following APIs:
   - **Places API**
   - **Maps JavaScript API**
4. Create an API Key in Credentials.
5. (Recommended) Restrict the API key to your website domain.
6. Add the API key to your \`.env\` file:
   \`\`\`
   VITE_GOOGLE_MAPS_API_KEY=your_api_key_here
   \`\`\`
7. Restart the development server if it's already running.

## Environment Variables

\`\`\`env
# .env
VITE_GOOGLE_MAPS_API_KEY=your_api_key_here
VITE_WHATSAPP_NUMBER=94771234567
VITE_STORE_LATITUDE=6.927079
VITE_STORE_LONGITUDE=79.861244
\`\`\`

## Development Commands

- \`npm run dev\` - Start the development server
- \`npm run build\` - Build for production
- \`npm run preview\` - Preview the production build locally

## Mock/Demo Mode Explanation

Currently, this application runs entirely on the frontend using Mock Data and LocalStorage to simulate a backend experience. 

- **Products**: Loaded from \`src/services/productService.ts\`.
- **Orders**: Saved to LocalStorage.
- **Cart/Favorites**: Saved to LocalStorage.
- **Payment**: The "Online Payment" option is a visual simulation. No real payment is processed.
- **Chat**: The chat widget uses simulated local responses.

## Delivery Pricing Logic

Delivery fees are calculated based on the straight-line distance from the store (configured via \`VITE_STORE_LATITUDE\` and \`VITE_STORE_LONGITUDE\`).

- **0-5 km**: LKR 550
- **5-10 km**: LKR 900
- **10-15 km**: LKR 1,400
- **> 15 km**: Cash on Delivery (COD) becomes unavailable. Customers must select Uber or PickMe. The delivery fee is marked as "To be confirmed" and paid directly to the driver upon arrival.

## Future Backend Architecture

The frontend is architected with a service layer (\`src/services\`). When connecting a real backend:
1. Replace the mock return values in \`productService.ts\` with \`fetch()\` or \`axios\` calls to your API.
2. Update \`orderService.ts\` to submit orders to your database.
3. Replace the simulated online payment flow in \`Checkout.tsx\` with a real gateway integration (e.g., Stripe, PayHere).

## Future Admin Architecture

A future admin dashboard should be built (either as a separate project or a protected route in this app) to manage the data models defined in \`src/types/index.ts\` (Products, Orders, Categories).
