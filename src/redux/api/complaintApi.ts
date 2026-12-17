import { baseApi } from "./baseApi";

export const complaintApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        // সব কমপ্লেইন (পেজিনেশন + ফিল্টার)
        getAllComplaints: builder.query({
            query: (params) => ({
                url: '/complaints',
                method: 'GET',
                params,
            }),
            providesTags: ['Complaints'],
        }),

        // অ্যাডমিন আপডেট (স্ট্যাটাস + রেসপন্স)
        updateComplaint: builder.mutation({
            query: ({ id, ...payload }) => ({
                url: `/complaints/${id}`,
                method: 'PATCH',
                body: payload,
            }),
            invalidatesTags: ['Complaints'],
        }),

        // ডিলিট
        deleteComplaint: builder.mutation({
            query: (id) => ({
                url: `/complaints/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Complaints'],
        }),
    }),
});

export const {
    useGetAllComplaintsQuery,
    useUpdateComplaintMutation,
    useDeleteComplaintMutation,
} = complaintApi;