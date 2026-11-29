
import { api } from "../services";
import axios from "axios";
export const getCartService = async () => { 
    try {
        const response = await api.get('/cart');
        if (response.data.success) {
            return response.data.data.items || []; // Return the array of cart items
        }
        console.error("Failed to fetch cart:", response.data.message);
        return [];
    } catch (e) {
        console.error("Error fetching cart:", e);
        throw e; // Re-throw to let the calling code handle it
    }
};

export const addToCartService = async (data) => {
    try {
        const response = await api.post('/cart/add', {
            book_id: data.id, // Assuming your frontend passes book details as 'data'
            quantity: data.quantity || 1
        });
        
        if (response.data.success) {
            return {
                ...response.data.data,
                id: response.data.data.book_id, // Map to frontend expected format
                title: response.data.data.title,
                price: response.data.data.price,
                qty: response.data.data.quantity,
                image: response.data.data.image
            };
        }
        console.error("Failed to add to cart:", response.data.message);
        throw new Error(response.data.message || 'Failed to add to cart');
    } catch (e) {
        console.error("Error adding to cart:", e);
        throw e; // Re-throw to let the calling code handle it
    }
};

export async function updateCartItemService(itemId, data, token) {
  try {
    const response = await axios.put(
      `http://localhost:3000/api/cart/items/${itemId}`,
      data,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error updating cart item:", error);
    throw error;
  }
}


export const removeFromCartService = async (id) => {
    try {
        const response = await api.delete(`/cart/items/${id}`);
        if (response.data.success) {
            return { id };
        }
        throw new Error(response.data.message || 'Failed to remove from cart');
    } catch (e) {
        console.error("Error removing from cart:", e);
        throw e;
    }
};