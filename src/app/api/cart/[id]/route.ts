import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// PUT update cart item quantity
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const body = await request.json();
    const { quantity } = body;

    if (quantity === undefined || quantity < 1) {
      return NextResponse.json(
        { error: 'Valid quantity is required' },
        { status: 400 }
      );
    }

    const cartItem = await db.cartItem.findUnique({
      where: { id: resolvedParams.id },
      include: { product: true },
    });

    if (!cartItem) {
      return NextResponse.json(
        { error: 'Cart item not found' },
        { status: 404 }
      );
    }

    if (cartItem.product.stock < quantity) {
      return NextResponse.json(
        { error: 'Not enough stock available' },
        { status: 400 }
      );
    }

    const updatedCartItem = await db.cartItem.update({
      where: { id: resolvedParams.id },
      data: { quantity },
      include: { product: true },
    });

    return NextResponse.json({
      message: 'Cart item updated successfully',
      cartItem: {
        ...updatedCartItem,
        product: {
          ...updatedCartItem.product,
          images: JSON.parse(updatedCartItem.product.images),
        },
      },
    });
  } catch (error) {
    console.error('Error updating cart item:', error);
    return NextResponse.json(
      { error: 'Failed to update cart item' },
      { status: 500 }
    );
  }
}

// DELETE cart item
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    await db.cartItem.delete({
      where: { id: resolvedParams.id },
    });

    return NextResponse.json({
      message: 'Cart item removed successfully',
    });
  } catch (error) {
    console.error('Error deleting cart item:', error);
    return NextResponse.json(
      { error: 'Failed to delete cart item' },
      { status: 500 }
    );
  }
}
