import React, { useState, useEffect } from 'react';
import { ShoppingBag, MapPin, Wallet, Users, Package, TrendingUp, Heart, Bell, Menu, X, Search, ChevronRight, DollarSign, Clock, CheckCircle, Plus, Minus, Star, Phone, Mail, LogOut, User, Home, ShoppingCart } from 'lucide-react';

// Type Definitions
interface User {
  id: string;
  email: string;
  full_name: string;
  role: 'client' | 'delivery' | 'shopkeeper';
  phone: string;
  latitude?: number;
  longitude?: number;
  rating: number;
}

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  shop_id: string;
  shop_name: string;
  image_url: string;
  stock_quantity: number;
  distance?: number;
}

interface CartItem {
  product: Product;
  quantity: number;
}

interface Order {
  id: string;
  order_number: string;
  status: string;
  subtotal: number;
  delivery_fee: number;
  platform_fee: number;
  total_amount: number;
  items: Array<{ product: Product; quantity: number }>;
  created_at: string;
  delivery_person?: User;
}

interface WalletData {
  balance: number;
  locked_balance: number;
  total_earned: number;
  total_spent: number;
}

// Mock Products
const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Fresh Milk (1L)',
    description: 'Farm-fresh whole milk',
    price: 150,
    category: 'Dairy',
    shop_id: 's1',
    shop_name: "Jane's Corner Store",
    image_url: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=200',
    stock_quantity: 50,
    distance: 0.8
  },
  {
    id: '2',
    name: 'White Bread',
    description: 'Freshly baked daily',
    price: 99,
    category: 'Bakery',
    shop_id: 's1',
    shop_name: "Jane's Corner Store",
    image_url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200',
    stock_quantity: 30,
    distance: 0.8
  },
  {
    id: '3',
    name: 'Eggs (12 pack)',
    description: 'Free-range eggs',
    price: 350,
    category: 'Dairy',
    shop_id: 's1',
    shop_name: "Jane's Corner Store",
    image_url: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=200',
    stock_quantity: 25,
    distance: 0.8
  },
  {
    id: '4',
    name: 'Bananas (1kg)',
    description: 'Ripe organic bananas',
    price: 120,
    category: 'Fruits',
    shop_id: 's2',
    shop_name: 'Green Grocers',
    image_url: 'https://images.unsplash.com/photo-1603833665858-e61d17a86224?w=200',
    stock_quantity: 100,
    distance: 1.2
  },
  {
    id: '5',
    name: 'Tomatoes (500g)',
    description: 'Fresh vine tomatoes',
    price: 200,
    category: 'Vegetables',
    shop_id: 's2',
    shop_name: 'Green Grocers',
    image_url: 'https://images.unsplash.com/photo-1546470427-e26264be0b0d?w=200',
    stock_quantity: 75,
    distance: 1.2
  },
  {
    id: '6',
    name: 'Rice (2kg)',
    description: 'Premium white rice',
    price: 450,
    category: 'Grains',
    shop_id: 's3',
    shop_name: 'Value Mart',
    image_url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=200',
    stock_quantity: 40,
    distance: 2.1
  }
];

const calculateDeliveryFee = (distance: number) => {
  return Math.round((200 + distance * 50) * 100) / 100;
};

const calculatePlatformFee = (deliveryFee: number) => {
  return Math.round(deliveryFee * 0.1 * 100) / 100;
};

