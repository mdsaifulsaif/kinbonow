import { baseApi } from "./baseApi";

export const orderApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminOrders: builder.query({
      query: (params) => {
        const {
          page = 1,
          limit = 10,
          status,
          search,
          deliveryType,
        } = params || {};

        let url = `/order/admin/all?page=${page}&limit=${limit}`;

        if (status && status !== "all") {
          url += `&status=${status}`;
        }
        if (search) {
          url += `&search=${search}`;
        }
        if (deliveryType) {
          url += `&deliveryType=${deliveryType}`;
        }

        return {
          url: url,
          method: "GET",
        };
      },
      providesTags: ["Orders"],
    }),

    getAdminOrderById: builder.query({
      query: (id) => ({
        url: `/order/admin/details/${id}`,
        method: "GET",
      }),
      providesTags: ["Orders"],
    }),

    updateOrderStatus: builder.mutation({
      query: ({ id, status }) => ({
        url: `/order/admin/status/${id}`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["Orders"],
    }),

    updatePaymentStatus: builder.mutation({
      query: ({ id, paymentStatus }) => ({
        url: `/order/admin/${id}/payment`,
        method: "PATCH",
        body: { paymentStatus },
      }),
      invalidatesTags: ["Orders"],
    }),

    addAdminNote: builder.mutation({
      query: ({ id, note }) => ({
        url: `/order/admin/${id}/note`,
        method: "PATCH",
        body: { note },
      }),
      invalidatesTags: ["Orders"],
    }),

    // Admin: order edit (allowed status থাকলে)
    editOrderAdmin: builder.mutation({
      query: ({ id, payload }: { id: string; payload: any }) => ({
        url: `/order/admin/edit/${id}`,
        method: "PATCH",
        body: payload,
      }),
      invalidatesTags: ["Orders"],
    }),
    createOrderAdmin: builder.mutation({
      query: (payload: any) => ({
        url: "/order/admin/create",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Orders"],
    }),
  }),
});

export const {
  useGetAdminOrdersQuery,
  useGetAdminOrderByIdQuery,
  useUpdateOrderStatusMutation,
  useUpdatePaymentStatusMutation,
  useAddAdminNoteMutation,
  useCreateOrderAdminMutation,

  useEditOrderAdminMutation,
} = orderApi;
