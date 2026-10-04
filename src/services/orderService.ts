import { Order, CartItem } from '../types';

const ORDERS_KEY = 'hansi_cakes_orders';

const API_URL = 'http://127.0.0.1:8787/api';

export const saveOrder = async (orderData: Omit<Order, 'orderId' | 'createdAt' | 'orderStatus'>): Promise<Order> => {
  try {
    const payload = {
      user_id: (orderData as any).userId || 'guest',
      subtotal: orderData.subtotal, 
      delivery_fee: typeof orderData.deliveryFee === 'number' ? orderData.deliveryFee : 0,
      total_amount: typeof orderData.total === 'number' ? orderData.total : orderData.subtotal,
      payment_method: orderData.paymentMethod,
      delivery_date: (orderData as any).deliveryDate || new Date().toISOString(),
      items: orderData.items.map(item => ({
        product_id: item.product.id,
        quantity: item.quantity,
        unit_price: item.product.price
      }))
    };

    const response = await fetch(`${API_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (response.ok) {
      const result = await response.json();
      
      const newOrder: Order = {
        ...orderData,
        orderId: result.orderNumber || `HC-${Date.now()}`,
        createdAt: new Date().toISOString(),
        orderStatus: 'ORDER RECEIVED'
      };
      
      // Still saving locally so user can view past orders without auth
      const existingOrders = getLocalOrders();
      existingOrders.push(newOrder);
      localStorage.setItem(ORDERS_KEY, JSON.stringify(existingOrders));

      return newOrder;
    }
  } catch (error) {
    console.error('Failed to save order to API, falling back to local storage', error);
  }

  // Fallback to local storage only
  return new Promise((resolve) => {
    setTimeout(() => {
      // Generate Order ID like HC-20260928-0001
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      const orderId = `HC-${dateStr}-${randomNum}`;

      const newOrder: Order = {
        ...orderData,
        orderId,
        createdAt: new Date().toISOString(),
        orderStatus: 'ORDER RECEIVED'
      };

      const existingOrders = getLocalOrders();
      existingOrders.push(newOrder);
      localStorage.setItem(ORDERS_KEY, JSON.stringify(existingOrders));

      resolve(newOrder);
    }, 800);
  });
};

export const getLocalOrders = (): Order[] => {
  const data = localStorage.getItem(ORDERS_KEY);
  return data ? JSON.parse(data) : [];
};

export const getOrderById = async (orderId: string): Promise<Order | undefined> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const orders = getLocalOrders();
      resolve(orders.find(o => o.orderId === orderId));
    }, 500);
  });
};

export const getUserOrders = async (token: string) => {
  try {
    const response = await fetch(`${API_URL}/user/orders`, {
      method: 'GET',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    if (response.ok) {
      return await response.json();
    }
    return [];
  } catch (error) {
    console.error('Failed to fetch user orders', error);
    return [];
  }
};
