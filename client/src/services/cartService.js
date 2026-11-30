
import api from "./index";

export const getCartService = async (customerId) => {
  const response = await api.get(`/cart/${customerId}`);
  return response.data.data.items || [];
};

export const addToCartService = async (data, customerId) => {
  const response = await api.post("/cart/add", {
    customerId,
    bookId: data.id,
    quantity: data.quantity || 1
  });

  return response.data.data.items || [];
};

export const updateCartItemService = async (itemId, quantity, customerId) => {
  const response = await api.put(`/cart/items/${itemId}`, {
    customerId,
    quantity
  });

  return response.data.data.items || [];
};

export const removeFromCartService = async (itemId, customerId) => {
  const response = await api.delete(`/cart/items/${itemId}`, {
    data: { customerId }
  });

  return response.data.data.items || [];
};

