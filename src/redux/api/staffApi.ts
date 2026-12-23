import { baseApi } from "./baseApi";

export interface IMe {
  _id: string;
  firstName: string;
  lastName: string;
  fullName?: string;
  email: string;
  role: "admin" | "staff" | string;
  staffRole?: { _id: string; name: string } | null;
  permissions: string[];
}

export interface IStaffRole {
  _id: string;
  name: string;
  description?: string;
  permissions: string[];
  staffCount?: number;
}

export interface IStaffUser {
  _id: string;
  firstName: string;
  lastName: string;
  fullName?: string;
  email: string;
  phoneNumber?: string;
  role: "admin" | "staff";
  status: "active" | "blocked";
  staffRole?: { _id: string; name: string } | null;
  createdAt: string;
}

export interface IPermissionSection {
  key: string;
  label: string;
}

type Wrapped<T> = { data: T };

export const staffApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMe: builder.query<Wrapped<IMe>, void>({
      query: () => ({ url: "/auth/get-me" }),
      providesTags: ["Me"],
    }),
    getPermissionSections: builder.query<Wrapped<IPermissionSection[]>, void>({
      query: () => ({ url: "/staff/permissions" }),
    }),
    getStaffRoles: builder.query<Wrapped<IStaffRole[]>, void>({
      query: () => ({ url: "/staff/roles" }),
      providesTags: ["StaffRoles"],
    }),
    saveStaffRole: builder.mutation<unknown, Partial<IStaffRole>>({
      query: ({ _id, ...body }) =>
        _id ? { url: `/staff/roles/${_id}`, method: "PATCH", body } : { url: "/staff/roles", method: "POST", body },
      invalidatesTags: ["StaffRoles", "Staff", "Me"],
    }),
    deleteStaffRole: builder.mutation<unknown, string>({
      query: (id) => ({ url: `/staff/roles/${id}`, method: "DELETE" }),
      invalidatesTags: ["StaffRoles"],
    }),
    getStaff: builder.query<Wrapped<IStaffUser[]>, void>({
      query: () => ({ url: "/staff" }),
      providesTags: ["Staff"],
    }),
    createStaff: builder.mutation<
      unknown,
      { firstName: string; lastName: string; email: string; password: string; phoneNumber?: string; roleId: string }
    >({
      query: (body) => ({ url: "/staff", method: "POST", body }),
      invalidatesTags: ["Staff", "StaffRoles"],
    }),
    promoteToStaff: builder.mutation<unknown, { email: string; roleId: string }>({
      query: (body) => ({ url: "/staff/promote", method: "POST", body }),
      invalidatesTags: ["Staff", "StaffRoles"],
    }),
    updateStaff: builder.mutation<unknown, { id: string; roleId?: string; status?: "active" | "blocked" }>({
      query: ({ id, ...body }) => ({ url: `/staff/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Staff", "StaffRoles"],
    }),
    removeStaff: builder.mutation<unknown, string>({
      query: (id) => ({ url: `/staff/${id}`, method: "DELETE" }),
      invalidatesTags: ["Staff", "StaffRoles"],
    }),
  }),
});

export const {
  useGetMeQuery,
  useGetPermissionSectionsQuery,
  useGetStaffRolesQuery,
  useSaveStaffRoleMutation,
  useDeleteStaffRoleMutation,
  useGetStaffQuery,
  useCreateStaffMutation,
  usePromoteToStaffMutation,
  useUpdateStaffMutation,
  useRemoveStaffMutation,
} = staffApi;
