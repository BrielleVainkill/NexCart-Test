# NexCart

NexCart is a laptop e-commerce web application inspired by [nexcart.in](https://nexcart.in/). It allows customers to browse laptops, manage a shopping cart, create accounts, and place orders. Administrators can manage product inventory and monitor customer orders.

The application uses a **vanilla JavaScript frontend**, a **PHP backend**, and a **MySQL database**.

## Features

### Customer Features

1. **Product Search**
   - Live product suggestions in the navigation bar.
   - Search products by name.
   - Filter and sort products in the shop catalog.

2. **Shop Catalog**
   - Browse available laptops.
   - Filter products by category.
   - Sort products.
   - View individual product details, specifications, condition, warranty, price, and availability.

3. **Sell Laptop**
   - Dedicated page for customers interested in selling laptops.
   - Product valuation interface.

4. **Shopping Cart**
   - Add products to the cart.
   - Increase or decrease item quantities.
   - Remove items.
   - Validate quantities against available stock.
   - Cart persists across page refreshes using PHP sessions.

5. **User Accounts**
   - Register an account.
   - Log in and log out.
   - View account information.
   - Session-based authentication.

6. **Checkout**
   - Review ordered products, quantities, and subtotals.
   - View product thumbnails.
   - Enter a shipping address.
   - Place orders and calculate totals using database prices.
   - Automatically deduct purchased quantities from inventory.

### Administrator Features

1. **Admin Dashboard**
   - Restricted to administrator accounts.
   - Accessible through a dedicated navigation link.

2. **Inventory Management**
   - View products and available stock.
   - Search products.
   - Sort inventory by name, category, price, and stock quantity.
   - Add or deduct stock.
   - Save inventory changes to the database.

3. **Order Management**
   - View customer orders.
   - View customer names, order dates, item quantities, totals, and fulfillment statuses.
   - Search and sort orders.
   - Display pending and fulfilled order statuses.

## Technologies Used

### Frontend
- HTML5
- CSS3
- Vanilla JavaScript
- Fetch API
- JavaScript DOM manipulation

### Backend
- PHP
- MySQL
- PDO (PHP Data Objects)
- PHP Sessions
- JSON-based API endpoints

### Development Tools
- Visual Studio Code
- XAMPP
- phpMyAdmin
- Git and GitHub

## Installation and Setup

### Requirements

- XAMPP (Apache and MySQL)
- PHP
- MySQL or MariaDB
- A modern web browser

### 1. Clone the Repository

```bash
https://github.com/BrielleVainkill/NexCart-Test/
```

Alternatively, download the repository and extract it into your XAMPP `htdocs` directory.

### 2. Configure the Database

1. Start Apache and MySQL from the XAMPP Control Panel.
2. Open phpMyAdmin at `http://localhost/phpmyadmin`.
3. Create a database named `nexcart`.
4. Create the required database tables.
5. Update the database credentials in:

```text
app/config/database.php
```

### 3. Configure the Application

Make sure the PHP session and database configuration files contain the correct local development settings.

The application uses PHP sessions for authentication and shopping cart persistence.

### 4. Run the Application

Place the project inside:

```text
C:\xampp\htdocs\NexCart
```

Open the application in your browser:

```text
http://localhost/NexCart/public/
```

**Important:** Run the application through Apache using XAMPP. Opening `index.html` directly or using a static development server will not execute PHP scripts.

## Database Overview

The application uses MySQL to store its data.

| Table | Purpose |
|---|---|
| `users` | Customer and administrator accounts |
| `products` | Laptop listings and inventory |
| `orders` | Customer orders and shipping information |
| `order_items` | Individual products belonging to each order |
| `faqs` | Frequently asked questions |
| `slides` | Homepage hero slider content |

## Authentication and Security

- Passwords are hashed using PHP's `password_hash()`.
- Password verification uses `password_verify()`.
- PHP sessions maintain authenticated user identities.
- Administrator access is checked on the backend.
- Database queries use prepared statements through PDO.
- Order placement uses database transactions to ensure stock deductions and order records are handled together.
- Product prices and stock availability are verified against the database during checkout.

## Development Status

NexCart is an ongoing development project. Core customer functionality, database integration, authentication, checkout, inventory management, and order listing are implemented.

Additional improvements and features are still being developed.

