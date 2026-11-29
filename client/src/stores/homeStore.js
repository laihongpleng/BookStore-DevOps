
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { fetchProducts, fetchProductsByCategory } from "../services/homeService";


export const getProductAction = createAsyncThunk('home/getProduct', async () => {
    const data = await fetchProducts();
    return data;
});

export const getProductsByCategoryAction = createAsyncThunk(
    'home/getProductsByCategory',
    async (categoryId) => {
        const data = await fetchProductsByCategory(categoryId);
        return data;
    }
);

const homeStore = createSlice({
    name: 'homeData',
    initialState: {
        categories: [],
        products: [],
        status: 'idle',
        error: null
    },
    extraReducers: (builder) => {
        builder
            // .addCase(getCategoryAction.fulfilled, (state, action) => {
            //     state.categories = action.payload;
            // })
            .addCase(getProductAction.fulfilled, (state, action) => {
                state.products = action.payload;
            })
            .addCase(getProductsByCategoryAction.fulfilled, (state, action) => {
                state.products = action.payload;
            });
    }
});

export default homeStore;