// Main App Component
const TumaJiraniApp = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [view, setView] = useState<'login' | 'register' | 'home' | 'products' | 'cart' | 'orders' | 'wallet' | 'profile'>('login');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [wallet, setWallet] = useState<WalletData>({ balance: 5000, locked_balance: 0, total_earned: 0, total_spent: 0 });
  const [searchQuery, setSearchQuery] = useState('');

  const handleLogin = (email: string, password: string) => {
    const user: User = {
      id: 'user_' + Date.now(),
      email,
      full_name: email.split('@')[0].charAt(0).toUpperCase() + email.split('@')[0].slice(1),
      role: 'client',
      phone: '+254700000000',
      latitude: -1.286389,
      longitude: 36.817223,
      rating: 4.8
    };
    setCurrentUser(user);
    setView('home');
  };

  const handleRegister = (data: any) => {
    const user: User = {
      id: 'user_' + Date.now(),
      email: data.email,
      full_name: data.full_name,
      role: data.role,
      phone: data.phone,
      latitude: -1.286389,
      longitude: 36.817223,
      rating: 5.0
    };
    setCurrentUser(user);
    setView('home');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setView('login');
    setCart([]);
    setOrders([]);
  };

  const addToCart = (product: Product) => {
    const existingItem = cart.find(item => item.product.id === product.id);
    if (existingItem) {
      setCart(cart.map(item =>
        item.product.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart(cart.filter(item => item.product.id !== productId));
    } else {
      setCart(cart.map(item =>
        item.product.id === productId
          ? { ...item, quantity }
          : item
      ));
    }
  };

  const placeOrder = () => {
    if (cart.length === 0) return;

    const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const avgDistance = cart.reduce((sum, item) => sum + (item.product.distance || 1), 0) / cart.length;
    const deliveryFee = calculateDeliveryFee(avgDistance);
    const platformFee = calculatePlatformFee(deliveryFee);
    const total = subtotal + deliveryFee;

    if (wallet.balance < total) {
      alert('Insufficient balance! Please top up your wallet.');
      setView('wallet');
      return;
    }

    const order: Order = {
      id: 'order_' + Date.now(),
      order_number: `TJ${Date.now().toString().slice(-8)}`,
      status: 'pending',
      subtotal: Math.round(subtotal * 100) / 100,
      delivery_fee: deliveryFee,
      platform_fee: platformFee,
      total_amount: Math.round(total * 100) / 100,
      items: [...cart],
      created_at: new Date().toISOString()
    };

    setOrders([order, ...orders]);
    setWallet({
      ...wallet,
      balance: Math.round((wallet.balance - total) * 100) / 100,
      locked_balance: Math.round((wallet.locked_balance + total) * 100) / 100,
      total_spent: Math.round((wallet.total_spent + total) * 100) / 100
    });
    setCart([]);
    setView('orders');

    setTimeout(() => {
      setOrders(prev => prev.map(o =>
        o.id === order.id ? { ...o, status: 'shop_confirmed' } : o
      ));
    }, 3000);

    setTimeout(() => {
      setOrders(prev => prev.map(o =>
        o.id === order.id ? { 
          ...o, 
          status: 'in_transit',
          delivery_person: {
            id: 'del_1',
            email: 'john@delivery.com',
            full_name: 'John Kariuki',
            role: 'delivery',
            phone: '+254722000000',
            rating: 4.9
          }
        } : o
      ));
    }, 6000);
  };

  const depositFunds = (amount: number) => {
    setWallet({
      ...wallet,
      balance: Math.round((wallet.balance + amount) * 100) / 100
    });
  };

  if (!currentUser && view === 'login') {
    return <LoginView onLogin={handleLogin} onSwitchToRegister={() => setView('register')} />;
  }

  if (!currentUser && view === 'register') {
    return <RegisterView onRegister={handleRegister} onSwitchToLogin={() => setView('login')} />;
  }

  return (
    <div className="min-h-screen bg-white">
      <header className="bg-black shadow-lg border-b-4 border-red-600 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white rounded-xl p-2 shadow-lg border-2 border-green-600">
                <ShoppingBag className="w-5 h-5 text-black" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Tuma Jirani</h1>
                <p className="text-xs text-green-400">Welcome, {currentUser?.full_name}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setView('cart')}
                className="relative p-2 hover:bg-gray-800 rounded-lg transition-colors"
              >
                <ShoppingCart className="w-5 h-5 text-white" />
                {cart.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold shadow-lg">
                    {cart.length}
                  </span>
                )}
              </button>
              <button
                onClick={handleLogout}
                className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
              >
                <LogOut className="w-5 h-5 text-white" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <nav className="bg-white border-b-4 border-green-600 shadow-md">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-1 overflow-x-auto">
            {[
              { id: 'home', label: 'Home', icon: <Home className="w-4 h-4" /> },
              { id: 'products', label: 'Shop', icon: <ShoppingBag className="w-4 h-4" /> },
              { id: 'orders', label: 'Orders', icon: <Package className="w-4 h-4" /> },
              { id: 'wallet', label: 'Wallet', icon: <Wallet className="w-4 h-4" /> },
              { id: 'profile', label: 'Profile', icon: <User className="w-4 h-4" /> }
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setView(item.id as any)}
                className={`flex items-center gap-2 px-4 py-3 border-b-4 transition-all whitespace-nowrap font-semibold ${
                  view === item.id
                    ? 'border-red-600 text-black bg-gray-50'
                    : 'border-transparent text-gray-700 hover:text-black hover:bg-gray-50'
                }`}
              >
                {item.icon}
                <span className="text-sm">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {view === 'home' && <HomeView user={currentUser!} wallet={wallet} onNavigate={setView} />}
        {view === 'products' && (
          <ProductsView
            products={MOCK_PRODUCTS}
            onAddToCart={addToCart}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
        )}
        {view === 'cart' && (
          <CartView
            cart={cart}
            onUpdateQuantity={updateCartQuantity}
            onPlaceOrder={placeOrder}
            wallet={wallet}
          />
        )}
        {view === 'orders' && <OrdersView orders={orders} />}
        {view === 'wallet' && <WalletView wallet={wallet} onDeposit={depositFunds} />}
        {view === 'profile' && <ProfileView user={currentUser!} />}
      </main>
    </div>
  );
};

