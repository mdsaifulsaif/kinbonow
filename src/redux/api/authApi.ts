import { baseApi } from "./baseApi";

// Admin: order বানানোর সময় customer খোঁজা
export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    searchUsers: builder.query({
      query: (searchQuery: string) => ({
        url: `/auth/search?query=${encodeURIComponent(searchQuery)}`,
        method: "GET",
      }),
      keepUnusedDataFor: 5,
    }),
  }),
});

export const { useSearchUsersQuery } = authApi;
