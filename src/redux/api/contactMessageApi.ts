import { baseApi } from "./baseApi";

export type ContactStatus = "new" | "read" | "replied";

export interface IContactMessage {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  status: ContactStatus;
  createdAt: string;
}

export const contactMessageApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getContactMessages: builder.query<
      { data: IContactMessage[]; meta: { page: number; limit: number; total: number; unread: number } },
      { status?: ContactStatus | ""; page?: number }
    >({
      query: (params) => ({ url: "/contact-messages", params: { limit: 20, ...params, status: params.status || undefined } }),
      providesTags: ["ContactMessages"],
    }),
    updateContactMessage: builder.mutation<unknown, { id: string; status: ContactStatus }>({
      query: ({ id, status }) => ({ url: `/contact-messages/${id}`, method: "PATCH", body: { status } }),
      invalidatesTags: ["ContactMessages"],
    }),
    deleteContactMessage: builder.mutation<unknown, string>({
      query: (id) => ({ url: `/contact-messages/${id}`, method: "DELETE" }),
      invalidatesTags: ["ContactMessages"],
    }),
  }),
});

export const { useGetContactMessagesQuery, useUpdateContactMessageMutation, useDeleteContactMessageMutation } = contactMessageApi;
