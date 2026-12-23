import { baseApi } from "./baseApi";

// backend এর themeSetting.model.ts এর সাথে মিলিয়ে রাখা
export const THEME_DEFAULTS = {
  primaryColor: "#1F4D3A",
  accentColor: "#9A3F1B",
  backgroundColor: "#FFFFFF",
  surfaceColor: "#F6F3EC",
  textPrimary: "#17261E",
  textSecondary: "#3E4A41",
  fontFamily: "Plus Jakarta Sans",
};

export const THEME_FONTS = [
  "Plus Jakarta Sans",
  "Poppins",
  "Inter",
  "DM Sans",
  "Manrope",
  "Hind Siliguri",
  "Noto Sans Bengali",
];

export type IThemeConfig = typeof THEME_DEFAULTS;
export type ThemeColorKey = Exclude<keyof IThemeConfig, "fontFamily">;

export const themeApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getThemeSettings: builder.query<{ success: boolean; data: IThemeConfig }, void>({
      query: () => ({ url: "/settings/theme", method: "GET" }),
      providesTags: ["ThemeSetting"],
    }),

    updateThemeSettings: builder.mutation<
      { success: boolean; message: string; data: IThemeConfig },
      IThemeConfig
    >({
      query: (body) => ({ url: "/settings/theme", method: "PATCH", body }),
      invalidatesTags: ["ThemeSetting"],
    }),
  }),
});

export const { useGetThemeSettingsQuery, useUpdateThemeSettingsMutation } = themeApi;
