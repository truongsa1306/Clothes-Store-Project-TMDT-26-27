# Clothes Store Project TMDT 26-27

A responsive fashion storefront demo built with React and Vite. The interface is inspired by the supplied OFFONOFFCLUB screenshots and shopping-flow analysis. Product details, inventory, delivery fees, payment, and order confirmation are mock data and are not connected to a live store.

## Requirements

- Node.js 18 or newer
- npm (included with Node.js)

## Install and run

Open a terminal in the project folder, then run:

    npm install
    npm run dev

Vite prints the local address in the terminal, usually http://localhost:5173/. Open that address in your browser.

## Production build

To create and preview the production build:

    npm run build
    npm run preview

## Features

- Responsive product collection with category and subcategory filters, search, and sorting.
- Product detail view with size selection, size guide, sold-out states, and add-to-bag action.
- Shopping bag with quantity updates and removal; cart contents persist in browser localStorage.
- Checkout form validation for name, Vietnamese phone number, email, street address, and province/city.
- Demo payment options for cash on delivery and bank transfer.
- Local demo order confirmation.

## Project structure

    src/
      App.jsx       Storefront, product details, cart, checkout, and dialogs
      data.js       Mock product catalog and category navigation
      main.jsx      React app entry point
      styles.css    Responsive styles
    index.html      HTML shell and page metadata
    package.json    Project scripts and dependencies

## Demo limitations

This project has no backend, real account login, live stock check, payment gateway, bank transfer processing, shipping carrier, order submission, or return/refund processing. The delivery fee and free-shipping threshold are illustrative. Product photography is loaded from Unsplash and requires an internet connection.
