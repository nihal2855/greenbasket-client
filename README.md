# GreenBasket — Smart Grocery Marketplace & Delivery System
               
## Purpose 
  
GreenBasket is a full-stack online grocery marketplace and delivery platform that connects customers with verified local grocery stores. Customers can browse and filter groceries, add items to a persistent shopping cart, place orders using Cash on Delivery or SSLCommerz, track deliveries, and get meal planning and product recommendations from an integrated Google Gemini AI Grocery Assistant. Store Managers manage their assigned store's inventory, products, and incoming orders, while Administrators monitor platform-wide statistics, store manager accounts, and payment transactions.

## Live URL

Replace this line with your deployed Vercel URL after publishing.

## Key Features

- Role-based dashboards for **Customer**, **Store Manager**, and **Admin** powered by custom JWT `httpOnly` cookie authentication and Google OAuth verification
- Responsive homepage featuring a 3-slide animated hero carousel, dynamic featured products, live special offers, benefits, category browsing, and partner store showcase
- Advanced Shop page with keyword search, category and store filtering, price range filter, in-stock and discount toggles, sorting, and server-side pagination
- Auth-gated Product Details page that redirects unauthenticated visitors to login and returns them to the selected product afterward
- Persistent shopping cart with real-time quantity updates, automatic subtotal/discount/delivery calculations, and live navbar cart badge
- Checkout flow with delivery address validation, Cash on Delivery, and SSLCommerz payment initialization with server-side validation and `/payment/success`, `/payment/fail`, and `/payment/cancel` routes
- Store Manager tools for editing store details, adding products with image upload compression or HTTPS URLs, editing/deleting assigned store products, and updating order statuses
- Admin console with MongoDB aggregation analytics charts, store manager activation/deactivation toggles, and status-filterable transaction logs
- Mandatory Google Gemini AI Grocery Assistant grounded in the live MongoDB product catalogue, suggesting in-stock alternatives, meal-based lists, and unit guidance
- Consistent light-mode responsive interface with Framer Motion animations, skeleton loaders, empty states, custom 404/error pages, and X social branding


## NPM Packages Used

### Client (`greenbasket-client`)

- `next`
- `react`
- `react-dom`
- `tailwindcss`
- `daisyui`
- `framer-motion`
- `lucide-react`
- `recharts`
- `react-hot-toast`
- `@react-oauth/google`

### Server (`greenbasket-server`)

- `express`
- `mongoose`
- `cors`
- `cookie-parser`
- `dotenv`
- `jsonwebtoken`
- `bcryptjs`
- `google-auth-library`
- `nodemailer`
- `nodemon` (devDependency)

## Running Locally

### Server

```bash
cd greenbasket-server
npm install
node seed.js
npx nodemon server.js
