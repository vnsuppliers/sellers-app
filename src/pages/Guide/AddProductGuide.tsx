import { VendorLayout } from "@/components/layout/VendorLayout";

export default function AddProductGuide() {
  return (
    <VendorLayout title="How to Add a Product">
      <div className="space-y-8 p-6">

        {/* ================= INTRO ================= */}
        <div className="bg-card border rounded-xl p-6">
          <h2 className="text-xl font-semibold mb-2">
            Add Product – Seller Guide
          </h2>
          <p className="text-muted-foreground text-sm">
            Follow these steps carefully to list your product successfully.
          </p>
        </div>

        {/* ================= FLOW DIAGRAM ================= */}
        <div className="bg-card border rounded-xl p-6">
          <h3 className="font-semibold mb-4">Product Listing Flow</h3>

          <div className="overflow-x-auto">
            <svg width="900" height="120">
              {[
                "Basic Info",
                "Pricing",
                "Stock",
                "Images",
                "Description",
                "Review & Publish",
              ].map((step, i) => (
                <g key={i}>
                  <rect
                    x={i * 150 + 10}
                    y={20}
                    rx={10}
                    ry={10}
                    width={130}
                    height={50}
                    fill="#e5e7eb"
                  />
                  <text
                    x={i * 150 + 75}
                    y={50}
                    textAnchor="middle"
                    fontSize="12"
                    fill="#111"
                  >
                    {step}
                  </text>

                  {i !== 5 && (
                    <line
                      x1={i * 150 + 140}
                      y1={45}
                      x2={i * 150 + 160}
                      y2={45}
                      stroke="#6b7280"
                      strokeWidth="2"
                    />
                  )}
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* ================= BASIC DETAILS ================= */}
        <div className="bg-card border rounded-xl p-6">
          <h3 className="font-semibold mb-4">Step 1: Basic Product Details</h3>

          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><b>Name:</b> Product title shown to customers</li>
            <li><b>Slug:</b> Auto-generated from name</li>
            <li><b>Brand:</b> Official brand name</li>
            <li><b>SKU:</b> Auto-generated unique code</li>
          </ul>
        </div>

        {/* ================= DIMENSIONS ================= */}
        <div className="bg-card border rounded-xl p-6">
          <h3 className="font-semibold mb-4">Step 2: Weight & Dimensions</h3>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="border rounded p-3">Weight</div>
            <div className="border rounded p-3">Height</div>
            <div className="border rounded p-3">Breadth</div>
            <div className="border rounded p-3">Length</div>
          </div>
        </div>

        {/* ================= PRICING ================= */}
        <div className="bg-card border rounded-xl p-6">
          <h3 className="font-semibold mb-4">Step 3: Pricing</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="border rounded p-3">
              <b>Original Price</b>
              <p className="text-muted-foreground">
                MRP or actual price
              </p>
            </div>
            <div className="border rounded p-3">
              <b>Selling Price</b>
              <p className="text-muted-foreground">
                Final customer price
              </p>
            </div>
          </div>
        </div>

        {/* ================= STOCK ================= */}
        <div className="bg-card border rounded-xl p-6">
          <h3 className="font-semibold mb-4">Step 4: Stock Management</h3>

          <ul className="text-sm text-muted-foreground space-y-1">
            <li>Stock Quantity</li>
            <li>Stock Status (In Stock / Out of Stock)</li>
            <li>Product Status (Active / Inactive)</li>
          </ul>
        </div>

        {/* ================= PRODUCT IMAGES ================= */}
        <div className="bg-card border rounded-xl p-6">
          <h3 className="font-semibold mb-4">Step 5: Product Images & Video</h3>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-32 border rounded flex items-center justify-center text-muted-foreground text-sm"
              >
                Image {i}
              </div>
            ))}
          </div>

          <p className="text-sm text-muted-foreground mt-3">
            Upload clear images and optional product video.
          </p>
        </div>

        {/* ================= DESCRIPTION ================= */}
        <div className="bg-card border rounded-xl p-6">
          <h3 className="font-semibold mb-4">Step 6: Description & Specs</h3>

          <div className="space-y-3 text-sm">
            <div className="border rounded p-3">
              <b>Small Description</b>
              <p className="text-muted-foreground">
                Short summary shown near title
              </p>
            </div>

            <div className="border rounded p-3">
              <b>Description</b>
              <p className="text-muted-foreground">
                Detailed product explanation
              </p>
            </div>

            <div className="border rounded p-3">
              <b>Specifications</b>
              <p className="text-muted-foreground">
                Technical details (key-value)
              </p>
            </div>
          </div>
        </div>

        {/* ================= FINAL ================= */}
        <div className="bg-card border rounded-xl p-6">
          <h3 className="font-semibold mb-2">Final Step</h3>
          <p className="text-sm text-muted-foreground">
            Review all details and submit your product for approval.
          </p>
        </div>

      </div>
    </VendorLayout>
  );
}
