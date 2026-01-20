import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Save, X, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import bankService from "../../services/BankService";
import { useDropzone } from "react-dropzone";

export default function BankTab({ bankData, setBankData }: any) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [viewFile, setViewFile] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [fileError, setFileError] = useState("");

  const maxFileSize = 10 * 1024 * 1024; // 10MB

  useEffect(() => {
    const fetchBankDetails = async () => {
      try {
        const res = await bankService.getBankDetails();
        if (res.data) setBankData(res.data);
      } catch (err) {
        console.log(err);
        toast({ title: "Error fetching bank details", variant: "destructive" });
      } finally {
        setFetching(false);
      }
    };
    fetchBankDetails();
  }, []);

  const handleInputChange = (field: string, value: string) => {
    let processedValue = value;
    switch (field) {
      case "account_holder_name":
      case "bank_name":
      case "branch_name":
        processedValue = value.replace(/[^a-zA-Z\s]/g, "");
        break;
      case "account_number":
        processedValue = value.replace(/[^0-9]/g, "");
        break;
      case "ifsc_code":
        processedValue = value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
        break;
      case "upi_id":
        processedValue = value.replace(/[^a-zA-Z0-9@._-]/g, "");
        break;
    }
    setBankData({ ...bankData, [field]: processedValue });
  };

  // Dropzone setup
  const onDrop = (acceptedFiles: File[], rejectedFiles: any[]) => {
    if (rejectedFiles.length > 0) {
      setFileError(rejectedFiles[0].errors[0].message);
      return;
    }
    const file = acceptedFiles[0];
    setBankData({ ...bankData, bank_document: file });
    setFileError("");
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxSize: maxFileSize,
    multiple: false,
    accept: { "application/pdf": [".pdf"] },
  });

  const handleRemoveDocument = async () => {
    const confirmDelete = window.confirm("Are you sure you want to delete this document?");
    if (!confirmDelete) return;

    try {
      if (bankData.id && bankData.bank_document) {
        await bankService.removeBankDocument({ id: bankData.id });
      }
      setBankData({ ...bankData, bank_document: null, bank_document_url: null });
      toast({ title: "Document removed" });
    } catch {
      toast({ title: "Error removing document", variant: "destructive" });
    }
  };

  const handleViewFile = () => {
    if (bankData.bank_document instanceof File) {
      setViewFile(URL.createObjectURL(bankData.bank_document));
    } else if (bankData.bank_document) {
      setViewFile(`${import.meta.env.VITE_ASSET_BANK_DOCS_URL}/${bankData.bank_document}`);
    } else {
      toast({ title: "No document available", variant: "destructive" });
      return;
    }
    setShowModal(true);
  };

  const handleSaveBank = async () => {
    if (!bankData.account_holder_name || !bankData.account_number || !bankData.ifsc_code || !bankData.bank_name || !bankData.branch_name) {
      toast({ title: "Please fill all required fields", variant: "destructive" });
      return;
    }

    setLoading(true);
    const formData = new FormData();
    Object.entries(bankData).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        if (key === "bank_document" && value instanceof File) formData.append(key, value);
        else if (key !== "bank_document") formData.append(key, String(value));
      }
    });

    try {
      const res = await bankService.addUpdateBankDetails(formData);
      toast({ title: res.message });
      setBankData({
        ...bankData,
        ...res.data,
        bank_document: null,
        bank_document_url: res.data.bank_document || bankData.bank_document,
      });
    } catch {
      toast({ title: "Error saving details", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="rounded-xl border bg-card p-6 shadow-md space-y-4 animate-pulse">
        <div className="h-6 w-1/4 bg-gray-300 rounded"></div>
        <div className="grid gap-6 md:grid-cols-2">
          {Array(7).fill(0).map((_, i) => <div key={i} className="h-10 bg-gray-300 rounded"></div>)}
          <div className="h-12 bg-gray-300 rounded"></div>
        </div>
        <div className="h-10 w-32 bg-gray-300 rounded"></div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-card p-6 shadow-md space-y-6">
      <h3 className="mb-6 text-lg font-semibold">Bank & Payout Details</h3>

      <div className="grid gap-6 md:grid-cols-2">
        {[
          ["Account Holder Name", "account_holder_name"],
          ["Account Number", "account_number"],
          ["IFSC Code", "ifsc_code"],
          ["Bank Name", "bank_name"],
          ["Branch Name", "branch_name"],
        ].map(([label, field]) => (
          <div key={field} className="space-y-2">
            <Label>{label}</Label>
            <Input value={bankData[field] || ""} onChange={(e) => handleInputChange(field, e.target.value)} />
          </div>
        ))}

        <div className="space-y-2">
          <Label>UPI ID</Label>
          <Input value={bankData.upi_id || ""} onChange={(e) => handleInputChange("upi_id", e.target.value)} />
        </div>

        {/* Dropzone for Bank Document */}
        <div className="space-y-2">
          <Label>Bank Document (Optional)</Label>
          {(bankData.bank_document || bankData.bank_document) && (
            <div className="flex items-center gap-2 border rounded-md p-2">
              <span className="truncate text-muted-foreground">Document</span>
              <Button size="icon" onClick={handleViewFile}>
                <Eye className="w-4 h-4" />
              </Button>
              <Button size="icon" variant="destructive" onClick={handleRemoveDocument}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          )}

          <div
            {...getRootProps()}
            className={`flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-md cursor-pointer transition-colors ${
              isDragActive ? "border-blue-500 bg-blue-50" : "border-gray-300 bg-gray-50"
            }`}
          >
            <input {...getInputProps()} />
            <p className="text-sm text-muted-foreground">
              {isDragActive ? "Drop the file here..." : "Drag & drop PDF or click to select"}
            </p>
            <span className="text-xs text-muted-foreground mt-1">Max size: 10MB</span>
          </div>
          {fileError && <p className="text-destructive text-sm">{fileError}</p>}
        </div>
      </div>

      <Button className="mt-6" onClick={handleSaveBank} disabled={loading}>
        <Save className="mr-2 h-4 w-4" /> {loading ? "Saving..." : "Save Bank Details"}
      </Button>

      {/* Modal to preview PDF */}
      {showModal && viewFile && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white rounded-md p-4 max-w-5xl w-full max-h-[90vh] relative overflow-auto">
            <Button size="icon" onClick={() => setShowModal(false)} className="absolute top-2 right-2">
              <X className="w-4 h-4" />
            </Button>
            {viewFile.endsWith(".pdf") ? (
              <iframe src={viewFile} className="w-full h-[80vh]" title="Document Preview" />
            ) : (
              <img src={viewFile} alt="Preview" className="w-full object-contain max-h-[80vh]" />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
