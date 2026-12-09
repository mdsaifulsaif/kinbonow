import { baseApi } from "./baseApi";

// ✅ শুধু local delivery — nationwide/courier সরিয়ে দেওয়া হয়েছে
interface ShippingPreviewResponse {
  success: boolean;
  data: {
    shippingCharge: number;
    isFirstOrder: boolean;
  };
}

interface ShippingPreviewArgs {
  subtotal: number;
}

export const shippingApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getShippingPreview: builder.query<ShippingPreviewResponse, ShippingPreviewArgs>({
      query: ({ subtotal }) => `/shipping/preview?subtotal=${subtotal}`,
      providesTags: ["Shipping"],
    }),
  }),
});

export const { useGetShippingPreviewQuery } = shippingApi;
