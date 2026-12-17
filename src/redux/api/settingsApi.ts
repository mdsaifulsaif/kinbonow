import { baseApi } from "./baseApi";

export interface IStoreSettings {
  siteName: string;
  tagline: string;
  logo: string;
  favicon: string;
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  serviceHours: string;
  announcement: string;
  socialLinks: { facebook: string; instagram: string; youtube: string; tiktok: string };
}

export interface IOfferPopup {
  isActive: boolean;
  image: string;
  link: string;
  title: string;
  startsAt: string | null;
  endsAt: string | null;
}

// দোকানের সাধারণ তথ্য — site এর header, footer, contact page এ দেখায়
const settingsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getStoreSettings: builder.query<{ data: IStoreSettings }, void>({
      query: () => ({ url: "/settings", method: "GET" }),
      providesTags: ["StoreSetting"],
    }),
    updateStoreSettings: builder.mutation<{ data: IStoreSettings }, FormData>({
      query: (body) => ({ url: "/settings/update", method: "PATCH", body }),
      invalidatesTags: ["StoreSetting"],
    }),
    // প্রথমবার site এ এলে offer popup
    getOfferPopup: builder.query<{ data: IOfferPopup }, void>({
      query: () => ({ url: "/settings/popup/admin", method: "GET" }),
      providesTags: ["StoreSetting"],
    }),
    updateOfferPopup: builder.mutation<{ data: IOfferPopup }, FormData>({
      query: (body) => ({ url: "/settings/popup", method: "PATCH", body }),
      invalidatesTags: ["StoreSetting"],
    }),
  }),
});

export const {
  useGetStoreSettingsQuery,
  useUpdateStoreSettingsMutation,
  useGetOfferPopupQuery,
  useUpdateOfferPopupMutation,
} = settingsApi;
