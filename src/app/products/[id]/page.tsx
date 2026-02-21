'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ShoppingCart, ArrowLeft, Plus, Minus, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  images: string[];
  featured: boolean;
}

function ProductImage({ src, alt }: { src: string; alt: string }) {
  const [error, setError] = useState(false);
  if (!error) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        className="object-cover"
        sizes="(max-width: 768px) 100vw, 50vw"
        onError={() => setError(true)}
      />
    );
  }
  return <span className="text-9xl select-none">&#x1F6CD;&#xFE0F;</span>;
}

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { toast } = useToast();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [productId, setProductId] = useState<string | null>(null);

  useEffect(() => {
    async function loadParams() {
      const resolvedParams = await params;
      setProductId(resolvedParams.id);
      loadProduct(resolvedParams.id);
    }
    loadParams();
  }, [params]);

  const loadProduct = async (id: string) => {
    try {
      const response = await fetch(`/api/products/${id}`);
      const data = await response.json();
      if (response.ok) {
        setProduct(data.product);
        if (data.product.images.length > 0) setSelectedImage(0);
      } else {
        router.push('/products');
      }
    } catch (error) { console.error('Error loading product:', error); }
    finally { setLoading(false); }
  };

  const handleAddToCart = async () => {
    if (!product) return;
    setAddingToCart(true);
    try {
      const userStr = localStorage.getItem('user');
      if (!userStr) {
        toast({ title: 'Login Required', description: 'Please login to add items to your cart.', variant: 'destructive' });
        router.push('/auth/login'); return;
      }
      const user = JSON.parse(userStr);
      const response = await fetch('/api/cart', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, productId: product.id, quantity }),
      });
      if (response.ok) {
        toast({ title: "Added to Cart", description: `${quantity} item(s) added to your cart.` });
        setQuantity(1);
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to add item to cart.', variant: 'destructive' });
    } finally { setAddingToCart(false); }
  };

  const handleQuickBuy = async () => {
    if (!product) return;
    try {
      const userStr = localStorage.getItem('user');
      if (!userStr) {
        toast({ title: 'Login Required', description: 'Please login to place an order.', variant: 'destructive' });
        router.push('/auth/login'); return;
      }
      const user = JSON.parse(userStr);
      const response = await fetch('/api/cart', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, productId: product.id, quantity }),
      });
      if (response.ok) {
        toast({ title: 'Added to Cart', description: 'Redirecting to checkout...' });
        router.push('/checkout');
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to process quick buy.', variant: 'destructive' });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="text-center py-12">
          <CardContent>
            <p className="text-muted-foreground mb-4">Product not found</p>
            <Link href="/products"><Button>Back to Products</Button></Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <span className="text-2xl font-bold text-primary">DAKN</span>
          </Link>
          <nav className="flex items-center space-x-4">
            <Link href="/products"><Button variant="ghost">Products</Button></Link>
            <Link href="/cart"><Button variant="ghost"><ShoppingCart className="h-5 w-5" /></Button></Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 container py-8 px-4">
        <div className="max-w-6xl mx-auto">
          <Link href="/products" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-6 transition-colors">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Products
          </Link>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <Card className="overflow-hidden">
                <CardContent className="p-0">
                  <div className="aspect-square bg-muted flex items-center justify-center overflow-hidden relative">
                    {product.images && product.images.length > 0 ? (
                      <ProductImage src={product.images[selectedImage]} alt={product.name} />
                    ) : (
                      <span className="text-9xl select-none">&#x1F6CD;&#xFE0F;</span>
                    )}
                  </div>
                </CardContent>
              </Card>

              {product.images.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {product.images.map((img, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`aspect-square bg-muted rounded-md overflow-hidden relative transition-all ${selectedImage === index ? "ring-2 ring-primary" : "hover:opacity-80"}`}
                    >
                      <Image src={img} alt={`${product.name} ${index + 1}`} fill className="object-cover" sizes="25vw" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div>
                <Badge variant="secondary" className="mb-2">{product.category}</Badge>
                <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
                <div className="flex items-center gap-3">
                  <p className="text-3xl font-bold text-primary">PKR {product.price.toLocaleString()}</p>
                  <Badge variant={product.stock > 0 ? 'default' : 'destructive'}>
                    {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
                  </Badge>
                </div>
              </div>

              <Separator />

              <div>
                <h2 className="text-lg font-semibold mb-2">Description</h2>
                <p className="text-muted-foreground leading-relaxed">{product.description}</p>
              </div>

              <Separator />

              <div>
                <h2 className="text-lg font-semibold mb-2">Quantity</h2>
                <div className="flex items-center gap-3">
                  <Button variant="outline" size="icon" onClick={() => setQuantity(Math.max(1, quantity - 1))} disabled={quantity <= 1}>
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-16 text-center text-lg font-semibold">{quantity}</span>
                  <Button variant="outline" size="icon" onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} disabled={quantity >= product.stock}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                <Button className="w-full" size="lg" onClick={handleAddToCart} disabled={product.stock === 0 || addingToCart}>
                  {addingToCart ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" />Adding to Cart...</>) : (<><ShoppingCart className="mr-2 h-4 w-4" />Add to Cart</>)}
                </Button>
                <Button className="w-full" size="lg" variant="outline" onClick={handleQuickBuy} disabled={product.stock === 0}>Quick Buy</Button>
              </div>

              <Card>
                <CardContent className="pt-6">
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2"><span className="text-green-500">&#x2713;</span>Fast delivery across Pakistan</li>
                    <li className="flex items-center gap-2"><span className="text-green-500">&#x2713;</span>7-day easy return policy</li>
                    <li className="flex items-center gap-2"><span className="text-green-500">&#x2713;</span>Secure payment options</li>
                    <li className="flex items-center gap-2"><span className="text-green-500">&#x2713;</span>Quality guaranteed</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <footer className="mt-auto border-t bg-muted/30">
        <div className="container py-8 px-4 text-center text-sm text-muted-foreground">
          <p>&#169; 2024 DAKN. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
