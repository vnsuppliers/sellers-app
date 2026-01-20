import { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import TiptapEditor from "@/components/editor/TiptapEditor";
import { ProductService } from "@/services/ProductService";
import { useToast } from "@/hooks/use-toast";
import { X } from "lucide-react";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: any;
  onProductUpdated: (product: any) => void;
}

export default function EditProductModal({ open, onOpenChange, product, onProductUpdated }: Props) {
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);

  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [form, setForm] = useState({
    category_id: "",
    name: "",
    brand: "",
    weight: "",
    height: "",
    breadth: "",
    length: "",
    original_price: "",
    selling_price: "",
    stock_quantity: "",
    stock_status: "in_stock",
    product_status: "0",
    small_description: "",
    description: "",
    specifications: "",
  });

  const [existingThumbnail, setExistingThumbnail] = useState<string | null>(null);
  const [existingImages, setExistingImages] = useState<any[]>([]);
  const [existingVideo, setExistingVideo] = useState<string | null>(null);

  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [images, setImages] = useState<File[]>([]);
  const [video, setVideo] = useState<File | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const cats = await ProductService.getCategories();
        setCategories(cats ?? []);
      } catch {}
    })();
  }, []);

  useEffect(() => {
    if (!product) return;

    (async () => {
      try {
        let full = product;
        if (!product?.category_id || !product?.description) {
          full = await ProductService.getProductById(product.id);
        }

        setForm({
          category_id: full.category_id ?? "",
          name: full.name ?? "",
          brand: full.brand ?? "",
          weight: full.weight ?? "",
          height: full.height ?? "",
          breadth: full.breadth ?? "",
          length: full.length ?? "",
          original_price: full.original_price ?? "",
          selling_price: full.selling_price ?? "",
          stock_quantity: full.stock_quantity ?? "",
          stock_status: full.stock_status ?? "in_stock",
          product_status: full.product_status ? String(full.product_status) : "0",
          small_description: full.small_description ?? "",
          description: full.description ?? "",
          specifications: full.specifications ?? "",
        });

        setExistingThumbnail(
          full.thumbnail
            ? `${import.meta.env.VITE_ASSET_PRODUCT_THUMBNAIL_URL}/${full.thumbnail}`
            : "/assets/images/no-cate-img.png" // fallback default image
        );

        setExistingImages(
          full.product_images?.map((img: any) => ({
            ...img,
            fullPath: img.images
              ? `${import.meta.env.VITE_ASSET_PRODUCT_IMAGES_URL}/${img.images}`
              : "/assets/images/no-cate-img.png", // fallback default image
          })) ?? []
        );

        setExistingVideo(
          full.video
            ? `${import.meta.env.VITE_ASSET_PRODUCT_VIDEO_URL}/${full.video}`
            : null
        );


      } catch {}
    })();
  }, [product]);

  const handleNumericInput = (field: string) => (e: any) => {
    let value = e.target.value;
    value = value.replace(/[^0-9.]/g, "");
    const parts = value.split(".");
    if (parts[1]?.length > 2) parts[1] = parts[1].slice(0, 2);
    value = parts.join(".");
    setForm({ ...form, [field]: value });
  };

  const handleSave = async () => {
    if (!product?.id) return;
    setLoading(true);

    try {
      // Required field validation
      if (
        !form.category_id ||
        !form.name ||
        !form.weight ||
        !form.height ||
        !form.breadth ||
        !form.length ||
        !form.original_price ||
        !form.selling_price ||
        !form.description ||
        !form.specifications ||
        !form.stock_status ||
        !form.product_status
      ) {
        toast({ title: "⚠ Please fill all required fields", variant: "destructive" });
        setLoading(false);
        return;
      }

      // Media validation
      if (!existingThumbnail && !thumbnail) {
        toast({ title: "❗ Please upload a Thumbnail image", variant: "destructive" });
        setLoading(false);
        return;
      }

      if (existingImages.length === 0 && images.length === 0) {
        toast({ title: "❗ Upload at least one Product Image", variant: "destructive" });
        setLoading(false);
        return;
      }

      const payload: any = { ...form, thumbnail, images, video };
      const updated = await ProductService.editProduct(product.id, payload);

      onProductUpdated(updated);
      toast({ title: "Product updated successfully" });
      onOpenChange(false);

    } catch (err: any) {
      toast({ title: err?.response?.data?.message || "Update failed", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveMedia = async (type: "thumbnail" | "image" | "video", image_id?: number) => {
    const confirmDelete = confirm(`Are you sure you want to delete this ${type}?`);
    if (!confirmDelete) return;

    if (!product?.id) return;

    try {
      await ProductService.removeMedia(product.id, type, image_id?.toString());
      const updatedProduct = await ProductService.getProductById(product.id);
      onProductUpdated(updatedProduct);

      if (type === "thumbnail") setExistingThumbnail(null);
      if (type === "video") setExistingVideo(null);
      if (type === "image" && image_id)
        setExistingImages(prev => prev.filter(img => img.id !== image_id));

      toast({ title: `${type} removed successfully` });

    } catch (e: any) {
      toast({ title: e?.response?.data?.message || "Failed to remove media", variant: "destructive" });
    }
  };

  if (!product) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl w-full h-[90vh] flex flex-col p-0">
        {/* Header */}
        <DialogHeader className="bg-white p-4 shadow-md">
          <DialogTitle>Edit Product</DialogTitle>
        </DialogHeader>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Category */}
          <div className="space-y-2">
            <Label>Category <span className="text-destructive">*</span></Label>
            <select
              value={form.category_id}
              onChange={(e) => setForm({ ...form, category_id: e.target.value })}
              className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              <option value="">Select category</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          {/* Product Status */}
          <div className="space-y-2">
            <Label>Product Status <span className="text-destructive">*</span></Label>
            <select value={form.product_status} onChange={(e) => setForm({ ...form, product_status: e.target.value })} className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400">
              <option value="1">Active</option>
              <option value="0">Inactive</option>
            </select>
          </div>

          {/* Name */}
          <div className="space-y-2">
            <Label>Product Name <span className="text-destructive">*</span></Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="border rounded" />
          </div>

          <div className="space-y-2">
            <Label>Small Description</Label>
            <Input value={form.small_description} onChange={(e) => setForm({ ...form, small_description: e.target.value })} className="border rounded" />
          </div>

          <div className="space-y-2">
            <Label>Description <span className="text-destructive">*</span></Label>
            <TiptapEditor
              key={`description-${product.id}`}
              content={form.description || ""}
              onChange={(html) => setForm({ ...form, description: html })}
            />
          </div>

          <div className="space-y-2">
            <Label>Specifications <span className="text-destructive">*</span></Label>
            <TiptapEditor
              key={`spec-${product.id}`}
              content={form.specifications || ""}
              onChange={(html) => setForm({ ...form, specifications: html })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Original Price <span className="text-destructive">*</span></Label>
              <Input value={form.original_price} onChange={handleNumericInput("original_price")} inputMode="decimal" placeholder="0.00" />
            </div>
            <div>
              <Label>Selling Price <span className="text-destructive">*</span></Label>
              <Input value={form.selling_price} onChange={handleNumericInput("selling_price")} inputMode="decimal" placeholder="0.00" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Weight <span className="text-destructive">*</span></Label>
              <Input value={form.weight} onChange={handleNumericInput("weight")} inputMode="decimal" />
            </div>
            <div>
              <Label>Brand</Label>
              <Input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
            </div>
          </div>

          <div className="grid grid-cols-4 gap-4">
            <div>
              <Label>Height <span className="text-destructive">*</span></Label>
              <Input value={form.height} onChange={handleNumericInput("height")} inputMode="decimal" />
            </div>
            <div>
              <Label>Breadth <span className="text-destructive">*</span></Label>
              <Input value={form.breadth} onChange={handleNumericInput("breadth")} inputMode="decimal" />
            </div>
            <div>
              <Label>Length <span className="text-destructive">*</span></Label>
              <Input value={form.length} onChange={handleNumericInput("length")} inputMode="decimal" />
            </div>
            <div>
              <Label>Stock Qty</Label>
              <Input value={form.stock_quantity} onChange={handleNumericInput("stock_quantity")} inputMode="decimal" />
            </div>
          </div>

          {/* Existing Media */}
          {existingThumbnail && (
            <div className="relative w-40 h-40 my-2">
              <img src={existingThumbnail} className="object-cover w-full h-full rounded" />
              <Button size="icon" onClick={() => handleRemoveMedia("thumbnail")} className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1">
                <X className="w-3 h-3" />
              </Button>
            </div>
          )}

          {existingImages.length > 0 && (
            <div className="flex flex-wrap gap-2 my-2">
              {existingImages.map((img) => (
                <div key={img.id} className="relative w-32 h-32">
                  <img src={img.fullPath} className="object-cover w-full h-full rounded" />
                  <Button size="icon" onClick={() => handleRemoveMedia("image", img.id)} className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1">
                    <X className="w-3 h-3" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* Video */}
          {existingVideo && (
            <div className="relative w-full h-60 my-2">
              <video src={existingVideo} controls className="w-full h-full rounded" />
              <Button size="icon" onClick={() => handleRemoveMedia("video")} className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1">
                <X className="w-3 h-3" />
              </Button>
            </div>
          )}

          {/* Upload Inputs */}
          <div className="space-y-2">
            <Label>Thumbnail (upload to replace) <span className="text-destructive">*</span></Label>
            <Input type="file" onChange={(e) => setThumbnail(e.target.files?.[0] || null)} />
          </div>

          <div className="space-y-2">
            <Label>Product Images (select new files to add) <span className="text-destructive">*</span></Label>
            <Input type="file" multiple onChange={(e) => setImages(Array.from(e.target.files || []))} />
          </div>

          <div className="space-y-2">
            <Label>Video (optional)</Label>
            <Input type="file" onChange={(e) => setVideo(e.target.files?.[0] || null)} />
          </div>
        </div>

        {/* Fixed Footer */}
        <div className="bg-white p-4 shadow-t flex   bg-white p-4 shadow-t justify-center">
        <Button
          className="w-full  gradient-primary"
          onClick={handleSave}
          disabled={loading}
        >
          {loading ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      </DialogContent>
    </Dialog>
  );
}
