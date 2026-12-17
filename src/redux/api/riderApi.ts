import { baseApi } from "./baseApi";

const riderApi = baseApi.injectEndpoints({
  endpoints: (builder: any) => ({
    // ==================== RIDER APPLICATION ====================

    getAllApplications: builder.query({
      query: (args: any = {}) => ({
        url: "/rider/admin/applications/all",
        method: "GET",
        params: args,
      }),
      providesTags: ["RiderApplication"],
    }),

    approveApplication: builder.mutation({
      query: (args: { id: string; assignedAreas: string[] }) => ({
        url: `/rider/admin/${args.id}/approve`,
        method: "PATCH",
        body: { assignedAreas: args.assignedAreas },
      }),
      invalidatesTags: ["RiderApplication", "Rider"],
    }),

    rejectApplication: builder.mutation({
      query: (args: { id: string; reason: string }) => ({
        url: `/rider/admin/${args.id}/reject`,
        method: "PATCH",
        body: { reason: args.reason },
      }),
      invalidatesTags: ["RiderApplication"],
    }),

    // endpoints: (builder) => ({ ... existing ones ... })

    assignRider: builder.mutation({
      query: ({ id, riderID }: { id: string; riderID: string | null }) => ({
        url: `/order/admin/${id}/assign-rider`,
        method: "PATCH",
        body: { riderID },
      }),
      invalidatesTags: ["Order"],
    }),

    

    // ==================== RIDER MANAGEMENT ====================

    getAllRiders: builder.query({
      query: (args: any = {}) => ({
        // url: "/rider/admin/rider/all",
        url: "/rider/admin/rider/all",
        method: "GET",
        params: args,
      }),
      providesTags: ["Rider"],
    }),

    updateAssignedAreas: builder.mutation({
      query: ({ id, data }: { id: string; data: any }) => ({
        url: `/rider/admin/${id}/areas`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["Rider"],
    }),

    toggleActiveStatus: builder.mutation({
      query: ({ id, isActive }: { id: string; isActive: boolean }) => ({
        url: `/rider/admin/${id}/active-status`,
        method: "PATCH",
        body: { isActive },
      }),
      invalidatesTags: ["Rider"],
    }),
  }),
});

export const {
  useGetAllApplicationsQuery,
  useApproveApplicationMutation,
  useRejectApplicationMutation,
    useAssignRiderMutation,

  useGetAllRidersQuery,
  useUpdateAssignedAreasMutation,
  useToggleActiveStatusMutation,
} = riderApi;
