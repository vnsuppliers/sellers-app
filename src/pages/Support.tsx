import { useState } from "react";
import {
  LifeBuoy,
  Mail,
  Phone,
  MessageCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useNavigate } from "react-router-dom";
import { SupportService } from "@/services/SupportService";
import { Upload, XCircle, FileText } from "lucide-react";
import { VendorLayout } from "@/components/layout/VendorLayout";

type ContactMethod = "email" | "call" | null;

export default function Support() {

  const navigate = useNavigate();

  const [issue, setIssue] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const [contactMethod, setContactMethod] = useState<ContactMethod>(null);
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");

  const [emailError, setEmailError] = useState("");
  const [mobileError, setMobileError] = useState("");

  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [loading, setLoading] = useState(false);


  const validateEmail = (value: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!value) return "Email is required";
    if (!emailRegex.test(value)) return "Enter a valid email address";
    return "";
  };

  const validateMobile = (value: string) => {
    const mobileRegex = /^[6-9]\d{9}$/;
    if (!value) return "Mobile number is required";
    if (!mobileRegex.test(value))
      return "Enter a valid 10-digit mobile number";
    return "";
  };

  const validateFile = (file: File) => {
    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
    ];

    const maxSize = 5 * 1024 * 1024;

    if (!allowedTypes.includes(file.type)) {
      return "Only PDF, JPG, JPEG, PNG, WEBP files are allowed";
    }

    if (file.size > maxSize) {
      return "File size must be less than 5 MB";
    }

    return "";
  };


  const isFormValid = () => {
    if (!issue || !message || !contactMethod) return false;

    if (contactMethod === "email") {
      return validateEmail(email) === "";
    }

    if (contactMethod === "call") {
      return validateMobile(mobile) === "";
    }

    return true;
  };

  const submitSupportRequest = async () => {
    if (!isFormValid() || loading) return;

    if (file) {
      const err = validateFile(file);
      if (err) {
        setFileError(err);
        return;
      }
    }

    if (contactMethod === "email") {
      const err = validateEmail(email);
      setEmailError(err);
      if (err) return;
    }

    if (contactMethod === "call") {
      const err = validateMobile(mobile);
      setMobileError(err);
      if (err) return;
    }

    // if (contactMethod === "chat") {
    //   navigate("/support/chat");
    //   return;
    // }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("issue", issue);
      formData.append("description", message);
      formData.append("contact_method", contactMethod);

      if (email) formData.append("email", email);
      if (mobile) formData.append("mobile_number", mobile);
      if (file) formData.append("attachment", file);

      const res = await SupportService.submitSupportIssue(formData);

      if (res) {
        setSubmitted(true);
      }
    } catch (error) {
      console.error("Support request failed", error);
    } finally {
      setLoading(false);
    }
  };


  const resetForm = () => {
    setIssue("");
    setMessage("");
    setContactMethod(null);
    setEmail("");
    setMobile("");
    setFile(null);

    setEmailError("");
    setMobileError("");
    setFileError("");

    setSubmitted(false);
  };


  if (submitted) {
    return (
      <div className="p-6 max-w-3xl mx-auto text-center">
        <LifeBuoy className="h-10 w-10 mx-auto text-primary mb-3" />
        <h2 className="text-xl font-semibold">
          Support request submitted
        </h2>
        <p className="text-muted-foreground mt-2">
          Our support team will contact you shortly.
        </p>
        <Button className="mt-4" onClick={resetForm}>
          Raise another request
        </Button>
      </div>
    );
  }

  return (
    <VendorLayout title="Products">
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Seller Support</h1>

      <div className="border rounded-xl p-6">
        {/* ISSUE */}
        <div className="mb-4">
          <label className="font-medium block mb-1">
            Issue <span className="text-red-500">*</span>
          </label>
          <Input
            placeholder="Briefly describe your issue"
            value={issue}
            onChange={(e) => setIssue(e.target.value)}
          />
        </div>

        {/* MESSAGE */}
        <div className="mb-6">
          <label className="font-medium block mb-1">
            Details <span className="text-red-500">*</span>
          </label>
          <Textarea
            placeholder="Provide full details so our support team can help you"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </div>

        {/* CONTACT METHOD */}
        <div className="mb-6">
          <p className="font-medium mb-3">
            Preferred contact method <span className="text-red-500">*</span>
          </p>

          <div className="flex gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="contact"
                checked={contactMethod === "email"}
                onChange={() => {
                  setContactMethod("email");
                  setMobile("");
                  setMobileError("");
                }}
              />
              <Mail className="h-4 w-4" /> Email
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="contact"
                checked={contactMethod === "call"}
                onChange={() => {
                  setContactMethod("call");
                  setEmail("");
                  setEmailError("");
                }}
              />
              <Phone className="h-4 w-4" /> Call
            </label>

            {/* <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="contact"
                checked={contactMethod === "chat"}
                onChange={() => setContactMethod("chat")}
              />
              <MessageCircle className="h-4 w-4" /> Chat
            </label> */}

          </div>

          {contactMethod === "email" && (
            <Input
              className="mt-3"
              placeholder="Registered email address"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setEmailError(validateEmail(e.target.value));
              }}
            />
          )}
          {emailError && (
            <p className="text-sm text-red-500 mt-1">{emailError}</p>
          )}

          {contactMethod === "call" && (
            <Input
              className="mt-3"
              placeholder="Working mobile number"
              value={mobile}
              onChange={(e) => {
                setMobile(e.target.value);
                setMobileError(validateMobile(e.target.value));
              }}
            />
          )}
          {mobileError && (
            <p className="text-sm text-red-500 mt-1">{mobileError}</p>
          )}
        </div>

        {/* OPTIONAL ATTACHMENT */}
        <div className="mb-6">
          <label className="font-medium block mb-2">
            Attachment <span className="text-destructive">(optional)</span>
          </label>

          <label
            className={`
              flex flex-col items-center justify-center gap-2
              border-2 border-dashed rounded-xl p-6 cursor-pointer
              transition
              ${fileError ? "border-red-500 bg-red-50" : "hover:border-primary"}
            `}
          >
            <Upload className={`h-6 w-6 ${fileError ? "text-red-500" : "text-muted-foreground"}`} />

            <p className="text-sm font-medium">
              Click to upload or drag & drop
            </p>

            <p className="text-xs text-destructive">
              PDF, JPG, JPEG, PNG, WEBP • Max 5MB
            </p>

            <Input
              type="file"
              className="hidden"
              accept=".pdf,.jpg,.jpeg,.png,.webp"
              onChange={(e) => {
                const selectedFile = e.target.files?.[0];

                if (!selectedFile) {
                  setFile(null);
                  setFileError("");
                  return;
                }

                const err = validateFile(selectedFile);
                if (err) {
                  setFile(null);
                  setFileError(err);
                } else {
                  setFile(selectedFile);
                  setFileError("");
                }
              }}
            />
          </label>

          {/* FILE PREVIEW */}
          {file && !fileError && (
            <div className="flex items-center justify-between mt-3 p-3 border rounded-lg bg-muted">
              <div className="flex items-center gap-2 text-sm">
                <FileText className="h-4 w-4 text-primary" />
                <span className="truncate max-w-[240px]">{file.name}</span>
              </div>

              <button
                type="button"
                onClick={() => setFile(null)}
                className="text-red-500 hover:text-red-600"
              >
                <XCircle className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* ERROR */}
          {fileError && (
            <p className="text-sm text-red-500 mt-2">
              {fileError}
            </p>
          )}
        </div>

        {/* ACTIONS */}
        <div className="flex justify-end">
          <Button
            disabled={!isFormValid() || loading}
            onClick={submitSupportRequest}
            className="min-w-[160px]"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg
                  className="h-4 w-4 animate-spin"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                  />
                </svg>
                Submitting...
              </span>
            ) : (
              "Contact Support"
            )}
          </Button>
        </div>
      </div>
    </div>
    </VendorLayout>
  );
}
