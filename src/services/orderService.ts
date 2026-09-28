import { Order, CartItem } from '../types';

const ORDERS_KEY = 'hansi_cakes_orders';

export const saveOrder = async (orderData: Omit<Order, 'orderId' | 'createdAt' | 'orderStatus'>): Promise<Order> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      // Generate Order ID like HC-20260928-0001
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      const orderId = `HC-\${dateStr}-\${randomNum}`;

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