// Login View
const LoginView = ({ onLogin, onSwitchToRegister }: any) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(email, password);
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md border-8 border-t-black border-l-green-600 border-r-red-600 border-b-black">
        <div className="text-center mb-8">
          <div className="bg-black text-white rounded-xl p-3 w-16 h-16 flex items-center justify-center mx-auto mb-4 shadow-lg border-4 border-green-600">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold text-black">Tuma Jirani</h1>
          <p className="text-gray-700 mt-2 font-medium">Community-Powered Delivery</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-black mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-800 rounded-lg focus:ring-2 focus:ring-green-600 focus:border-green-600"
              placeholder="your@email.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-black mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-800 rounded-lg focus:ring-2 focus:ring-green-600 focus:border-green-600"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-black text-white py-3 rounded-lg font-semibold hover:bg-gray-800 transition-all shadow-lg border-2 border-green-600"
          >
            Login
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-gray-700">
            Don't have an account?{' '}
            <button
              onClick={onSwitchToRegister}
              type="button"
              className="text-red-600 hover:text-red-700 font-bold"
            >
              Register
            </button>
          </p>
        </div>

        <div className="mt-6 p-4 bg-green-50 rounded-lg border-2 border-green-600">
          <p className="text-xs text-black font-medium">
            <strong>Demo:</strong> Enter any email and password to try the app
          </p>
        </div>

        <button
          type="button"
          onClick={() => onLogin('demo@tumajirani.com', 'demo123')}
          className="w-full mt-4 bg-red-600 text-white py-2 rounded-lg font-semibold hover:bg-red-700 transition-all shadow-lg"
        >
          Quick Demo Login
        </button>
      </div>
    </div>
  );
};

