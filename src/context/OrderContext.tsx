import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { Order } from '../types';
import { getLocalOrders, getUserOrders } from '../services/orderService';
import { useAuth } from './AuthContext';

interface OrderContextType {
  orders: Order[];
  refreshOrders: () => void;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export const OrderProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const { token, isAuthenticated } = useAuth();

  const refreshOrders = async () => {
    if (isAuthenticated && token) {
      const remoteOrders = await getUserOrders(token);
      
      const mappedOrders = remoteOrders.map((ro: any) => ({
        orderId: ro.order_number,
        customer: { name: '', phone: '', email: '' }, 
        items: (ro.items || []).map((item: any) => ({
          id: item.id,
          productId: item.product_id,
          product: { name: item.product_name, images: [item.image_url], price: item.unit_price },
          quantity: item.quantity
        })),
        deliveryAddress: '',
        deliveryLocation: null,
        distanceKm: 0,
        deliveryMethod: 'store_delivery',
        deliveryFee: ro.delivery_fee,
        paymentMethod: ro.payment_method,
        paymentStatus: ro.payment_status,
        orderStatus: ro.order_status,
        subtotal: ro.subtotal,
        total: ro.total_amount,
        createdAt: ro.created_at,
        estimatedDelivery: ro.delivery_date ? new Date(ro.delivery_date).toLocaleDateString() : 'Pending Confirmation',
        notes: ''
      }));
      setOrders(mappedOrders);
    } else {
      setOrders(getLocalOrders());
    }
  };

  useEffect(() => {
    refreshOrders();
  }, [isAuthenticated, token]);

  return (
    <OrderContext.Provider value={{ orders, refreshOrders }}>
      {children}
    </OrderContext.Provider>
  );
};

export const useOrders = () => {
  const context = useContext(OrderContext);
  if (context === undefined) {
    throw new Error('useOrders must be used within an OrderProvider');
  }
  return context;
};
