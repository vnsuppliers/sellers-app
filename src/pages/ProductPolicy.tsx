
import { useEffect, useState } from "react";
import { VendorLayout } from "../components/layout/VendorLayout";
import { ProductService } from "@/services/productPolicyService";


/* ===========================
   SKELETON ROW (PUT HERE)
=========================== */
function SkeletonRow() {
  return (
    <tr className="border-t animate-pulse">
      <td className="px-4 py-3">
        <div className="h-4 w-6 bg-gray-200 rounded"></div>
      </td>
      <td className="px-4 py-3">
        <div className="h-4 w-32 bg-gray-200 rounded"></div>
      </td>
      <td className="px-4 py-3">
        <div className="h-4 w-24 bg-gray-200 rounded"></div>
      </td>
      <td className="px-4 py-3">
        <div className="h-4 w-full bg-gray-200 rounded"></div>
      </td>
      <td className="px-4 py-3 text-center">
        <div className="h-6 w-16 bg-gray-200 rounded-full mx-auto"></div>
      </td>
    </tr>
  );
}

/* ===========================
   PAGE COMPONENT
=========================== */
export default function ProductPolicy() {
    
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPolicies();
  }, []);

  const fetchPolicies = async () => {
    try {
      const res = await ProductService.getProductPolicies();
      setPolicies(res || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <VendorLayout title="Products policies">
    <div className="w-full">
        <div className="bg-white shadow-sm border overflow-x-auto">
            <table className="w-full border-collapse">

            <thead className="bg-gray-100 text-gray-700">
                <tr>
                <th className="px-2 py-3 text-left">S.no</th>
                <th className="px-2 py-3 text-left">Title</th>
                <th className="px-2 py-3 text-left">Type</th>
                <th className="px-2 py-3 text-left">Description</th>
                <th className="px-2 py-3 text-center">Mandatory</th>
                </tr>
            </thead>

            <tbody>
                {loading
                ? Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
                : policies.map((policy, index) => (
                    <tr key={policy.id} className="border-t hover:bg-gray-50">
                        <td className="px-2 py-3">{index + 1}</td>
                        <td className="px-2 py-3 font-medium">{policy.policy_title}</td>
                        <td className="px-2 py-3 capitalize">{policy.policy_type}</td>
                        <td className="px-2 py-3 text-gray-600">{policy.description}</td>
                        <td className="px-2 py-3 text-center">
                        {policy.is_mandatory ? (
                            <span className="px-3 py-1 text-xs rounded-full bg-green-100 text-green-700">
                            Mandatory
                            </span>
                        ) : (
                            <span className="px-3 py-1 text-xs rounded-full bg-gray-200 text-gray-600">
                            Optional
                            </span>
                        )}
                        </td>
                    </tr>
                    ))}
            </tbody>

            </table>

            {!loading && policies.length === 0 && (
            <div className="p-6 text-center text-gray-500">No policies available</div>
            )}

        </div>
    </div>
    </VendorLayout>
  );

}