// Register View
const RegisterView = ({ onRegister, onSwitchToLogin }: any) => {
  const [formData, setFormData] = useState({
    email: '',
    full_name: '',
    phone: '',
    password: '',
    role: 'client'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onRegister(formData);
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md border-8 border-t-black border-l-green-600 border-r-red-600 border-b-black">
        <div className="text-center mb-8">
          <div className="bg-red-600 text-white rounded-xl p-3 w-16 h-16 flex items-center justify-center mx-auto mb-4 shadow-lg border-4 border-black">
            <Users className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold text-black">Join Tuma Jirani</h1>
          <p className="text-gray-700 mt-2 font-medium">Start ordering or earning today</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-black mb-2">Full Name</label>
            <input
              type="text"
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              className="w-full px-4 py-2 border-2 border-gray-800 rounded-lg focus:ring-2 focus:ring-green-600 focus:border-green-600"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-black mb-2">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-2 border-2 border-gray-800 rounded-lg focus:ring-2 focus:ring-green-600 focus:border-green-600"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-black mb-2">Phone</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-4 py-2 border-2 border-gray-800 rounded-lg focus:ring-2 focus:ring-green-600 focus:border-green-600"
              placeholder="+254700000000"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-black mb-2">I want to</label>
            <select
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              className="w-full px-4 py-2 border-2 border-gray-800 rounded-lg focus:ring-2 focus:ring-green-600 focus:border-green-600"
            >
              <option value="client">Order products (Client)</option>
              <option value="delivery">Deliver orders (Delivery Person)</option>
              <option value="shopkeeper">Sell products (Shopkeeper)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-black mb-2">Password</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-4 py-2 border-2 border-gray-800 rounded-lg focus:ring-2 focus:ring-green-600 focus:border-green-600"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition-all shadow-lg"
          >
            Create Account
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-gray-700">
            Already have an account?{' '}
            <button
              onClick={onSwitchToLogin}
              type="button"
              className="text-green-600 hover:text-green-700 font-bold"
            >
              Login
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

// Home View Component
const HomeView = ({ user, wallet, onNavigate }: any) => {
  return (
    <div className="space-y-6">
      <div className="bg-black text-white rounded-2xl p-8 shadow-2xl border-4 border-t-green-600 border-r-red-600 border-b-green-600 border-l-red-600">
        <h2 className="text-3xl font-bold mb-2">Karibu, {user.full_name}!</h2>
        <p className="text-green-400 font-medium">Order groceries and earn money by delivering to your neighbors</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-lg border-4 border-green-600">
          <div className="flex items-center justify-between mb-4">
            <Wallet className="w-8 h-8 text-green-600" />
            <span className="text-2xl font-bold text-black">KSH {wallet.balance.toFixed(2)}</span>
          </div>
          <p className="text-gray-700 text-sm mb-4 font-semibold">Wallet Balance</p>
          <button
            onClick={() => onNavigate('wallet')}
            className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition-all text-sm font-bold shadow-md"
          >
            Manage Wallet
          </button>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border-4 border-red-600">
          <div className="flex items-center justify-between mb-4">
            <Package className="w-8 h-8 text-red-600" />
            <span className="text-2xl font-bold text-black">0</span>
          </div>
          <p className="text-gray-700 text-sm mb-4 font-semibold">Active Orders</p>
          <button
            onClick={() => onNavigate('orders')}
            className="w-full bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition-all text-sm font-bold shadow-md"
          >
            View Orders
          </button>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border-4 border-black">
          <div className="flex items-center justify-between mb-4">
            <Star className="w-8 h-8 text-black" />
            <span className="text-2xl font-bold text-black">{user.rating}</span>
          </div>
          <p className="text-gray-700 text-sm mb-4 font-semibold">Your Rating</p>
          <button
            onClick={() => onNavigate('profile')}
            className="w-full bg-black text-white py-2 rounded-lg hover:bg-gray-800 transition-all text-sm font-bold shadow-md"
          >
            View Profile
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-lg border-4 border-black">
        <h3 className="text-xl font-bold mb-4 text-black">Quick Actions</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <button
            onClick={() => onNavigate('products')}
            className="flex items-center gap-4 p-4 border-4 border-green-600 rounded-xl hover:bg-green-50 transition-all shadow-md"
          >
            <div className="bg-green-600 p-3 rounded-lg shadow-lg">
              <ShoppingBag className="w-6 h-6 text-white" />
            </div>
            <div className="text-left">
              <h4 className="font-bold text-black">Browse Products</h4>
              <p className="text-sm text-gray-700">Find groceries near you</p>
            </div>
          </button>

          <button
            className="flex items-center gap-4 p-4 border-4 border-red-600 rounded-xl hover:bg-red-50 transition-all shadow-md"
          >
            <div className="bg-red-600 p-3 rounded-lg shadow-lg">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div className="text-left">
              <h4 className="font-bold text-black">Earn as Delivery</h4>
              <p className="text-sm text-gray-700">Deliver and earn money</p>
            </div>
          </button>
        </div>
      </div>

      <div className="bg-gradient-to-r from-green-100 via-white to-red-100 rounded-xl p-6 border-4 border-black shadow-lg">
        <div className="flex items-start gap-4">
          <Users className="w-8 h-8 text-black flex-shrink-0" />
          <div>
            <h3 className="font-bold text-black mb-2 text-lg">Community Impact</h3>
            <p className="text-sm text-gray-800 mb-3 font-medium">
              10% of every delivery fee goes toward funding libraries, hospitals, and wells in our community.
            </p>
            <div className="flex gap-4 text-xs">
              <div className="bg-white rounded-lg p-3 border-2 border-green-600 shadow">
                <div className="font-bold text-green-600 text-lg">47</div>
                <div className="text-black font-semibold">Libraries</div>
              </div>
              <div className="bg-white rounded-lg p-3 border-2 border-red-600 shadow">
                <div className="font-bold text-red-600 text-lg">123</div>
                <div className="text-black font-semibold">Wells</div>
              </div>
              <div className="bg-white rounded-lg p-3 border-2 border-black shadow">
                <div className="font-bold text-black text-lg">15.4K</div>
                <div className="text-black font-semibold">Families Helped</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Products View
const ProductsView = ({ products, onAddToCart, searchQuery, onSearchChange }: any) => {
  const filteredProducts = products.filter((p: Product) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex gap-4 items-center">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 w-5 h-5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search products..."
            className="w-full pl-10 pr-4 py-3 border-2 border-black rounded-lg focus:ring-2 focus:ring-green-600 focus:border-green-600 font-medium"
          />
        </div>
      </div>

      <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredProducts.map((product: Product) => (
          <div key={product.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all border-4 border-black">
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-40 object-cover"
            />
            <div className="p-4">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-bold text-black">{product.name}</h3>
                <span className="text-lg font-bold text-green-600">KSH {product.price}</span>
              </div>
              <p className="text-sm text-gray-700 mb-2 font-medium">{product.description}</p>
              <div className="flex items-center gap-2 text-xs text-gray-600 mb-3 font-semibold">
                <MapPin className="w-3 h-3 text-red-600" />
                <span>{product.shop_name} • {product.distance}km away</span>
              </div>
              <button
                onClick={() => onAddToCart(product)}
                className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition-all font-bold shadow-md"
              >
                Add to Cart
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-12">
          <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-700 font-semibold">No products found</p>
        </div>
      )}
    </div>
  );
};

// Cart View
const CartView = ({ cart, onUpdateQuantity, onPlaceOrder, wallet }: any) => {
  const subtotal = cart.reduce((sum: number, item: CartItem) => sum + item.product.price * item.quantity, 0);
  const avgDistance = cart.length > 0 ? cart.reduce((sum: number, item: CartItem) => sum + (item.product.distance || 1), 0) / cart.length : 0;
  const deliveryFee = calculateDeliveryFee(avgDistance);
  const platformFee = calculatePlatformFee(deliveryFee);
  const total = subtotal + deliveryFee;

  if (cart.length === 0) {
    return (
      <div className="text-center py-12">
        <ShoppingCart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-gray-900 mb-2">Your cart is empty</h3>
        <p className="text-gray-700 mb-6 font-medium">Add some products to get started!</p>
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-3 gap-6">
      <div className="md:col-span-2 space-y-4">
        <h2 className="text-2xl font-bold text-gray-900">Shopping Cart</h2>
        {cart.map((item: CartItem) => (
          <div key={item.product.id} className="bg-white rounded-xl p-4 shadow-lg flex items-center gap-4 border-4 border-green-700">
            <img
              src={item.product.image_url}
              alt={item.product.name}
              className="w-20 h-20 object-cover rounded-lg border-2 border-amber-700"
            />
            <div className="flex-1">
              <h3 className="font-bold text-black">{item.product.name}</h3>
              <p className="text-sm text-gray-700 font-medium">{item.product.shop_name}</p>
              <p className="text-green-600 font-bold">KSH {item.product.price}</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                className="w-8 h-8 bg-red-600 text-white rounded-lg flex items-center justify-center hover:bg-red-700 transition-all font-bold shadow-md"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-bold w-8 text-center text-black">{item.quantity}</span>
              <button
                onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                className="w-8 h-8 bg-green-600 text-white rounded-lg flex items-center justify-center hover:bg-green-700 transition-all font-bold shadow-md"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="text-right">
              <p className="font-bold text-black">KSH {(item.product.price * item.quantity).toFixed(2)}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="md:col-span-1">
        <div className="bg-white rounded-xl p-6 shadow-lg sticky top-24 border-4 border-black">
          <h3 className="text-xl font-bold mb-4 text-black">Order Summary</h3>
          <div className="space-y-3 mb-4">
            <div className="flex justify-between text-gray-700 font-semibold">
              <span>Subtotal</span>
              <span>KSH {subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-700 font-semibold">
              <span>Delivery Fee</span>
              <span>KSH {deliveryFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs text-gray-600 font-semibold">
              <span>Platform Fee (10%)</span>
              <span>KSH {platformFee.toFixed(2)}</span>
            </div>
            <div className="border-t-4 border-black pt-3 flex justify-between font-bold text-lg text-black">
              <span>Total</span>
              <span>KSH {total.toFixed(2)}</span>
            </div>
          </div>

          <div className="bg-green-50 border-4 border-green-600 rounded-lg p-3 mb-4">
            <div className="flex items-center gap-2 mb-1">
              <Wallet className="w-4 h-4 text-green-700" />
              <span className="text-sm font-bold text-black">Wallet Balance</span>
            </div>
            <p className="text-lg font-bold text-green-600">KSH {wallet.balance.toFixed(2)}</p>
          </div>

          {wallet.balance < total && (
            <div className="bg-red-50 border-4 border-red-600 rounded-lg p-3 mb-4 text-sm text-red-900 font-bold">
              Insufficient balance! Please top up your wallet.
            </div>
          )}

          <button
            onClick={onPlaceOrder}
            disabled={wallet.balance < total}
            className={`w-full py-3 rounded-lg font-bold transition-all shadow-lg ${
              wallet.balance >= total
                ? 'bg-green-600 text-white hover:bg-green-700'
                : 'bg-gray-400 text-gray-700 cursor-not-allowed'
            }`}
          >
            Place Order
          </button>

          <div className="mt-4 text-xs text-gray-700 space-y-1 font-semibold">
            <p>✓ Payment is instant and secure</p>
            <p>✓ Delivery person will be matched automatically</p>
            <p>✓ Track your order in real-time</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Orders View
const OrdersView = ({ orders }: any) => {
  const getStatusColor = (status: string) => {
    const colors: { [key: string]: string } = {
      'pending': 'bg-yellow-100 text-yellow-800 border-2 border-yellow-600',
      'shop_confirmed': 'bg-blue-100 text-blue-800 border-2 border-blue-600',
      'in_transit': 'bg-purple-100 text-purple-800 border-2 border-purple-600',
      'delivered': 'bg-green-100 text-green-800 border-2 border-green-600'
    };
    return colors[status] || 'bg-gray-100 text-gray-800 border-2 border-gray-600';
  };

  const getStatusText = (status: string) => {
    const texts: { [key: string]: string } = {
      'pending': 'Pending Shop Confirmation',
      'shop_confirmed': 'Finding Delivery Person',
      'in_transit': 'Out for Delivery',
      'delivered': 'Delivered'
    };
    return texts[status] || status;
  };

  if (orders.length === 0) {
    return (
      <div className="text-center py-12">
        <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-gray-900 mb-2">No orders yet</h3>
        <p className="text-gray-700 font-medium">Your orders will appear here</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">My Orders</h2>
      {orders.map((order: Order) => (
        <div key={order.id} className="bg-white rounded-xl shadow-lg overflow-hidden border-4 border-gray-800">
          <div className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-bold text-lg text-gray-900">Order #{order.order_number}</h3>
                <p className="text-sm text-gray-700 font-medium">
                  {new Date(order.created_at).toLocaleDateString()} at{' '}
                  {new Date(order.created_at).toLocaleTimeString()}
                </p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(order.status)}`}>
                {getStatusText(order.status)}
              </span>
            </div>

            <div className="space-y-2 mb-4">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between text-sm">
                  <span className="text-gray-800 font-semibold">
                    {item.quantity}x {item.product.name}
                  </span>
                  <span className="font-bold text-gray-900">
                    ${(item.product.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            {order.delivery_person && (
              <div className="bg-green-50 border-4 border-green-700 rounded-lg p-3 mb-4">
                <div className="flex items-center gap-3">
                  <div className="bg-green-700 rounded-full p-2">
                    <User className="w-4 h-4 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-green-900">
                      {order.delivery_person.full_name}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-green-800 font-semibold">
                      <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                      <span>{order.delivery_person.rating}</span>
                      <span>•</span>
                      <Phone className="w-3 h-3" />
                      <span>{order.delivery_person.phone}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t-2 border-gray-800">
              <div className="text-sm text-gray-700 font-semibold">
                <div>Subtotal: ${order.subtotal.toFixed(2)}</div>
                <div>Delivery: ${order.delivery_fee.toFixed(2)}</div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-green-700">
                  ${order.total_amount.toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

// Wallet View
const WalletView = ({ wallet, onDeposit }: any) => {
  const [depositAmount, setDepositAmount] = useState('');

  const handleDeposit = () => {
    const amount = parseFloat(depositAmount);
    if (amount > 0) {
      onDeposit(amount);
      setDepositAmount('');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold text-black">My Wallet</h2>

      <div className="bg-black text-white rounded-2xl p-8 shadow-2xl border-4 border-t-green-600 border-r-red-600 border-b-green-600 border-l-red-600">
        <div className="flex items-center gap-3 mb-4">
          <Wallet className="w-8 h-8" />
          <span className="text-lg font-bold">Available Balance</span>
        </div>
        <div className="text-5xl font-bold mb-6">KSH {wallet.balance.toFixed(2)}</div>
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div className="bg-white/20 rounded-lg p-3 backdrop-blur-sm">
            <div className="font-semibold">Locked</div>
            <div className="font-bold">KSH {wallet.locked_balance.toFixed(2)}</div>
          </div>
          <div className="bg-white/20 rounded-lg p-3 backdrop-blur-sm">
            <div className="font-semibold">Earned</div>
            <div className="font-bold">KSH {wallet.total_earned.toFixed(2)}</div>
          </div>
          <div className="bg-white/20 rounded-lg p-3 backdrop-blur-sm">
            <div className="font-semibold">Spent</div>
            <div className="font-bold">KSH {wallet.total_spent.toFixed(2)}</div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-lg border-4 border-green-600">
        <h3 className="text-xl font-bold mb-4 text-black">Add Funds</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-black mb-2">Amount (KSH)</label>
            <input
              type="number"
              value={depositAmount}
              onChange={(e) => setDepositAmount(e.target.value)}
              placeholder="0.00"
              className="w-full px-4 py-3 border-2 border-black rounded-lg focus:ring-2 focus:ring-green-600 focus:border-green-600 font-semibold"
            />
          </div>

          <div className="grid grid-cols-4 gap-2">
            {[1000, 2500, 5000, 10000].map(amount => (
              <button
                key={amount}
                onClick={() => setDepositAmount(amount.toString())}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg font-bold transition-all border-2 border-black"
              >
                {amount}
              </button>
            ))}
          </div>

          <button
            onClick={handleDeposit}
            disabled={!depositAmount || parseFloat(depositAmount) <= 0}
            className="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 transition-all shadow-lg disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            Add Funds
          </button>

          <div className="bg-green-50 border-4 border-green-600 rounded-lg p-4">
            <p className="text-sm text-black font-bold">
              <strong>Payment Methods:</strong> M-Pesa, Credit Card, Debit Card, Bank Transfer
            </p>
            <p className="text-xs text-gray-700 mt-2 font-medium">
              All transactions are encrypted and secure. Your funds are protected.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-lg border-4 border-red-600">
        <h3 className="text-xl font-bold mb-4 text-black">How It Works</h3>
        <div className="space-y-3 text-sm text-black">
          <div className="flex gap-3">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
            <p className="font-semibold">Add funds to your wallet using any payment method</p>
          </div>
          <div className="flex gap-3">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
            <p className="font-semibold">When you place an order, funds are locked until delivery</p>
          </div>
          <div className="flex gap-3">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
            <p className="font-semibold">Shop gets paid when they confirm, delivery person when complete</p>
          </div>
          <div className="flex gap-3">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
            <p className="font-semibold">10% platform fee goes to community development projects</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Profile View
const ProfileView = ({ user }: any) => {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">My Profile</h2>

      <div className="bg-white rounded-xl p-6 shadow-lg border-4 border-green-700">
        <div className="flex items-center gap-4 mb-6">
          <div className="bg-green-700 rounded-full p-4">
            <User className="w-12 h-12 text-white" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-gray-900">{user.full_name}</h3>
            <div className="flex items-center gap-2 text-yellow-600">
              <Star className="w-4 h-4 fill-current" />
              <span className="font-bold">{user.rating}</span>
              <span className="text-gray-700 text-sm font-semibold">rating</span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border-2 border-gray-300">
            <Mail className="w-5 h-5 text-gray-700" />
            <div>
              <div className="text-xs text-gray-600 font-semibold">Email</div>
              <div className="font-bold text-gray-900">{user.email}</div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border-2 border-gray-300">
            <Phone className="w-5 h-5 text-gray-700" />
            <div>
              <div className="text-xs text-gray-600 font-semibold">Phone</div>
              <div className="font-bold text-gray-900">{user.phone}</div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border-2 border-gray-300">
            <User className="w-5 h-5 text-gray-700" />
            <div>
              <div className="text-xs text-gray-600 font-semibold">Role</div>
              <div className="font-bold text-gray-900 capitalize">{user.role}</div>
            </div>
          </div>

          {user.latitude && user.longitude && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border-2 border-gray-300">
              <MapPin className="w-5 h-5 text-gray-700" />
              <div>
                <div className="text-xs text-gray-600 font-semibold">Location</div>
                <div className="font-bold text-gray-900">
                  {user.latitude.toFixed(4)}, {user.longitude.toFixed(4)}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-lg border-4 border-amber-700">
        <h3 className="text-xl font-bold mb-4 text-gray-900">Account Features</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border-2 border-green-600">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-700" />
              <span className="font-bold text-gray-900">Verified Account</span>
            </div>
          </div>
          <div className="flex items-center justify-between p-3 bg-amber-50 rounded-lg border-2 border-amber-600">
            <div className="flex items-center gap-3">
              <Heart className="w-5 h-5 text-red-700" />
              <span className="font-bold text-gray-900">Favorite System Enabled</span>
            </div>
          </div>
          <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border-2 border-red-600">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-red-700" />
              <span className="font-bold text-gray-900">Real-Time Notifications</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-red-100 via-amber-100 to-green-100 rounded-xl p-6 border-4 border-red-700 shadow-lg">
        <h3 className="font-bold text-gray-900 mb-2 text-lg">Community Contributor</h3>
        <p className="text-sm text-gray-800 font-medium">
          Every order you place contributes to building libraries, hospitals, and wells in our community. 
          Together, we're making a difference!
        </p>
      </div>
    </div>
  );
};

export default TumaJiraniApp;