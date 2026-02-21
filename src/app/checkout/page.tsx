'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CreditCard, Truck, Loader2, CheckCircle2, Phone, MapPin, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';

interface CartItem {
  id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    price: number;
    images: string[];
  };
}

const PAKISTANI_BANKS = [
  { name: 'Habib Bank Limited (HBL)', account: '0011-0123456789', title: 'HBL' },
  { name: 'Muslim Commercial Bank (MCB)', account: '0102-1234567890', title: 'MCB' },
  { name: 'United Bank Limited (UBL)', account: '0123-2345678901', title: 'UBL' },
  { name: 'Askari Bank', account: '0234-3456789012', title: 'Askari' },
  { name: 'Faysal Bank', account: '0345-4567890123', title: 'Faysal' },
  { name: 'Standard Chartered', account: '0456-5678901234', title: 'Standard Chartered' },
  { name: 'Bank Alfalah', account: '0567-6789012345', title: 'Bank Alfalah' },
  { name: 'Meezan Bank', account: '0678-7890123456', title: 'Meezan' },
  { name: 'Allied Bank', account: '0789-8901234567', title: 'Allied' },
  { name: 'National Bank of Pakistan', account: '0890-9012345678', title: 'NBP' },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    street: '',
    city: '',
    province: '',
    postalCode: '',
    paymentMethod: 'COD' as 'COD' | 'EASYPAYSA' | 'JAZZCASH' | 'BANK_TRANSFER',
    transactionId: '',
    selectedBank: 'HBL',
  });

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    try {
      const userStr = localStorage.getItem('user');
      if (!userStr) {
        router.push('/auth/login');
        return;
      }

      const user = JSON.parse(userStr);
      const response = await fetch(`/api/cart?userId=${user.id}`);
      const data = await response.json();

      if (response.ok) {
        setCartItems(data.cartItems);
        if (data.cartItems.length === 0) {
          router.push('/cart');
        }
      }
    } catch (error) {
      console.error('Error loading cart:', error);
    } finally {
      setLoading(false);
    }
  };

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const shipping = 200;
  const total = subtotal + shipping;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const userStr = localStorage.getItem('user');
      if (!userStr) {
        router.push('/auth/login');
        return;
      }

      const user = JSON.parse(userStr);

      // Validate transaction ID for non-COD payments
      if (formData.paymentMethod !== 'COD' && !formData.transactionId.trim()) {
        toast({
          title: 'Transaction ID Required',
          description: 'Please enter your transaction ID for this payment method.',
          variant: 'destructive',
        });
        setSubmitting(false);
        return;
      }

      const deliveryAddress = {
        fullName: formData.fullName,
        phone: formData.phone,
        street: formData.street,
        city: formData.city,
        province: formData.province,
        postalCode: formData.postalCode,
      };

      const orderData = {
        userId: user.id,
        paymentMethod: formData.paymentMethod,
        transactionId: formData.transactionId,
        deliveryAddress,
        items: cartItems.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
      };

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to place order');
      }

      toast({
        title: 'Order Placed Successfully!',
        description: `Your order ${data.order.orderNumber} has been placed.`,
      });

      router.push(`/orders/${data.order.id}`);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to place order. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const selectedBankInfo = PAKISTANI_BANKS.find((b) => b.title === formData.selectedBank);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <span className="text-2xl font-bold text-primary">DAKN</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container py-8 px-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">Checkout</h1>

          <form onSubmit={handleSubmit}>
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Left Column - Forms */}
              <div className="lg:col-span-2 space-y-6">
                {/* Delivery Address */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Truck className="h-5 w-5" />
                      Delivery Address
                    </CardTitle>
                    <CardDescription>Enter your delivery details</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="fullName">Full Name *</Label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="fullName"
                            placeholder="John Doe"
                            className="pl-10"
                            value={formData.fullName}
                            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number *</Label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="phone"
                            type="tel"
                            placeholder="+92 300 1234567"
                            className="pl-10"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="street">Street Address *</Label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="street"
                          placeholder="House 123, Street 45, Area"
                          className="pl-10"
                          value={formData.street}
                          onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                          required
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="city">City *</Label>
                        <Input
                          id="city"
                          placeholder="Karachi"
                          value={formData.city}
                          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="province">Province *</Label>
                        <Input
                          id="province"
                          placeholder="Sindh"
                          value={formData.province}
                          onChange={(e) => setFormData({ ...formData, province: e.target.value })}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="postalCode">Postal Code</Label>
                        <Input
                          id="postalCode"
                          placeholder="74000"
                          value={formData.postalCode}
                          onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Payment Method */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CreditCard className="h-5 w-5" />
                      Payment Method
                    </CardTitle>
                    <CardDescription>Select your payment option</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <RadioGroup
                      value={formData.paymentMethod}
                      onValueChange={(value: any) => setFormData({ ...formData, paymentMethod: value, transactionId: '' })}
                    >
                      {/* Cash on Delivery */}
                      <div className="flex items-start space-x-3 border rounded-lg p-4 hover:bg-accent/50 transition-colors">
                        <RadioGroupItem value="COD" id="cod" className="mt-1" />
                        <div className="flex-1">
                          <Label htmlFor="cod" className="font-medium cursor-pointer">
                            Cash on Delivery (COD)
                          </Label>
                          <p className="text-sm text-muted-foreground mt-1">
                            Pay with cash when your order is delivered
                          </p>
                        </div>
                        {formData.paymentMethod === 'COD' && (
                          <CheckCircle2 className="h-5 w-5 text-primary" />
                        )}
                      </div>

                      {/* Easypaisa */}
                      <div className="flex items-start space-x-3 border rounded-lg p-4 hover:bg-accent/50 transition-colors">
                        <RadioGroupItem value="EASYPAYSA" id="easypaisa" className="mt-1" />
                        <div className="flex-1">
                          <Label htmlFor="easypaisa" className="font-medium cursor-pointer">
                            Easypaisa
                          </Label>
                          <p className="text-sm text-muted-foreground mt-1">
                            Pay via Easypaisa
                          </p>
                          {formData.paymentMethod === 'EASYPAYSA' && (
                            <div className="mt-3 p-3 bg-green-50 dark:bg-green-950 rounded-md text-sm">
                              <p className="font-medium text-green-800 dark:text-green-200">
                                Easypaisa Account Details:
                              </p>
                              <p className="mt-1">Account Title: <span className="font-semibold">DAKN Store</span></p>
                              <p>Account Number: <span className="font-semibold">0300-1234567</span></p>
                              <p className="text-xs text-muted-foreground mt-2">
                                Please transfer the amount and enter your transaction ID below.
                              </p>
                            </div>
                          )}
                        </div>
                        {formData.paymentMethod === 'EASYPAYSA' && (
                          <CheckCircle2 className="h-5 w-5 text-primary" />
                        )}
                      </div>

                      {/* JazzCash */}
                      <div className="flex items-start space-x-3 border rounded-lg p-4 hover:bg-accent/50 transition-colors">
                        <RadioGroupItem value="JAZZCASH" id="jazzcash" className="mt-1" />
                        <div className="flex-1">
                          <Label htmlFor="jazzcash" className="font-medium cursor-pointer">
                            JazzCash
                          </Label>
                          <p className="text-sm text-muted-foreground mt-1">
                            Pay via JazzCash
                          </p>
                          {formData.paymentMethod === 'JAZZCASH' && (
                            <div className="mt-3 p-3 bg-red-50 dark:bg-red-950 rounded-md text-sm">
                              <p className="font-medium text-red-800 dark:text-red-200">
                                JazzCash Account Details:
                              </p>
                              <p className="mt-1">Account Title: <span className="font-semibold">DAKN Store</span></p>
                              <p>Account Number: <span className="font-semibold">0321-7654321</span></p>
                              <p className="text-xs text-muted-foreground mt-2">
                                Please transfer the amount and enter your transaction ID below.
                              </p>
                            </div>
                          )}
                        </div>
                        {formData.paymentMethod === 'JAZZCASH' && (
                          <CheckCircle2 className="h-5 w-5 text-primary" />
                        )}
                      </div>

                      {/* Bank Transfer */}
                      <div className="flex items-start space-x-3 border rounded-lg p-4 hover:bg-accent/50 transition-colors">
                        <RadioGroupItem value="BANK_TRANSFER" id="bank" className="mt-1" />
                        <div className="flex-1">
                          <Label htmlFor="bank" className="font-medium cursor-pointer">
                            Bank Transfer
                          </Label>
                          <p className="text-sm text-muted-foreground mt-1">
                            Transfer directly to our bank account
                          </p>
                          {formData.paymentMethod === 'BANK_TRANSFER' && (
                            <div className="mt-3 space-y-3">
                              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                {PAKISTANI_BANKS.map((bank) => (
                                  <button
                                    key={bank.title}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, selectedBank: bank.title })}
                                    className={`p-3 border rounded-lg text-sm text-left transition-colors ${
                                      formData.selectedBank === bank.title
                                        ? 'border-primary bg-primary/5'
                                        : 'hover:bg-accent/50'
                                    }`}
                                  >
                                    <p className="font-medium">{bank.title}</p>
                                    <p className="text-xs text-muted-foreground mt-1">{bank.account}</p>
                                  </button>
                                ))}
                              </div>
                              {selectedBankInfo && (
                                <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded-md text-sm">
                                  <p className="font-medium text-blue-800 dark:text-blue-200">
                                    {selectedBankInfo.name}
                                  </p>
                                  <p className="mt-1">Account Title: <span className="font-semibold">DAKN Store</span></p>
                                  <p>Account Number: <span className="font-semibold">{selectedBankInfo.account}</span></p>
                                  <p className="text-xs text-muted-foreground mt-2">
                                    Please transfer the amount and enter your transaction ID below.
                                  </p>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                        {formData.paymentMethod === 'BANK_TRANSFER' && (
                          <CheckCircle2 className="h-5 w-5 text-primary" />
                        )}
                      </div>
                    </RadioGroup>

                    {/* Transaction ID Input */}
                    {formData.paymentMethod !== 'COD' && (
                      <div className="space-y-2 pt-2">
                        <Label htmlFor="transactionId">Transaction ID *</Label>
                        <Input
                          id="transactionId"
                          placeholder="Enter your transaction ID"
                          value={formData.transactionId}
                          onChange={(e) => setFormData({ ...formData, transactionId: e.target.value })}
                          required
                        />
                        <p className="text-xs text-muted-foreground">
                          Please enter the transaction ID from your payment confirmation
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Right Column - Order Summary */}
              <div className="lg:col-span-1">
                <Card className="sticky top-24">
                  <CardHeader>
                    <CardTitle>Order Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Items */}
                    <div className="space-y-3 max-h-60 overflow-y-auto">
                      {cartItems.map((item) => (
                        <div key={item.id} className="flex gap-3">
                          <div className="w-16 h-16 bg-muted rounded-md flex items-center justify-center flex-shrink-0">
                            <span className="text-2xl">🛍️</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm line-clamp-2">{item.product.name}</p>
                            <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                          </div>
                          <p className="text-sm font-medium">
                            PKR {(item.product.price * item.quantity).toLocaleString()}
                          </p>
                        </div>
                      ))}
                    </div>

                    <Separator />

                    {/* Totals */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span>PKR {subtotal.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Shipping</span>
                        <span>PKR {shipping.toLocaleString()}</span>
                      </div>
                      <Separator />
                      <div className="flex justify-between text-lg font-bold">
                        <span>Total</span>
                        <span>PKR {total.toLocaleString()}</span>
                      </div>
                    </div>

                    <Button type="submit" className="w-full" size="lg" disabled={submitting}>
                      {submitting ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        `Pay PKR ${total.toLocaleString()}`
                      )}
                    </Button>

                    <p className="text-xs text-center text-muted-foreground">
                      By placing this order, you agree to our Terms of Service and Privacy Policy
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </form>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t bg-muted/30">
        <div className="container py-8 px-4 text-center text-sm text-muted-foreground">
          <p>© 2024 DAKN. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
