import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import TiptapEditor from "@/components/editor/TiptapEditor";
import { ProductService } from "@/services/ProductService";
import { useToast } from "@/hooks/use-toast";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onProductAdded: (product: any) => void;
}

export default function AddProductModal({
  open,
  onOpenChange,
  onProductAdded,
}: Props) {
  const { toast } = useToast();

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
    stock_status: "in_stock",
    stock_quantity: "",
    product_status: "1",
    description: "",
    specifications: "",
  });

  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [images, setImages] = useState<File[]>([]);
  const [video, setVideo] = useState<File | null>(null);

  const inputClass =
    "w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

  const selectClass =
    "w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

  const fileClass =
    "w-full text-sm file:h-10 file:border-0 file:mr-3 file:px-4 file:rounded-md file:bg-primary file:text-primary-foreground hover:file:bg-primary/90";

  useEffect(() => {
    (async () => {
      try {
        const cats = await ProductService.getCategories();
        setCategories(cats ?? []);
      } catch {}
    })();
  }, []);

  const handleNumericInput =
    (field: string, allowDecimal = false) =>
    (e: any) => {
      let value = e.target.value;
      value = allowDecimal
        ? value.replace(/[^0-9.]/g, "")
        : value.replace(/[^0-9]/g, "");
      setForm({ ...form, [field]: value });
    };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const payload: any = { ...form, thumbnail, images, video };
      const created = await ProductService.addProduct(payload);
      onProductAdded(created);
      toast({ title: "Product added successfully" });
      onOpenChange(false);
    } catch (err: any) {
      toast({
        title: err?.response?.data?.message || "Failed to add product",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col p-0">
        <DialogHeader className="px-6 py-4 border-b">
          <DialogTitle>Add Product</DialogTitle>
        </DialogHeader>

        {/* BODY */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          <div>
            <Label>Category *</Label>
            <select
              className={selectClass}
              value={form.category_id}
              onChange={(e) =>
                setForm({ ...form, category_id: e.target.value })
              }
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label>Product Name *</Label>
            <Input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>

          <div>
            <Label>Description *</Label>
            <TiptapEditor content={form.description} onChange={(html) => setForm({ ...form, description: html })} />
          </div>

          <div>
            <Label>Specifications *</Label>
            <TiptapEditor content={form.specifications} onChange={(html) => setForm({ ...form, specifications: html })} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input className={inputClass} placeholder="Original Price" value={form.original_price} onChange={handleNumericInput("original_price", true)} />
            <Input className={inputClass} placeholder="Selling Price" value={form.selling_price} onChange={handleNumericInput("selling_price", true)} />
          </div>

          <div className="grid grid-cols-4 gap-4">
            <Input className={inputClass} placeholder="Weight" value={form.weight} onChange={handleNumericInput("weight", true)} />
            <Input className={inputClass} placeholder="Height" value={form.height} onChange={handleNumericInput("height", true)} />
            <Input className={inputClass} placeholder="Breadth" value={form.breadth} onChange={handleNumericInput("breadth", true)} />
            <Input className={inputClass} placeholder="Length" value={form.length} onChange={handleNumericInput("length", true)} />
          </div>

          <Input className={inputClass} placeholder="Stock Quantity" value={form.stock_quantity} onChange={handleNumericInput("stock_quantity")} />

          <select className={selectClass} value={form.product_status} onChange={(e) => setForm({ ...form, product_status: e.target.value })}>
            <option value="1">Active</option>
            <option value="0">Inactive</option>
          </select>

          <select className={selectClass} value={form.stock_status} onChange={(e) => setForm({ ...form, stock_status: e.target.value })}>
            <option value="in_stock">In Stock</option>
            <option value="out_of_stock">Out of Stock</option>
          </select>

          <div>
            <Label>Thumbnail *</Label>
            <Input type="file" className={fileClass} onChange={(e) => setThumbnail(e.target.files?.[0] || null)} />
          </div>

          <div>
            <Label>Product Images *</Label>
            <Input type="file" multiple className={fileClass} onChange={(e) => setImages(Array.from(e.target.files || []))} />
          </div>

          <div>
            <Label>Video</Label>
            <Input type="file" className={fileClass} onChange={(e) => setVideo(e.target.files?.[0] || null)} />
          </div>
        </div>

        {/* FOOTER */}
        <div className="px-6 py-4 border-t">
          <Button className="w-full gradient-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? "Saving..." : "Add Product"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
