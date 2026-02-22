'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ShoppingCart, Search, Filter, Grid, List } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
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

const CATEGORIES = ['All', 'Clothing', 'Electronics', 'Accessories', 'Footwear'];

function ProductImage({ images, name, fill = false }: { images: string[]; name: string; fill?: boolean }) {
  const [error, setError] = useState(false);
  if (!error && images && images.length > 0) {
    return (
      <Image
        src={images[0]}
        alt={name}
        fill={fill}
        width={fill ? undefined : 96}
        height={fill ? undefined : 96}
        className="object-cover"
        sizes={fill ? '(max-width: 768px) 100vw, 25vw' : '96px'}
        onError={() => setError(true)}
      />
    );
  }
  return <span className="text-5xl select-none">&#x1F6CD;&#xFE0F;</span>;
}

export default function ProductsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => { loadProducts(); loadCartCount(); }, []);
  useEffect(() => { filterProducts(); }, [products, searchQuery, categoryFilter]);

  const loadProducts = async () => {
    try {
      const response = await fetch('/api/products');
      const data = await response.json();
      if (response.ok) setProducts(data.products);
    } catch (error) { console.error('Error loading products:', error); }
    finally { setLoading(false); }
  };

  const loadCartCount = async () => {
    try {
      const userStr = localStorage.getItem('user');
      if (!userStr) return;
      const user = JSON.parse(userStr);
      const response = await fetch(`/api/cart?userId=${user.id}`);
      const data = await response.json();
      if (response.ok) setCartCount(data.cartItems.length);
    } catch (error) { console.error(error); }
  };

  const filterProducts = () => {
    let filtered = products;
    if (searchQuery) {
      filtered = filtered.filter(
        (p) => p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
               p.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    if (categoryFilter !== 'All') filtered = filtered.filter((p) => p.category === categoryFilter);
    setFilteredProducts(filtered);
  };

  const handleAddToCart = async (productId: string) => {
    try {
      const userStr = localStorage.getItem('user');
      if (!userStr) {
        toast({ title: 'Login Required', description: 'Please login to add items to your cart.', variant: 'destructive' });
        router.push('/auth/login'); return;
      }
      const user = JSON.parse(userStr);
      const response = await fetch('/api/cart', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, productId, quantity: 1 }),
      });
      if (response.ok) {
        setCartCount((prev) => prev + 1);
        toast({ title: 'Added to Cart', description: 'Item has been added to your cart.' });
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to add item to cart.', variant: 'destructive' });
    }
  };

  const handleQuickBuy = async (productId: string) => {
    try {
      const userStr = localStorage.getItem('user');
      if (!userStr) {
        toast({ title: 'Login Required', description: 'Please login to place an order.', variant: 'destructive' });
        router.push('/auth/login'); return;
      }
      const user = JSON.parse(userStr);
      const response = await fetch('/api/cart', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, productId, quantity: 1 }),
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
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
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
            <Link href="/">
              <Button variant="ghost">Home</Button>
            </Link>
            <Link href="/cart" className="relative">
              <Button variant="ghost">
                <ShoppingCart className="h-5 w-5" />
                {cartCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs">
                    {cartCount}
                  </Badge>
                )}
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 container py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">All Products</h1>

          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search products..." className="pl-10" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </div>
            <div className="w-full md:w-48">
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>{category}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button variant={viewMode === 'grid' ? 'default' : 'outline'} size="icon" onClick={() => setViewMode('grid')}><Grid className="h-4 w-4" /></Button>
              <Button variant={viewMode === 'list' ? 'default' : 'outline'} size="icon" onClick={() => setViewMode('list')}><List className="h-4 w-4" /></Button>
            </div>
          </div>

          <p className="text-sm text-muted-foreground mb-6">
            Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'}
          </p>

          {filteredProducts.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <Search className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h2 className="text-xl font-semibold mb-2">No Products Found</h2>
                <p className="text-muted-foreground">Try adjusting your search or filter criteria.</p>
              </CardContent>
            </Card>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <Card key={product.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  <CardHeader className="p-0">
                    <Link href={`/products/${product.id}`}>
                      <div className="aspect-square bg-muted flex items-center justify-center cursor-pointer hover:opacity-90 transition-opacity overflow-hidden relative">
                        <ProductImage images={product.images} name={product.name} fill />
                      </div>
                    </Link>
                  </CardHeader>
                  <CardContent className="p-4">
                    <Badge variant="secondary" className="mb-2">{product.category}</Badge>
                    <Link href={`/products/${product.id}`}>
                      <CardTitle className="text-lg mb-2 hover:text-primary transition-colors line-clamp-2">{product.name}</CardTitle>
                    </Link>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{product.description}</p>
                    <div className="flex items-center justify-between">
                      <p className="text-2xl font-bold">PKR {product.price.toLocaleString()}</p>
                      <Badge variant={product.stock > 0 ? 'default' : 'destructive'}>
                        {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                      </Badge>
                    </div>
                  </CardContent>
                  <CardFooter className="p-4 pt-0 gap-2">
                    <Button className="flex-1" onClick={() => handleAddToCart(product.id)} disabled={product.stock === 0}>Add to Cart</Button>
                    <Button variant="outline" onClick={() => handleQuickBuy(product.id)} disabled={product.stock === 0}>Quick Buy</Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredProducts.map((product) => (
                <Card key={product.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      <Link href={`/products/${product.id}`} className="flex-shrink-0">
                        <div className="w-24 h-24 bg-muted rounded-md flex items-center justify-center hover:opacity-90 transition-opacity overflow-hidden relative">
                          <ProductImage images={product.images} name={product.name} fill />
                        </div>
                      </Link>
                      <div className="flex-1 min-w-0">
                        <Badge variant="secondary" className="mb-2">{product.category}</Badge>
                        <Link href={`/products/${product.id}`}>
                          <h3 className="text-lg font-semibold hover:text-primary transition-colors line-clamp-1">{product.name}</h3>
                        </Link>
                        <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{product.description}</p>
                        <div className="flex items-center gap-4 mt-3">
                          <p className="text-2xl font-bold">PKR {product.price.toLocaleString()}</p>
                          <Badge variant={product.stock > 0 ? 'default' : 'destructive'}>
                           {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Button onClick={() => handleAddToCart(product.id)} disabled={product.stock === 0}>Add to Cart</Button>
                        <Button variant="outline" onClick={() => handleQuickBuy(product.id)} disabled={product.stock === 0}>Quick Buy</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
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
