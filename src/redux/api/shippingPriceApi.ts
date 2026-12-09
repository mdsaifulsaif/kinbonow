import { baseApi } from "./baseApi";

// ✅ শুধু local shipping config (tier + rider commission)
const shippingPriceApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllShippingConfigs: builder.query({
      query: () => ({
        url: "/shipping/admin/all",
        method: "GET",
      }),
      providesTags: ["Shipping"],
    }),

    updateShippingConfig: builder.mutation({
      query: (data: {
        type: "local";
        tiers: { min: number; max: number; charge: number }[];
        riderCommission?: number;
      }) => ({
        url: "/shipping/admin/update",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Shipping"],
    }),
  }),
});

export const { useGetAllShippingConfigsQuery, useUpdateShippingConfigMutation } =
  shippingPriceApi;
