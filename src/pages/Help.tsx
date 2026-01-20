import { useState } from "react";
import {
  Package,
  Truck,
  ShoppingCart,
  CreditCard,
  List,
  LifeBuoy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { HelpService } from "@/services/HelpService";
import { VendorLayout } from "@/components/layout/VendorLayout";

const helpCategories = [
  {
    title: "Products",
    icon: Package,
    items: [
      "Add or edit products",
      "Activate / deactivate product",
      "Product rejected issue",
    ],
  },
  {
    title: "Orders",
    icon: ShoppingCart,
    items: ["Order not showing", "Order cancelled wrongly"],
  },
  {
    title: "Shipping",
    icon: Truck,
    items: ["Delivery delay", "Return issue"],
  },
  {
    title: "Payments",
    icon: CreditCard,
    items: ["Payment delay", "Incorrect settlement"],
  },
  {
    title: "Listings",
    icon: List,
    items: ["Listing not visible", "Pricing mismatch"],
  },
];

export default function Help() {
  const [selectedIssue, setSelectedIssue] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);


const submitIssue = async () => {
  if (!selectedIssue || !message) return;

  setLoading(true);

  const payload = {
    issue: selectedIssue,
    description: message,
  };

  try {
    const res = await HelpService.submitHelpIssue(payload);

    if (res) {
      setSubmitted(true);
    }
  } finally {
    setLoading(false);
  }
};



  if (submitted) {
    return (
      <div className="p-6 max-w-3xl mx-auto text-center">
        <LifeBuoy className="h-10 w-10 mx-auto text-primary mb-3" />
        <h2 className="text-xl font-semibold">
          Issue saved successfully
        </h2>
        <p className="text-muted-foreground mt-2">
          This information is for help reference only.
        </p>
        <Button className="mt-4" onClick={() => {
          setSubmitted(false);
          setSelectedIssue(null);
          setMessage("");
        }}>
          Go back to Help Center
        </Button>
      </div>
    );
  }

  return (
    <VendorLayout title="Products">
      <div className="p-6 max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Help Center</h1>

        {/* HELP CATEGORIES */}
        {!selectedIssue && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {helpCategories.map((cat) => {
              const Icon = cat.icon;
              return (
                <div key={cat.title} className="border rounded-xl p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Icon className="h-5 w-5 text-primary" />
                    <h2 className="font-semibold">{cat.title}</h2>
                  </div>

                  <ul className="space-y-2">
                    {cat.items.map((item) => (
                      <li
                        key={item}
                        onClick={() => setSelectedIssue(item)}
                        className="cursor-pointer text-sm hover:text-primary"
                      >
                        • {item}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}

            <div
              onClick={() => setSelectedIssue("My issue is not listed")}
              className="border-dashed border rounded-xl p-5 cursor-pointer hover:border-primary"
            >
              <div className="flex items-center gap-2">
                <LifeBuoy className="h-5 w-5 text-primary" />
                <span className="font-semibold">My issue is not listed</span>
              </div>
            </div>
          </div>
        )}

        {/* ISSUE DETAILS */}
        {selectedIssue && (
          <div className="mt-10 border rounded-xl p-6">
            <h3 className="font-semibold mb-3">
              Describe Issue – {selectedIssue}
            </h3>

            <Textarea
              placeholder="Describe your issue for help reference..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />

            <div className="flex gap-3 mt-6">
              <Button variant="outline" onClick={() => setSelectedIssue(null)}>
                Back
              </Button>
              <Button
                disabled={!message || loading}
                onClick={submitIssue}
              >
                {loading ? "Saving..." : "Save"}
              </Button>

            </div>
          </div>
        )}
      </div>
    </VendorLayout>
  );

}
