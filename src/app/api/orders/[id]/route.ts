import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET single order
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const order = await db.order.findUnique({
      where: { id: resolvedParams.id },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            phone: true,
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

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

    return NextResponse.json({ order: orderWithParsedImages });
  } catch (error) {
    console.error('Error fetching order:', error);
    return NextResponse.json(
      { error: 'Failed to fetch order' },
      { status: 500 }
    );
  }
}

// PUT update order status (admin only)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const body = await request.json();
    const { status, paymentStatus } = body;

    const validStatuses = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
    const validPaymentStatuses = ['PENDING', 'COMPLETED', 'FAILED', 'REFUNDED'];

    if (status && !validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Invalid order status' },
        { status: 400 }
      );
    }

    if (paymentStatus && !validPaymentStatuses.includes(paymentStatus)) {
      return NextResponse.json(
        { error: 'Invalid payment status' },
        { status: 400 }
      );
    }

    const order = await db.order.update({
      where: { id: resolvedParams.id },
      data: {
        ...(status && { status: status as any }),
        ...(paymentStatus && { paymentStatus: paymentStatus as any }),
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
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
      message: 'Order updated successfully',
      order: orderWithParsedImages,
    });
  } catch (error) {
    console.error('Error updating order:', error);
    return NextResponse.json(
      { error: 'Failed to update order' },
      { status: 500 }
    );
  }
}
