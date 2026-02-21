import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@dakn.com' },
    update: {},
    create: {
      email: 'admin@dakn.com',
      name: 'DAKN Admin',
      password: hashedPassword,
      isAdmin: true,
      phone: '+92 300 1234567',
    },
  });

  // Create sample user
  const userPassword = await bcrypt.hash('user123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: {
      email: 'user@example.com',
      name: 'John Doe',
      password: userPassword,
      phone: '+92 301 7654321',
    },
  });

  // Create sample products
  const products = [
    {
      name: 'Premium Cotton T-Shirt',
      description: 'High-quality 100% cotton t-shirt. Soft, breathable, and perfect for everyday wear. Available in multiple colors and sizes.',
      price: 1499,
      stock: 50,
      category: 'Clothing',
      images: JSON.stringify(['/products/tshirt-1.jpg', '/products/tshirt-2.jpg']),
      featured: true,
    },
    {
      name: 'Classic Denim Jacket',
      description: 'Timeless denim jacket with a modern fit. Perfect for layering and adding style to any outfit.',
      price: 4999,
      stock: 30,
      category: 'Clothing',
      images: JSON.stringify(['/products/jacket-1.jpg', '/products/jacket-2.jpg']),
      featured: true,
    },
    {
      name: 'Wireless Earbuds Pro',
      description: 'Premium wireless earbuds with active noise cancellation, 24-hour battery life, and crystal-clear sound quality.',
      price: 7999,
      stock: 45,
      category: 'Electronics',
      images: JSON.stringify(['/products/earbuds-1.jpg', '/products/earbuds-2.jpg']),
      featured: true,
    },
    {
      name: 'Genuine Leather Wallet',
      description: 'Handcrafted genuine leather wallet with RFID protection. Features multiple card slots and bill compartments.',
      price: 2499,
      stock: 60,
      category: 'Accessories',
      images: JSON.stringify(['/products/wallet-1.jpg', '/products/wallet-2.jpg']),
      featured: true,
    },
    {
      name: 'Running Shoes Elite',
      description: 'Professional-grade running shoes with advanced cushioning technology. Lightweight and durable.',
      price: 6499,
      stock: 25,
      category: 'Footwear',
      images: JSON.stringify(['/products/shoes-1.jpg', '/products/shoes-2.jpg']),
      featured: true,
    },
    {
      name: 'Smart Watch Series X',
      description: 'Advanced smartwatch with health monitoring, GPS, and 7-day battery life. Water-resistant up to 50m.',
      price: 12999,
      stock: 20,
      category: 'Electronics',
      images: JSON.stringify(['/products/watch-1.jpg', '/products/watch-2.jpg']),
      featured: true,
    },
    {
      name: 'Casual Sneakers',
      description: 'Comfortable casual sneakers perfect for everyday wear. Stylish design with excellent support.',
      price: 3999,
      stock: 40,
      category: 'Footwear',
      images: JSON.stringify(['/products/sneakers-1.jpg', '/products/sneakers-2.jpg']),
      featured: false,
    },
    {
      name: 'Sunglasses Premium',
      description: 'UV-protected premium sunglasses with polarized lenses. Classic aviator style.',
      price: 2999,
      stock: 35,
      category: 'Accessories',
      images: JSON.stringify(['/products/sunglasses-1.jpg', '/products/sunglasses-2.jpg']),
      featured: false,
    },
    {
      name: 'Cotton Hoodie',
      description: 'Comfortable cotton blend hoodie with kangaroo pocket. Perfect for cool weather.',
      price: 3499,
      stock: 55,
      category: 'Clothing',
      images: JSON.stringify(['/products/hoodie-1.jpg', '/products/hoodie-2.jpg']),
      featured: false,
    },
    {
      name: 'Bluetooth Speaker',
      description: 'Portable Bluetooth speaker with 360-degree sound and 12-hour battery life.',
      price: 5499,
      stock: 30,
      category: 'Electronics',
      images: JSON.stringify(['/products/speaker-1.jpg', '/products/speaker-2.jpg']),
      featured: false,
    },
    {
      name: 'Formal Shirt',
      description: 'Premium cotton formal shirt perfect for professional occasions. Available in white and light blue.',
      price: 2299,
      stock: 45,
      category: 'Clothing',
      images: JSON.stringify(['/products/shirt-1.jpg', '/products/shirt-2.jpg']),
      featured: false,
    },
    {
      name: 'Laptop Backpack',
      description: 'Spacious laptop backpack with padded compartments, USB charging port, and water-resistant material.',
      price: 4499,
      stock: 25,
      category: 'Accessories',
      images: JSON.stringify(['/products/backpack-1.jpg', '/products/backpack-2.jpg']),
      featured: false,
    },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { id: product.name.toLowerCase().replace(/\s+/g, '-') },
      update: {},
      create: product,
    });
  }

  console.log('Database seeded successfully!');
  console.log('Admin user: admin@dakn.com / admin123');
  console.log('Sample user: user@example.com / user123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
