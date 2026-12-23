import { configureStore } from '@reduxjs/toolkit';
import { baseApi } from './api/baseApi';

// dashboard এর সব data RTK Query দিয়ে আসে, আলাদা slice লাগে না
export const store = configureStore({
    reducer: {
        [baseApi.reducerPath]: baseApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: false,
        }).concat(baseApi.middleware),
    devTools: process.env.NODE_ENV !== 'production',
});
