import { useEffect, useState } from "react";
import { VendorLayout } from "@/components/layout/VendorLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Search,
  MoreVertical,
  Pencil,
  Trash2,
  Package,
  CheckCircle,
  XCircle,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import AddProductModal from "@/components/products/AddProductModal";
import EditProductModal from "@/components/products/EditProductModal";
import DeleteProductModal from "@/components/products/DeleteProductModal";
import { ProductService } from "@/services/ProductService";

interface Product {
  id: string;
  name: string;
  description: string;
  selling_price: string;
  original_price: string;
  stock_status: string;
  category_id: string;
  category?: any;
  product_images?: any[];
  thumbnail?: string;
  product_status: number;
  quantity: number;
}

export default function Products() {
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const [loading, setLoading] = useState(true);

  // Fetch products from backend
  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await ProductService.getUnApprovedProducts();
      setProducts(res ?? []);
    } catch (err) {
      toast({ title: "Failed to load products", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleProductAdded = (product: any) => {
    setProducts((prev) => [product, ...prev]);
  };

  const handleProductUpdated = (updated: any) => {
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const handleProductDeleted = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const filteredProducts = products.filter((p) =>
    p.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stripHtml = (html: string) => {
    const tmp = document.createElement("div");
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || "";
  };

  const handleToggleStatus = async (product: Product) => {
    try {
      const res = await ProductService.toggleProductStatus(product.id);

      if (!res || !res.success) {
        toast({
          title: "Failed to update product status",
          variant: "destructive",
        });
        return;
      }

      setProducts((prev) =>
        prev.map((p) =>
          p.id === product.id ? { ...p, product_status: res.new_status } : p
        )
      );

      toast({
        title:
          res.new_status === 1 ? "Product Activated" : "Product Deactivated",
      });
    } catch (err) {
      toast({
        title: "Something went wrong",
        variant: "destructive",
      });
    }
  };

  return (
    <VendorLayout title="Products">
      {/* Top Bar */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 sm:w-80"
          />
        </div>

        <Button
          className="gradient-primary"
          onClick={() => setAddModalOpen(true)}
        >
          Add Product
        </Button>
      </div>

      {/* Product Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {loading ? (
          // Skeleton Loader
          Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="animate-pulse group rounded-xl border bg-card p-4 shadow-card"
            >
              <div className="mb-4 h-40 w-full rounded-lg bg-gray-200" />
              <div className="h-4 w-3/4 bg-gray-200 rounded mb-2" />
              <div className="h-3 w-1/2 bg-gray-200 rounded mb-2" />
              <div className="mt-3 h-4 w-1/4 bg-gray-200 rounded" />
            </div>
          ))
        ) : filteredProducts.length > 0 ? (
          // Render actual products
          filteredProducts.map((product) => (
            <div
              key={product.id}
              className={`group rounded-xl border bg-card p-4 shadow-card transition
    ${product.product_status === 0 ? "opacity-60 grayscale" : ""}
  `}
            >
              <div className="relative mb-4 overflow-hidden rounded-lg bg-muted h-40">
                {/* Product Image */}
                {product.thumbnail ? (
                  <img
                    src={
                      product.thumbnail.startsWith("http")
                        ? product.thumbnail
                        : `${
                            import.meta.env.VITE_ASSET_PRODUCT_THUMBNAIL_URL
                          }/${product.thumbnail}`
                    }
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <img
                    src="/assets/images/no-cate-img.png"
                    alt="No Thumbnail"
                    className="h-full w-full object-cover"
                  />
                )}

                {/* Discount Badge */}
                {product.original_price && product.selling_price && (
                  <div className="absolute top-2 left-2 rounded-full bg-red-600 px-2 py-1 text-xs font-bold text-white shadow-md">
                    {Math.round(
                      ((parseFloat(product.original_price) -
                        parseFloat(product.selling_price)) /
                        parseFloat(product.original_price)) *
                        100
                    )}
                    % OFF
                  </div>
                )}

                {/* ✅ INACTIVE BADGE (THIS IS WHAT YOU ASKED) */}
                {product.product_status === 0 && (
                  <div className="absolute top-2 right-2 rounded bg-gray-900 px-2 py-1 text-xs font-semibold text-white">
                    Inactive
                  </div>
                )}

                {/* 3 DOT MENU */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="secondary"
                      size="icon"
                      className="absolute right-2 bottom-2 h-8 w-8 opacity-100"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent>
                    <DropdownMenuItem
                      onClick={() => {
                        setSelectedProduct(product);
                        setEditModalOpen(true);
                      }}
                    >
                      <Pencil className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      className="text-destructive"
                      onClick={() => {
                        setSelectedProduct(product);
                        setDeleteModalOpen(true);
                      }}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>

                    <div className="my-1 h-px bg-muted" />

                    {product.product_status === 1 ? (
                      <DropdownMenuItem
                        onClick={() => handleToggleStatus(product)}
                        className="text-orange-600"
                      >
                        <XCircle className="mr-2 h-4 w-4" />
                        Set Inactive
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem
                        onClick={() => handleToggleStatus(product)}
                        className="text-green-600"
                      >
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Set Active
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {/* Product Name */}
              <h3 className="font-semibold line-clamp-1">{product.name}</h3>

              {/* Category */}
              <p className="text-xs text-primary">
                Category: {product.category?.name ?? "N/A"}
              </p>

              {/* Price Section: Selling price first, original next to it */}
              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold text-primary">
                    ${product.selling_price}
                  </span>
                  {product.original_price &&
                    parseFloat(product.original_price) >
                      parseFloat(product.selling_price) && (
                      <span className="text-sm text-muted-foreground line-through">
                        ${product.original_price}
                      </span>
                    )}
                </div>
                <span
                  className={`rounded-full px-2 py-1 text-xs font-semibold ${
                    product.stock_status === "in_stock"
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {product.stock_status === "in_stock"
                    ? "In Stock"
                    : "Out of Stock"}
                </span>
              </div>
            </div>
          ))
        ) : (
          // No products found
          <div className="flex flex-col items-center justify-center py-12 col-span-full">
            <Package className="h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-medium">No products found</h3>
          </div>
        )}
      </div>

      {/* Modals */}
      <AddProductModal
        open={addModalOpen}
        onOpenChange={setAddModalOpen}
        onProductAdded={handleProductAdded}
      />

      {selectedProduct && (
        <EditProductModal
          open={editModalOpen}
          onOpenChange={(open) => {
            if (!open) setSelectedProduct(null);
            setEditModalOpen(open);
          }}
          product={selectedProduct}
          onProductUpdated={handleProductUpdated}
        />
      )}

      {selectedProduct && (
        <DeleteProductModal
          open={deleteModalOpen}
          onOpenChange={(open) => {
            if (!open) setSelectedProduct(null);
            setDeleteModalOpen(open);
          }}
          productId={selectedProduct.id}
          onProductDeleted={(id: string) => {
            handleProductDeleted(id);
            setDeleteModalOpen(false);
          }}
        />
      )}
    </VendorLayout>
  );
}
