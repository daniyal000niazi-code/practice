import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET orders for a user
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    const orders = await db.order.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const ordersWithParsedImages = orders.map((order) => ({
      ...order,
      items: order.items.map((item) => ({
        ...item,
        product: {
          ...item.product,
          images: JSON.parse(item.product.images),
        },
      })),
      deliveryAddress: JSON.parse(order.deliveryAddress),
    }));

    return NextResponse.json({ orders: ordersWithParsedImages });
  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}

// POST create new order
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      userId,
      paymentMethod,
      transactionId,
      deliveryAddress,
      items,
    } = body;

    // Validate required fields
    if (!userId || !paymentMethod || !deliveryAddress || !items || items.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate payment method
    const validPaymentMethods = ['COD', 'EASYPAYSA', 'JAZZCASH', 'BANK_TRANSFER'];
    if (!validPaymentMethods.includes(paymentMethod)) {
      return NextResponse.json(
        { error: 'Invalid payment method' },
        { status: 400 }
      );
    }

    // Require transaction ID for non-COD payments
    if (paymentMethod !== 'COD' && !transactionId) {
      return NextResponse.json(
        { error: 'Transaction ID is required for this payment method' },
        { status: 400 }
      );
    }

    // Calculate total amount
    let totalAmount = 0;
    const orderItemsData = [];

    for (const item of items) {
      const product = await db.product.findUnique({
        where: { id: item.productId },
      });

      if (!product) {
        return NextResponse.json(
          { error: `Product ${item.productId} not found` },
          { status: 404 }
        );
      }

      if (product.stock < item.quantity) {
        return NextResponse.json(
          { error: `Not enough stock for ${product.name}` },
          { status: 400 }
        );
      }

      const itemTotal = product.price * item.quantity;
      totalAmount += itemTotal;

      orderItemsData.push({
        productId: item.productId,
        quantity: item.quantity,
        price: product.price,
      });
    }

    // Generate order number
    const orderNumber = `DAKN-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

    // Create order
    const order = await db.order.create({
      data: {
        userId,
        orderNumber,
        totalAmount,
        paymentMethod: paymentMethod as any,
        paymentStatus: paymentMethod === 'COD' ? 'PENDING' : 'COMPLETED',
        transactionId: transactionId || null,
        deliveryAddress: JSON.stringify(deliveryAddress),
        items: {
          create: orderItemsData,
        },
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    // Update product stock
    for (const item of items) {
      await db.product.update({
        where: { id: item.productId },
        data: {
          stock: {
            decrement: item.quantity,
          },
        },
      });
    }

    // Clear cart items
    await db.cartItem.deleteMany({
      where: { userId },
    });

    const orderWithParsedImages = {
      ...order,
      items: order.items.map((item) => ({
        ...item,
        product: {
          ...item.product,
          images: JSON.parse(item.product.images),
        },
      })),
      deliveryAddress: JSON.parse(order.deliveryAddress),
    };

    return NextResponse.json({
      message: 'Order created successfully',
      order: orderWithParsedImages,
    });
  } catch (error) {
    console.error('Error creating order:', error);
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    );
  }
}
