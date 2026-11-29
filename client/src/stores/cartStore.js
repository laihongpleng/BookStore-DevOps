import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  addToCartService,
  getCartService,
  updateCartItemService,
  removeFromCartService
} from "../services/cartService";

// Thunks

export const getCartItemsAction = createAsyncThunk("cart/getCartItems", async () => {
  const data = await getCartService(); // [{ id, title, quantity }]
  return data;
});

export const addToCartAction = createAsyncThunk("cart/addToCart", async (item) => {
  const res = await addToCartService(item); // returns formatted item
  return res;
});

export const updateCartItemAction = createAsyncThunk("cart/updateCartItem", async ({ id, qty }) => {
  const res = await updateCartItemService(id, qty); // returns updated item from backend
  return { id, qty }; // Keep it simple for reducer logic
});

export const removeFromCartAction = createAsyncThunk("cart/removeFromCart", async (id) => {
  await removeFromCartService(id); // API deletes item
  return id; // return the ID to update Redux state
});

// Slice

const cartStore = createSlice({
  name: "carts",
  initialState: {
    cartItems: [],
    status: "",
  },
  reducers: {
    resetCartStatus: (state) => {
      state.status = "";
    },
    clearCart: (state) => {
      state.cartItems = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // GET
      .addCase(getCartItemsAction.pending, (state) => {
        state.status = "pending";
      })
      .addCase(getCartItemsAction.rejected, (state) => {
        state.status = "failed";
      })
      .addCase(getCartItemsAction.fulfilled, (state, action) => {
        state.cartItems = action.payload || [];
        state.status = "success";
      })

      // ADD
      .addCase(addToCartAction.pending, (state) => {
        state.status = "pending";
      })
      .addCase(addToCartAction.rejected, (state) => {
        state.status = "failed";
      })
      .addCase(addToCartAction.fulfilled, (state, action) => {
        const newItem = action.payload;
        const existingItem = state.cartItems.find(item => item.id === newItem.id);
        if (existingItem) {
          existingItem.quantity += newItem.quantity || 1;
        } else {
          state.cartItems.push({ ...newItem, quantity: newItem.quantity || 1 });
        }
        state.status = "success";
      })

      // ✅ UPDATE
      .addCase(updateCartItemAction.pending, (state) => {
        state.status = "pending";
      })
      .addCase(updateCartItemAction.rejected, (state) => {
        state.status = "failed";
      })
      .addCase(updateCartItemAction.fulfilled, (state, action) => {
        const { id, qty } = action.payload;
        const item = state.cartItems.find(item => item.id === id);
        if (item) {
          item.quantity = qty;
        }
        state.status = "success";
      })

      // ✅ REMOVE
      .addCase(removeFromCartAction.pending, (state) => {
        state.status = "pending";
      })
      .addCase(removeFromCartAction.rejected, (state) => {
        state.status = "failed";
      })
      .addCase(removeFromCartAction.fulfilled, (state, action) => {
        const id = action.payload;
        state.cartItems = state.cartItems.filter(item => item.id !== id);
        state.status = "success";
      });
  },
});

// Exports
export const { resetCartStatus,clearCart } = cartStore.actions;
export default cartStore;

