import type { CartItem } from "@/context/CartContext";

export interface ShippingAddress {
  details: string;
  phone: string;
  city: string;
}

export interface CreateCashOrderInput {
  token: string;
  cartId: string;
  shippingAddress: ShippingAddress;
}

export interface CheckoutOrderSnapshot {
  items: CartItem[];
  count: number;
  total: number;
}

export interface OrderProduct {
  _id: string;
  title: string;
  imageCover: string;
  // Nested shapes were not part of the verified response contract.
  category: unknown;
  brand: unknown;
  ratingsAverage: number;
  ratingsQuantity: number;
}

export interface UserOrderItem {
  _id: string;
  count: number;
  price: number;
  product: OrderProduct;
}

export interface UserOrder {
  _id: string;
  shippingAddress: ShippingAddress;
  taxPrice: number;
  shippingPrice: number;
  totalOrderPrice: number;
  paymentMethodType: string;
  isPaid: boolean;
  isDelivered: boolean;
  // Not rendered until its nested shape is verified.
  user: unknown;
  cartItems: UserOrderItem[];
  createdAt: string;
  updatedAt: string;
}
