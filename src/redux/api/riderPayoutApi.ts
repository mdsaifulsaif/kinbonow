import { baseApi } from "./baseApi";

// ✅ Admin: rider payout (approve / paid / reject) + COD নগদ হিসাব
const riderPayoutApi = baseApi.injectEndpoints({
  endpoints: (builder: any) => ({
    getAllPayoutRequests: builder.query({
      query: (params: any = {}) => ({ url: "/rider-payout/admin/all", params }),
      providesTags: ["Payout"],
    }),

    approvePayout: builder.mutation({
      query: (payoutId: string) => ({
        url: `/rider-payout/admin/${payoutId}/approve`,
        method: "PATCH",
      }),
      invalidatesTags: ["Payout"],
    }),

    markPayoutAsPaid: builder.mutation({
      query: ({ payoutId, transactionRef }: { payoutId: string; transactionRef?: string }) => ({
        url: `/rider-payout/admin/${payoutId}/paid`,
        method: "PATCH",
        body: { transactionRef },
      }),
      invalidatesTags: ["Payout"],
    }),

    rejectPayout: builder.mutation({
      query: ({ payoutId, reason }: { payoutId: string; reason: string }) => ({
        url: `/rider-payout/admin/${payoutId}/reject`,
        method: "PATCH",
        body: { reason },
      }),
      invalidatesTags: ["Payout"],
    }),

    getRiderCashSummary: builder.query({
      query: (params: any = {}) => ({ url: "/rider-payout/admin/cash-summary", params }),
      providesTags: ["Payout"],
    }),

    recordRiderCashDeposit: builder.mutation({
      query: ({ riderId, amount, note }: { riderId: string; amount: number; note?: string }) => ({
        url: `/rider-payout/admin/riders/${riderId}/cash-deposit`,
        method: "POST",
        body: { amount, note },
      }),
      invalidatesTags: ["Payout"],
    }),

    getRiderLedger: builder.query({
      query: ({ riderId, ...params }: any) => ({
        url: `/rider-payout/admin/riders/${riderId}/ledger`,
        params,
      }),
      providesTags: ["Payout"],
    }),
  }),
});

export const {
  useGetAllPayoutRequestsQuery,
  useApprovePayoutMutation,
  useMarkPayoutAsPaidMutation,
  useRejectPayoutMutation,
  useGetRiderCashSummaryQuery,
  useRecordRiderCashDepositMutation,
  useGetRiderLedgerQuery,
} = riderPayoutApi;
