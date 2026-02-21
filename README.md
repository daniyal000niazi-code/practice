# DAKN E-Commerce Store

A comprehensive e-commerce platform built with Next.js 16, featuring a complete shopping experience with user authentication, product management, shopping cart, and multiple payment options tailored for the Pakistani market.

## Features

### 🛍️ Shopping Experience
- **Product Catalog**: Browse and search through a variety of products
- **Product Details**: View detailed product information with image galleries
- **Shopping Cart**: Add, update, and remove items from cart
- **Quick Buy**: Skip the cart and go directly to checkout

### 👤 User Management
- **Authentication**: User registration and login with secure password hashing
- **Account Management**: View order history and track orders
- **Profile**: Manage delivery addresses

### 💳 Payment Options (Pakistan-specific)
- **Cash on Delivery (COD)**: Pay when you receive your order
- **Easypaisa**: Mobile wallet payment with transaction ID verification
- **JazzCash**: Another popular mobile wallet option
- **Bank Transfer**: Support for all major Pakistani banks:
  - Habib Bank Limited (HBL)
  - Muslim Commercial Bank (MCB)
  - United Bank Limited (UBL)
  - Askari Bank
  - Faysal Bank
  - Standard Chartered
  - Bank Alfalah
  - Meezan Bank
  - Allied Bank
  - National Bank of Pakistan (NBP)

### 📦 Order Management
- **Order History**: View all past orders
- **Order Tracking**: Track order status (Pending, Confirmed, Processing, Shipped, Delivered, Cancelled)
- **Order Details**: View detailed order information including items and delivery address

### 🎨 Design Features
- **Responsive Design**: Mobile-first approach with breakpoints for all screen sizes
- **Modern UI**: Built with shadcn/ui components
- **Sticky Footer**: Footer stays at bottom on short content, pushes down on overflow
- **Dark Mode Support**: Theme-aware design

## Tech Stack

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4
- **UI Components**: shadcn/ui (New York style)
- **Database**: SQLite with Prisma ORM
- **State Management**: Zustand (client), TanStack Query (server)
- **Icons**: Lucide React

## Getting Started

### Demo Accounts

The database comes pre-seeded with demo accounts:

**Admin Account:**
- Email: `admin@dakn.com`
- Password: `admin123`

**User Account:**
- Email: `user@example.com`
- Password: `user123`

### Database Setup

The database schema is already set up and seeded with sample products. To re-seed the database:

```bash
bun prisma/seed.ts
```

### Available Scripts

```bash
# Development server (already running)
bun run dev

# Run linting
bun run lint

# Database operations
bun run db:push    # Push schema changes to database
bun run db:studio  # Open Prisma Studio (database GUI)
```

## Project Structure

```
src/
├── app/
│   ├── api/              # API routes
│   │   ├── auth/         # Authentication endpoints
│   │   ├── products/     # Product management
│   │   ├── cart/         # Shopping cart
│   │   └── orders/       # Order management
│   ├── auth/             # Authentication pages
│   ├── products/         # Product pages
│   ├── cart/             # Shopping cart page
│   ├── checkout/         # Checkout page
│   └── orders/           # Order pages
├── components/
│   └── ui/               # shadcn/ui components
└── lib/
    └── db.ts             # Prisma client

prisma/
├── schema.prisma         # Database schema
└── seed.ts              # Database seeding script
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login

### Products
- `GET /api/products` - Get all products (with optional filters)
- `GET /api/products/[id]` - Get single product
- `POST /api/products` - Create new product (admin)
- `PUT /api/products/[id]` - Update product (admin)
- `DELETE /api/products/[id]` - Delete product (admin)

### Cart
- `GET /api/cart?userId=xxx` - Get user's cart
- `POST /api/cart` - Add item to cart
- `PUT /api/cart/[id]` - Update cart item quantity
- `DELETE /api/cart/[id]` - Remove item from cart

### Orders
- `GET /api/orders?userId=xxx` - Get user's orders
- `POST /api/orders` - Create new order
- `GET /api/orders/[id]` - Get single order
- `PUT /api/orders/[id]` - Update order status (admin)

## Database Schema

### Models
- **User**: User accounts with authentication
- **Product**: Product catalog
- **CartItem**: Shopping cart items
- **Order**: Customer orders
- **OrderItem**: Items within an order
- **Address**: User delivery addresses

### Enums
- **OrderStatus**: PENDING, CONFIRMED, PROCESSING, SHIPPED, DELIVERED, CANCELLED
- **PaymentMethod**: COD, EASYPAYSA, JAZZCASH, BANK_TRANSFER
- **PaymentStatus**: PENDING, COMPLETED, FAILED, REFUNDED

## Features in Detail

### Checkout Flow
1. User enters delivery address (name, phone, street, city, province, postal code)
2. User selects payment method:
   - COD: No additional steps
   - Easypaisa/JazzCash: Display account details, require transaction ID
   - Bank Transfer: Select bank from list, display account details, require transaction ID
3. Review order summary
4. Place order
5. Redirect to order confirmation page

### Order Status Flow
1. **Pending**: Order just placed
2. **Confirmed**: Order confirmed by system
3. **Processing**: Order being prepared
4. **Shipped**: Order shipped to customer
5. **Delivered**: Order delivered successfully
6. **Cancelled**: Order cancelled (by admin or customer)

## Payment Information

### Easypaisa
- Account Title: DAKN Store
- Account Number: 0300-1234567

### JazzCash
- Account Title: DAKN Store
- Account Number: 0321-7654321

### Bank Transfers
Each bank has specific account details displayed during checkout.

## Future Enhancements

- Admin panel for product and order management
- Email notifications for order updates
- Product reviews and ratings
- Wishlist functionality
- Coupon/discount codes
- Multiple shipping options
- Order cancellation by users
- Return and refund management

## License

© 2024 DAKN. All rights reserved.
