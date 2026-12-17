
"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useCreateProductMutation,
  useUpdateProductMutation,
  useGetProductByIdQuery,
  useGetProductsQuery,
} from "@/redux/api/productApi";
import { useGetCategoriesQuery } from "@/redux/api/categoryApi";
import { useGetUnitsQuery } from "@/redux/api/unitApi";
import { useGetBrandsQuery } from "@/redux/api/brandApi";
import { toast } from "react-hot-toast";

import ProductFormHeader from "../_components/ProductFormHeader";
import ProductTypeToggle from "../_components/ProductTypeToggle";
import ProductBasicInfo from "../_components/ProductBasicInfo";
import ProductPricingPanel from "../_components/ProductPricingPanel";
import ProductComboPanel from "../_components/ProductComboPanel";
import ProductSpecifications from "../_components/ProductSpecifications";
import ProductMediaPanel from "../_components/ProductMediaPanel";
import ProductSidebarPanel from "../_components/ProductSidebarPanel";

const ProductFormInner = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const productId = searchParams.get("id");
  const isEditing = !!productId;

  const [createProduct, { isLoading: isCreating }] = useCreateProductMutation();
  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();
  const { data: productToEdit } = useGetProductByIdQuery(productId, {
    skip: !isEditing,
  });
  const { data: categoriesData } = useGetCategoriesQuery({});
  const { data: unitsData } = useGetUnitsQuery({});
  const { data: allProductsData } = useGetProductsQuery({ limit: 100 });
  const { data: brandsData } = useGetBrandsQuery({});

  const [formData, setFormData] = useState<any>({
    name: "",
    slug: "",
    description: "",
    shortDescription: "",
    productType: "single",
    costPrice: "",
    regularPrice: "",
    salePrice: "",
    stock: "",
    sku: "",
    lowStockAlert: 5,
    weightOrVolume: "",
    categoryID: "",
    unit: "",
    brandID: "nonebrand",
    status: "active",
    isFeatured: false,
    isNew: false,
    isOnSale: false,
    isSubscriptionAvailable: false,
    subscriptionFrequency: "monthly",
    subscriptionDiscountPercent: 0,
    lowdown: [],
    specifications: [],
    variants: [],
    comboItems: [],
    freeShipping: false,
    shippingCost: "",
    weight: "",
    dimensions: { length: "", width: "", height: "" },
    metaTitle: "",
    metaDescription: "",
  });

  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string>("");
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
  const [galleryPreviews, setGalleryPreviews] = useState<string[]>([]);

  useEffect(() => {
    if (isEditing && productToEdit?.data) {
      const prod = productToEdit.data;
      setFormData({
        ...formData,
        ...prod,
        categoryID: prod.categoryID?._id || prod.categoryID,
        unit: prod.unit?._id || prod.unit,
        brandID: prod.brandID?._id || prod.brandID || "nonebrand",
        dimensions: prod.dimensions || { length: "", width: "", height: "" },
        specifications: prod.specifications || [],
        variants: prod.variants || [],
        comboItems: prod.comboItems || [],
        lowdown: prod.lowdown || [],
      });
      if (prod.thumbnail) setThumbnailPreview(prod.thumbnail);
      if (prod.images) setGalleryPreviews(prod.images);
    }
  }, [isEditing, productToEdit]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    if (name.includes(".")) {
      const [parent, child] = name.split(".");
      setFormData((prev: any) => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]:
            type === "checkbox"
              ? checked
              : type === "number"
                ? value === ""
                  ? ""
                  : Number(value)
                : value,
        },
      }));
    } else {
      setFormData((prev: any) => ({
        ...prev,
        [name]:
          type === "checkbox"
            ? checked
            : type === "number"
              ? value === ""
                ? ""
                : Number(value)
              : value,
      }));
    }

    if (name === "name" && !isEditing) {
      setFormData((prev: any) => ({
        ...prev,
        slug: value
          .toLowerCase()
          .replace(/ /g, "-")
          .replace(/[^\w-]+/g, ""),
      }));
    }
  };

  // ===== VARIANT =====
  const addVariant = () => {
    setFormData((prev: any) => ({
      ...prev,
      variants: [
        ...prev.variants,
        {
          unitID: "",
          weightOrVolume: "",
          costPrice: "",
          regularPrice: "",
          salePrice: "",
          stock: "",
          sku: "",
        },
      ],
    }));
  };

  const handleVariantChange = (index: number, field: string, value: any) => {
    const updatedVariants = [...formData.variants];
    updatedVariants[index] = {
      ...updatedVariants[index],
      [field]:
        value === ""
          ? ""
          : [
                "weightOrVolume",
                "costPrice",
                "regularPrice",
                "salePrice",
                "stock",
              ].includes(field)
            ? Number(value)
            : value,
    };
    setFormData((prev: any) => ({ ...prev, variants: updatedVariants }));
  };

  const removeVariant = (index: number) => {
    setFormData((prev: any) => ({
      ...prev,
      variants: formData.variants.filter((_: any, i: number) => i !== index),
    }));
  };

  // ===== COMBO =====
  const addComboItem = () => {
    setFormData((prev: any) => ({
      ...prev,
      comboItems: [
        ...prev.comboItems,
        { productID: "", selectedVariant: "", quantity: 1 },
      ],
    }));
  };

  const handleComboItemChange = (index: number, field: string, value: any) => {
    const availableProducts = allProductsData?.data || [];
    setFormData((prev: any) => {
      const updatedCombo = prev.comboItems.map((item: any, i: number) => {
        if (i !== index) return item;
        if (field === "productID") {
          const target = availableProducts.find((p: any) => p._id === value);
          if (target && (!target.variants || target.variants.length === 0)) {
            if ((target.stock || 0) <= 0) {
              toast.error(`"${target.name}" স্টক আউট!`);
              return {
                ...item,
                productID: "",
                selectedVariant: "",
                quantity: "",
              };
            }
          }
          return {
            ...item,
            productID: value,
            selectedVariant: "",
            quantity: 1,
          };
        }
        if (field === "selectedVariant") {
          const target = availableProducts.find(
            (p: any) => p._id === item.productID,
          );
          const variant = target?.variants?.find((v: any) => v._id === value);
          if (variant && (variant.stock || 0) <= 0) {
            toast.error(`এই variant স্টক আউট।`);
            return { ...item, selectedVariant: "" };
          }
          return { ...item, selectedVariant: value, quantity: 1 };
        }
        if (field === "quantity") {
          if (value === "") return { ...item, quantity: "" };
          const target = availableProducts.find(
            (p: any) => p._id === item.productID,
          );
          let maxStock = target?.stock || 0;
          if (target?.variants?.length > 0) {
            const v = target.variants.find(
              (v: any) => v._id === item.selectedVariant,
            );
            maxStock = v ? v.stock : 0;
          }
          const inputQty = Math.max(1, Number(value));
          if (inputQty > maxStock) {
            toast.error(`সর্বোচ্চ স্টক ${maxStock} টি!`);
            return { ...item, quantity: maxStock };
          }
          return { ...item, quantity: inputQty };
        }
        return item;
      });
      return { ...prev, comboItems: updatedCombo };
    });
  };

  const removeComboItem = (index: number) => {
    setFormData((prev: any) => ({
      ...prev,
      comboItems: formData.comboItems.filter(
        (_: any, i: number) => i !== index,
      ),
    }));
  };

  // ===== SPEC =====
  const addSpecification = () => {
    setFormData((prev: any) => ({
      ...prev,
      specifications: [...prev.specifications, { key: "", value: "" }],
    }));
  };

  const handleSpecChange = (index: number, field: string, value: string) => {
    const newSpecs = [...formData.specifications];
    newSpecs[index] = { ...newSpecs[index], [field]: value };
    setFormData((prev: any) => ({ ...prev, specifications: newSpecs }));
  };

  const removeSpecification = (index: number) => {
    setFormData((prev: any) => ({
      ...prev,
      specifications: formData.specifications.filter(
        (_: any, i: number) => i !== index,
      ),
    }));
  };

  // ===== MEDIA =====
  const handleThumbnailSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setThumbnailFile(file);
      setThumbnailPreview(URL.createObjectURL(file));
    }
  };

  const handleGallerySelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setGalleryFiles((prev) => [...prev, ...files]);
      setGalleryPreviews((prev) => [
        ...prev,
        ...files.map((f) => URL.createObjectURL(f)),
      ]);
    }
  };

  const removeGalleryImage = (index: number) => {
    setGalleryFiles((prev) => prev.filter((_, i) => i !== index));
    setGalleryPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  // ===== SUBMIT =====
  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();

    const hasVariants = formData.variants.length > 0;
    const isCombo = formData.productType === "combo";

    if (!formData.categoryID) return toast.error("Please select a category");

    // ✅ unit শুধু single (no variant) এ required
    if (!isCombo && !hasVariants && !formData.unit) {
      return toast.error("Please select a unit");
    }

    // ✅ combo এ কমপক্ষে একটা item
    if (
      isCombo &&
      formData.comboItems.filter((item: any) => item.productID !== "")
        .length === 0
    ) {
      return toast.error("Please add at least one product for Combo Bundle");
    }

    const cleanedData = {
      ...formData,
      // ✅ unit — combo/variant এ undefined
      unit: isCombo || hasVariants ? undefined : formData.unit,
      // ✅ brandID — combo তে undefined
      brandID: isCombo ? undefined : formData.brandID,
      costPrice: formData.costPrice === "" ? 0 : formData.costPrice,
      regularPrice: formData.regularPrice === "" ? 0 : formData.regularPrice,
      salePrice: formData.salePrice === "" ? 0 : formData.salePrice,
      stock: formData.stock === "" ? 0 : formData.stock,
      weightOrVolume:
        formData.weightOrVolume === "" ? undefined : formData.weightOrVolume,
      variants: formData.variants.map((v: any) => ({
        ...v,
        costPrice: v.costPrice === "" ? 0 : Number(v.costPrice),
        weightOrVolume: v.weightOrVolume === "" ? 0 : v.weightOrVolume,
        regularPrice: v.regularPrice === "" ? 0 : v.regularPrice,
        salePrice: v.salePrice === "" ? 0 : v.salePrice,
        stock: v.stock === "" ? 0 : v.stock,
      })),
      comboItems: formData.comboItems
        .filter((item: any) => item.productID !== "")
        .map((item: any) => ({
          productID: item.productID,
          quantity: item.quantity === "" ? 1 : Number(item.quantity),
          // ✅ selectedVariant empty string → null
          selectedVariant:
            item.selectedVariant && item.selectedVariant !== ""
              ? item.selectedVariant
              : null,
        })),
    };

    try {
      const submissionData = new FormData();
      Object.keys(cleanedData).forEach((key) => {
        if (
          [
            "specifications",
            "variants",
            "comboItems",
            "lowdown",
            "dimensions",
          ].includes(key)
        ) {
          submissionData.append(key, JSON.stringify(cleanedData[key]));
        } else if (
          cleanedData[key] !== undefined &&
          cleanedData[key] !== null
        ) {
          submissionData.append(key, cleanedData[key]);
        }
      });

      if (thumbnailFile) submissionData.append("thumbnail", thumbnailFile);
      galleryFiles.forEach((file) => submissionData.append("images", file));

      if (isEditing) {
        await updateProduct({ id: productId, data: submissionData }).unwrap();
        toast.success("Product updated successfully");
      } else {
        await createProduct(submissionData).unwrap();
        toast.success("Product created successfully");
      }
      router.push("/dashboard/admin/products");
    } catch (error: any) {
      toast.error(error?.data?.message || "Something went wrong");
    }
  };
  const categories = categoriesData?.data || [];
  const units = unitsData?.data || [];
  const brands = brandsData?.data || [];
  const availableProducts = allProductsData?.data || [];
  const hasVariants = formData.variants.length > 0;

  return (
    <form onSubmit={handleSubmit} className="max-w-7xl mx-auto space-y-8 pb-32">
      <style jsx global>{`
        input::-webkit-outer-spin-button,
        input::-webkit-inner-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
        input[type="number"] {
          -moz-appearance: textfield;
        }
      `}</style>

      <ProductFormHeader
        isEditing={isEditing}
        status={formData.status}
        isCreating={isCreating}
        isUpdating={isUpdating}
        onSubmit={handleSubmit}
      />

      <ProductTypeToggle
        productType={formData.productType}
        onChange={(type) =>
          setFormData((p: any) => ({ ...p, productType: type }))
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left */}
        <div className="lg:col-span-8 space-y-6">
          <ProductBasicInfo
            formData={formData}
            categories={categories}
            brands={brands}
            isEditing={isEditing}
            productType={formData.productType} // ✅ যোগ করুন
            onChange={handleChange}
            onLowdownChange={(val) =>
              setFormData((p: any) => ({ ...p, lowdown: val }))
            }
            onTagsChange={(tags) => setFormData((p: any) => ({ ...p, tags }))}
          />

          {formData.productType === "single" ? (
            <ProductPricingPanel
              formData={formData}
              units={units}
              hasVariants={hasVariants}
              onChange={handleChange}
              onVariantChange={handleVariantChange}
              onAddVariant={addVariant}
              onRemoveVariant={removeVariant}
            />
          ) : (
            <ProductComboPanel
              formData={formData}
              availableProducts={availableProducts}
              onChange={handleChange}
              onComboItemChange={handleComboItemChange}
              onAddComboItem={addComboItem}
              onRemoveComboItem={removeComboItem}
              onCostPriceChange={(cost) =>
                setFormData((p: any) => ({ ...p, costPrice: cost }))
              } // ✅
            />
          )}

          <ProductSpecifications
            specifications={formData.specifications}
            onAdd={addSpecification}
            onChange={handleSpecChange}
            onRemove={removeSpecification}
          />
        </div>

        {/* Right */}
        <div className="lg:col-span-4 space-y-6">
          <ProductMediaPanel
            thumbnailPreview={thumbnailPreview}
            galleryPreviews={galleryPreviews}
            onThumbnailSelect={handleThumbnailSelect}
            onThumbnailRemove={() => {
              setThumbnailFile(null);
              setThumbnailPreview("");
            }}
            onGallerySelect={handleGallerySelect}
            onGalleryRemove={removeGalleryImage}
          />

          <ProductSidebarPanel formData={formData} onChange={handleChange} />
        </div>
      </div>
    </form>
  );
};

const ProductForm = () => (
  <Suspense
    fallback={
      <div className="p-20 text-center text-[color:var(--color-primary)] font-bold text-sm tracking-widest">
        LOADING ENGINE...
      </div>
    }
  >
    <ProductFormInner />
  </Suspense>
);

export default ProductForm;
