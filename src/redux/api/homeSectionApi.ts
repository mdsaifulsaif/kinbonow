import { baseApi } from "./baseApi";

export const SECTION_TYPES = [
  "hero",
  "features",
  "categories",
  "products",
  "productTabs",
  "banner",
  "brands",
  "subscriptions",
  "deliveryCharges",
  "reviews",
  "coverage",
  "offers",
] as const;
export type SectionType = (typeof SECTION_TYPES)[number];

export const PRODUCT_SOURCES = ["featured", "newest", "bestSelling", "combo", "onSale", "category", "manual"] as const;
export type ProductSource = (typeof PRODUCT_SOURCES)[number];

export const BANNER_VARIANTS = ["split", "full", "dark", "grid"] as const;
export type BannerVariant = (typeof BANNER_VARIANTS)[number];

export interface IProductTab {
  label: string;
  source: ProductSource;
  category?: string;
  products: string[];
}

export interface IHomeSection {
  _id: string;
  type: SectionType;
  title?: string;
  eyebrow?: string;
  subtitle?: string;
  viewAllLabel?: string;
  viewAllLink?: string;
  source: ProductSource;
  category?: string;
  products: string[];
  limit: number;
  tabs: IProductTab[];
  features: { title: string; text?: string }[];
  plans: string[];
  highlightPlan?: string;
  variant: BannerVariant;
  image?: string;
  mobileImage?: string;
  link?: string;
  buttonLabel?: string;
  secondaryLabel?: string;
  secondaryLink?: string;
  bgColor?: string;
  order: number;
  isActive: boolean;
}

type ListResponse = { success: boolean; message: string; data: IHomeSection[] };

export const homeSectionApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getHomeSections: builder.query<ListResponse, void>({
      query: () => ({ url: "/home-sections/admin", method: "GET" }),
      providesTags: ["HomeSections"],
    }),
    createHomeSection: builder.mutation<unknown, Partial<IHomeSection>>({
      query: (body) => ({ url: "/home-sections", method: "POST", body }),
      invalidatesTags: ["HomeSections"],
    }),
    updateHomeSection: builder.mutation<unknown, { id: string; data: Partial<IHomeSection> }>({
      query: ({ id, data }) => ({ url: `/home-sections/${id}`, method: "PATCH", body: data }),
      invalidatesTags: ["HomeSections"],
    }),
    reorderHomeSections: builder.mutation<unknown, { id: string; order: number }[]>({
      query: (items) => ({ url: "/home-sections/reorder", method: "PATCH", body: { items } }),
      invalidatesTags: ["HomeSections"],
    }),
    deleteHomeSection: builder.mutation<unknown, string>({
      query: (id) => ({ url: `/home-sections/${id}`, method: "DELETE" }),
      invalidatesTags: ["HomeSections"],
    }),
    resetHomeSections: builder.mutation<unknown, void>({
      query: () => ({ url: "/home-sections/reset", method: "POST" }),
      invalidatesTags: ["HomeSections"],
    }),
    uploadHomeImage: builder.mutation<{ data: { url: string } }, FormData>({
      query: (body) => ({ url: "/home-sections/upload", method: "POST", body }),
    }),
  }),
});

export const {
  useGetHomeSectionsQuery,
  useCreateHomeSectionMutation,
  useUpdateHomeSectionMutation,
  useReorderHomeSectionsMutation,
  useDeleteHomeSectionMutation,
  useResetHomeSectionsMutation,
  useUploadHomeImageMutation,
} = homeSectionApi;
