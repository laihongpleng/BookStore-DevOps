
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  addToCartService,
  getCartService,
  updateCartItemService,
  removeFromCartService
} from "../services/cartService";

function getCustomerId() {
  const savedUser = localStorage.getItem("user");

  if (!savedUser) {
    throw new Error("Please log in before using your cart.");
  }

  const user = JSON.parse(savedUser);

  if (!user.id) {
    throw new Error("User ID not found. Please log in again.");
  }

  return user.id;
}

export const getCartItemsAction = createAsyncThunk(
  "cart/getCartItems",
  async () => {
    const customerId = getCustomerId();
    return await getCartService(customerId);
  }
);

export const addToCartAction = createAsyncThunk(
  "cart/addToCart",
  async (item) => {
    const customerId = getCustomerId();
    return await addToCartService(item, customerId);
  }
);

export const updateCartItemAction = createAsyncThunk(
  "cart/updateCartItem",
  async ({ id, qty }) => {
    const customerId = getCustomerId();
    return await updateCartItemService(id, qty, customerId);
  }
);

export const removeFromCartAction = createAsyncThunk(
  "cart/removeFromCart",
  async (id) => {
    const customerId = getCustomerId();
    return await removeFromCartService(id, customerId);
  }
);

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

      .addCase(addToCartAction.pending, (state) => {
        state.status = "pending";
      })
      .addCase(addToCartAction.rejected, (state) => {
        state.status = "failed";
      })
      .addCase(addToCartAction.fulfilled, (state, action) => {
        state.cartItems = action.payload || [];
        state.status = "success";
      })

      .addCase(updateCartItemAction.pending, (state) => {
        state.status = "pending";
      })
      .addCase(updateCartItemAction.rejected, (state) => {
        state.status = "failed";
      })
      .addCase(updateCartItemAction.fulfilled, (state, action) => {
        state.cartItems = action.payload || [];
        state.status = "success";
      })

      .addCase(removeFromCartAction.pending, (state) => {
        state.status = "pending";
      })
      .addCase(removeFromCartAction.rejected, (state) => {
        state.status = "failed";
      })
      .addCase(removeFromCartAction.fulfilled, (state, action) => {
        state.cartItems = action.payload || [];
        state.status = "success";
      });
  },
});

export const { resetCartStatus, clearCart } = cartStore.actions;

export default cartStore;
