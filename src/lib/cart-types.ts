export type CartItem = {
  productId: number;
  name: string;
  slug: string;
  price: number;
  imageUrl: string;
  weightOrVolume: string;
  quantity: number;
  stockQuantity: number;
};

export const CART_STORAGE_KEY = "sarmad-cart-v1";
export const LAST_ORDER_STORAGE_KEY = "sarmad-last-order";

export type PlacedOrderSummary = {
  order_number: string;
  customer_name: string;
  phone: string;
  city: string;
  address: string;
  subtotal: number;
  delivery_fee: number;
  total_amount: number;
  status: string;
  payment_method: string;
  items: {
    name: string;
    quantity: number;
    unit_price: number;
  }[];
};
