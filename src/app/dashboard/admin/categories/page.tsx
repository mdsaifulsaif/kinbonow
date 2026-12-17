"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiGrid } from 'react-icons/fi';
import {
    useGetCategoriesQuery,
    useDeleteCategoryMutation,
    useSetCategoryFeaturedMutation,
} from '@/redux/api/categoryApi';
import { toast } from 'react-hot-toast';

const CategoriesPage = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [statusFilter, setStatusFilter] = useState('');

    const { data: categoriesData, isLoading, refetch } = useGetCategoriesQuery({
        page,
        limit,
        searchTerm: searchTerm.trim() || undefined,
        status: statusFilter || undefined,
    });
    const [deleteCategory] = useDeleteCategoryMutation();
    const [setFeatured] = useSetCategoryFeaturedMutation();
    const [togglingId, setTogglingId] = useState<string | null>(null);
    const { data: featuredData } = useGetCategoriesQuery({ isFeatured: 'true', limit: 100 });
    const featuredCount: number = featuredData?.meta?.total ?? 0;

    // Home page এর category section এ Featured category গুলো দেখায়
    const handleToggleFeatured = async (id: string, next: boolean) => {
        setTogglingId(id);
        try {
            await setFeatured({ id, isFeatured: next }).unwrap();
            toast.success(next ? 'Shown on home page' : 'Removed from home page');
        } catch (error: unknown) {
            toast.error((error as { data?: { message?: string } })?.data?.message || 'Could not update category');
        } finally {
            setTogglingId(null);
        }
    };

    const categories = categoriesData?.data || [];
    const meta = categoriesData?.meta || { page: 1, limit: 10, total: 0, totalPage: 1 };

    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this category?')) {
            try {
                await deleteCategory(id).unwrap();
                toast.success('Category deleted successfully');
            } catch (error: any) {
                toast.error(error?.data?.message || 'Failed to delete category');
            }
        }
    };

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(e.target.value);
        setPage(1);
    };

    const filteredCategories = categories.filter((cat: any) =>
        cat.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-md border border-gray-200 shadow-sm">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Product Categories</h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Home page এ দেখাচ্ছে <span className="font-semibold text-[var(--color-primary)]">{featuredCount}</span>টা category — ৮টা রাখলে এক সারি পূর্ণ হয়। &quot;Home page&quot; switch দিয়ে চালু/বন্ধ করুন।
                    </p>
                </div>
                <Link
                    href="/dashboard/admin/categories/new"
                    className="flex items-center gap-2 px-5 py-2.5 bg-[var(--color-primary)] text-white rounded-md font-semibold hover:opacity-90 transition-all shadow-md"
                >
                    <FiPlus size={20} />
                    Create Category
                </Link>
            </div>

            {/* Filters & Actions */}
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-md border border-gray-200 shadow-sm">
                <div className="relative w-full md:w-96">
                    <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search categories..."
                        className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-md outline-none focus:border-[color:var(--color-primary)] focus:bg-white transition-all text-sm"
                        value={searchTerm}
                        onChange={handleSearchChange}
                    />
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                    <select
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            setPage(1);
                        }}
                        className="px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-md text-sm outline-none focus:border-[color:var(--color-primary)] text-gray-700 font-medium"
                    >
                        <option value="">All Status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>
                    <button onClick={() => refetch()} className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-200 rounded-md text-sm font-medium hover:bg-gray-50 transition-all text-gray-600 shadow-sm">
                        Refresh
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="bg-white rounded-md border border-gray-200 shadow-sm overflow-hidden">
                {isLoading ? (
                    <div className="p-20 text-center text-gray-500">
                        <div className="animate-spin w-10 h-10 border-4 border-[color:var(--color-primary)] border-t-transparent rounded-full mx-auto mb-4"></div>
                        <p>Loading categories...</p>
                    </div>
                ) : filteredCategories.length > 0 ? (
                    <>
                        <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50/50 border-b border-gray-100">
                                    <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Category</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Level</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Products</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Home page</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filteredCategories.map((cat: any) => (
                                    <tr key={cat._id} className="hover:bg-gray-50/50 transition-all group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-md bg-gray-50 flex items-center justify-center overflow-hidden border border-gray-200">
                                                    {cat.image ? (
                                                        <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <FiGrid size={22} className="text-gray-400" />
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-gray-800">{cat.name}</p>
                                                    <p className="text-xs text-gray-400 mt-0.5 font-mono">{cat.slug}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase ${cat.parentCategory ? 'bg-indigo-100 text-indigo-600' : 'bg-blue-100 text-blue-600'}`}>
                                                {cat.parentCategory ? 'Sub-category' : 'Main'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${cat.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                                }`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${cat.status === 'active' ? 'bg-green-600' : 'bg-red-600'}`}></span>
                                                {cat.status === 'active' ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm font-semibold text-gray-600">
                                            {cat.productCount || 0}
                                        </td>
                                        <td className="px-6 py-4">
                                            <button
                                                type="button"
                                                role="switch"
                                                aria-checked={!!cat.isFeatured}
                                                aria-label={`Show ${cat.name} on home page`}
                                                disabled={togglingId === cat._id}
                                                onClick={() => handleToggleFeatured(cat._id, !cat.isFeatured)}
                                                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-50 ${cat.isFeatured ? 'bg-[var(--color-primary)]' : 'bg-gray-200'}`}
                                            >
                                                <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${cat.isFeatured ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
                                            </button>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Link
                                                    href={`/dashboard/admin/categories/new?id=${cat._id}`}
                                                    className="p-2 hover:bg-white hover:shadow-md rounded-md text-[color:var(--color-primary)] transition-all border border-transparent hover:border-gray-100"
                                                    title="Edit"
                                                >
                                                    <FiEdit2 size={18} />
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(cat._id)}
                                                    className="p-2 hover:bg-white hover:shadow-md rounded-md text-red-500 transition-all border border-transparent hover:border-gray-100"
                                                    title="Delete"
                                                >
                                                    <FiTrash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-gray-100 bg-gray-50/40">
                        <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500">
                            <span>
                                Showing{' '}
                                <span className="font-semibold text-gray-700">
                                    {meta.total > 0 ? (page - 1) * limit + 1 : 0}–{Math.min(page * limit, meta.total)}
                                </span>
                                {' '}of{' '}
                                <span className="font-semibold text-gray-700">{meta.total}</span> categories
                            </span>
                            <div className="flex items-center gap-1.5 ml-2">
                                <span className="text-xs text-gray-400">Per page:</span>
                                <select
                                    value={limit}
                                    onChange={(e) => {
                                        setLimit(Number(e.target.value));
                                        setPage(1);
                                    }}
                                    className="text-xs font-semibold bg-white border border-gray-200 rounded px-2 py-1 outline-none focus:border-[color:var(--color-primary)]"
                                >
                                    <option value={10}>10</option>
                                    <option value={20}>20</option>
                                    <option value={50}>50</option>
                                    <option value={100}>100</option>
                                </select>
                            </div>
                        </div>

                        {meta.totalPage > 1 && (
                            <div className="flex items-center gap-1.5">
                                <button
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                    disabled={page <= 1}
                                    className="px-3.5 py-1.5 text-xs font-semibold border border-gray-200 rounded-md hover:bg-white disabled:opacity-40 transition-all text-gray-600 bg-white shadow-sm"
                                >
                                    Previous
                                </button>

                                {Array.from({ length: meta.totalPage }, (_, i) => i + 1)
                                    .filter((p) => p === 1 || p === meta.totalPage || Math.abs(p - page) <= 1)
                                    .reduce((acc: (number | string)[], p, idx, arr) => {
                                        if (idx > 0 && typeof arr[idx - 1] === 'number' && (p as number) - (arr[idx - 1] as number) > 1) {
                                            acc.push('...');
                                        }
                                        acc.push(p);
                                        return acc;
                                    }, [])
                                    .map((p, idx) =>
                                        typeof p === 'number' ? (
                                            <button
                                                key={p}
                                                onClick={() => setPage(p)}
                                                className={`w-8 h-8 text-xs font-bold rounded-md transition-all ${
                                                    page === p
                                                        ? 'bg-[color:var(--color-primary)] text-white shadow-sm'
                                                        : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                                                }`}
                                            >
                                                {p}
                                            </button>
                                        ) : (
                                            <span key={`dots-${idx}`} className="px-1 text-gray-400 text-xs">
                                                ...
                                            </span>
                                        )
                                    )}

                                <button
                                    onClick={() => setPage((p) => Math.min(meta.totalPage, p + 1))}
                                    disabled={page >= meta.totalPage}
                                    className="px-3.5 py-1.5 text-xs font-semibold border border-gray-200 rounded-md hover:bg-white disabled:opacity-40 transition-all text-gray-600 bg-white shadow-sm"
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </div>
                </>
                ) : (
                    <div className="p-20 text-center">
                        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-100">
                            <FiGrid size={40} className="text-gray-300" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-800">No categories found</h3>
                        <p className="text-gray-500 text-sm mt-1 max-w-xs mx-auto">Try adjusting your search or create a new category to get started.</p>
                        <Link
                            href="/dashboard/admin/categories/new"
                            className="inline-flex items-center gap-2 mt-6 px-6 py-2.5 bg-[color:var(--color-primary)] text-white rounded-xl font-bold hover:bg-[color:var(--color-primary-dark)] transition-all"
                        >
                            <FiPlus size={20} />
                            Create Your First Category
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CategoriesPage;
