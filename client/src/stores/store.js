import { configureStore } from "@reduxjs/toolkit";

import homeStore from "./homeStore.js";
import cartStore from "./cartStore.js";

export const storeData = configureStore({
  reducer: {
    homedata: homeStore.reducer,
    carts: cartStore.reducer,
   
  },
});

