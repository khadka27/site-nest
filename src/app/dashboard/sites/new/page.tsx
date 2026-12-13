"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import CustomSelect from "@/components/ui/CustomSelect";
import { SITE_DOMAIN, getSubdomainHost, getSubdomainUrl } from "@/lib/domain";
import {
  UploadCloud,
  FileArchive,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Globe,
  ShieldCheck,
  ExternalLink,
  FolderTree,
  ImageIcon,
  Leaf,
  ShieldAlert,
  Sparkles,
  Zap,
} from "lucide-react";

interface Category {
  id: string;
  name: string;
  slug: string;
}

export default function NewProductMicrositePage() {
  const router = useRouter();

  const [categories, setCategories] = useState<Category[]>([]);
  const [isAdminUser, setIsAdminUser] = useState<boolean | null>(null);
  const [name, setName] = useState("");
  const [subdomain, setSubdomain] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [productImage, setProductImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [isDeploying, setIsDeploying] = useState(false);
  const [deployStep, setDeployStep] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deployedProduct, setDeployedProduct] = useState<{ id: string; subdomain: string; slug?: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Check authentication and admin permissions
    fetch("/api/auth/session")
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated && (data.user?.role === "ADMIN" || data.user?.role === "SUPER_ADMIN")) {
          setIsAdminUser(true);
        } else {
          setIsAdminUser(false);
        }
      })
      .catch(() => setIsAdminUser(false));

    // Load botanical categories
    fetch("/api/admin/categories")
      .then((res) => res.json())
      .then((data) => {
        if (data.categories) setCategories(data.categories);
      })
      .catch(() => {});
  }, []);

  const handleNameChange = (val: string) => {
    setName(val);
    if (!subdomain || subdomain === name.toLowerCase().replace(/[^a-z0-9-]/g, "-")) {
      const suggested = val
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");
      setSubdomain(suggested);
    }
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const dropped = e.dataTransfer.files[0];
      if (dropped.name.toLowerCase().endsWith(".zip")) {
        setFile(dropped);
        setError(null);
      } else {
        setError("Please upload a valid .zip archive file.");
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selected = e.target.files[0];
      if (selected.name.toLowerCase().endsWith(".zip")) {
        setFile(selected);
        setError(null);
      } else {
        setError("Please upload a valid .zip archive file.");
      }
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const img = e.target.files[0];
      if (img.type.startsWith("image/")) {
        setProductImage(img);
        setImagePreview(URL.createObjectURL(img));
        setError(null);
      } else {
        setError("Please select a valid image file (PNG, JPG, JPEG, WebP, AVIF).");
      }
    }
  };

  const handleImageDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const img = e.dataTransfer.files[0];
      if (img.type.startsWith("image/")) {
        setProductImage(img);
        setImagePreview(URL.createObjectURL(img));
        setError(null);
      } else {
        setError("Please select a valid image file (PNG, JPG, JPEG, WebP, AVIF).");
      }
    }
  };

  const handleDeploy = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Please enter a product name");
      return;
    }
    if (!subdomain.trim()) {
      setError("Please choose a product subdomain");
      return;
    }
    if (!file) {
      setError("Please select or drop a valid ZIP archive containing the product microsite");
      return;
    }

    setIsDeploying(true);
    setDeployStep("Creating botanical product record...");

    try {
      // Step 1: Create Website/Product
      const siteRes = await fetch("/api/sites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          subdomain: subdomain.toLowerCase().trim(),
          categoryId: categoryId || undefined,
          description: description.trim() || undefined,
        }),
      });

      const siteData = await siteRes.json();
      if (!siteRes.ok) {
        throw new Error(siteData.error || "Failed to create product record");
      }

      const site = siteData.website;
      setDeployStep("Uploading ZIP archive & auto-compressing product images to WebP...");

      // Step 2: Upload ZIP & Product Image
      const formData = new FormData();
      formData.append("file", file);
      formData.append("changeLog", "Initial botanical release v1");
      if (productImage) {
        formData.append("productImage", productImage);
      }

      const uploadRes = await fetch(`/api/sites/${site.id}/upload`, {
        method: "POST",
        body: formData,
      });

      const uploadData = await uploadRes.json();
      if (!uploadRes.ok) {
        throw new Error(uploadData.error || "Failed to upload and validate ZIP archive");
      }

      setDeployStep("Extracting static assets & converting archive images to WebP...");

      // Step 3: Poll status
      let attempts = 0;
      const pollInterval = setInterval(async () => {
        attempts++;
        try {
          const checkRes = await fetch(`/api/sites/${site.id}`);
          const checkData = await checkRes.json();
          if (checkData.website?.status === "LIVE") {
            clearInterval(pollInterval);
            setIsDeploying(false);
            setDeployedProduct({ id: site.id, subdomain: site.subdomain, slug: site.slug });
          } else if (checkData.website?.status === "FAILED") {
            clearInterval(pollInterval);
            setIsDeploying(false);
            setError("Deployment failed during file extraction or index.html validation.");
          } else if (attempts > 8) {
            clearInterval(pollInterval);
            setIsDeploying(false);
            setDeployedProduct({ id: site.id, subdomain: site.subdomain, slug: site.slug });
          }
        } catch {
          // ignore
        }
      }, 1000);
    } catch (err: unknown) {
      setIsDeploying(false);
      setDeployStep(null);
      setError(err instanceof Error ? err.message : "Deployment failed");
    }
  };

  // If user is a viewer (not admin), show restricted access card
  if (isAdminUser === false) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center space-y-6">
        <div className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-8 space-y-4 shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F3F4F6] dark:bg-[#18181B] text-[#111827] dark:text-white">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h2 className="text-2xl font-bold text-[#111827] dark:text-[#F9FAFB]">
            Administrator Privileges Required
          </h2>
          <p className="text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed max-w-lg mx-auto">
            Public visitors and standard users cannot upload static packages. Only verified administrators can register botanical products and deploy subdomains.
          </p>
          <div className="pt-4 flex items-center justify-center gap-3">
            <button
              onClick={() => router.push("/products")}
              className="rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-white dark:hover:bg-[#E5E7EB] px-5 py-2.5 text-xs font-semibold text-white dark:text-[#111827] transition-colors shadow-xs cursor-pointer"
            >
              Browse catalog
            </button>
            <button
              onClick={() => router.push("/login")}
              className="rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#18181B] px-5 py-2.5 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#27272A] transition-colors cursor-pointer"
            >
              Sign in as admin
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Title */}
      <div>
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] px-3.5 py-1 text-xs font-semibold text-[#4B5563] dark:text-[#D4D4D8] shadow-xs mb-3">
          <Leaf className="h-3.5 w-3.5 text-[#10B981]" />
          <span>Admin Subdomain Deployment</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
          Register Product & Deploy Subdomain
        </h1>
        <p className="mt-1.5 text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed max-w-2xl">
          Upload the product&apos;s static microsite ZIP and packaging imagery. All images are compressed and converted to WebP automatically.
        </p>
      </div>

      {/* ZIP Structure Guide */}
      <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-[#111827] dark:text-[#F9FAFB]">
          <FolderTree className="h-4 w-4 text-[#6B7280] dark:text-[#A1A1AA]" />
          <span>Recommended ZIP Archive Structure</span>
        </div>

        <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
          Place <code className="font-mono text-[#111827] dark:text-[#F9FAFB] font-semibold">index.html</code> at the root alongside <code className="font-mono text-[#111827] dark:text-[#F9FAFB]">images/</code>, <code className="font-mono text-[#111827] dark:text-[#F9FAFB]">css/</code>, and <code className="font-mono text-[#111827] dark:text-[#F9FAFB]">js/</code>:
        </p>

        <div className="rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#09090B] p-4 font-mono text-xs text-[#111827] dark:text-[#D4D4D8] overflow-x-auto">
          <pre>{`supplement-package.zip
├── index.html           <- Primary product landing page
├── styles.css           <- Custom styling (or inside css/)
├── app.js               <- Client scripts (or inside js/)
└── images/              <- PNG/JPG files auto-convert to .webp
    ├── bottle-render.png -> bottle-render.webp
    ├── purity-seal.jpg   -> purity-seal.webp
    └── herbal-source.jpg -> herbal-source.webp`}</pre>
        </div>

        <div className="flex items-center gap-2.5 text-xs text-[#059669] dark:text-[#10B981] bg-[#ECFDF5] dark:bg-[#10B981]/10 px-3.5 py-2.5 rounded-xl border border-[#10B981]/25">
          <Zap className="h-4 w-4 shrink-0" />
          <span><strong>Automatic WebP pipeline:</strong> Raster images inside your ZIP convert to compressed .webp during extraction.</span>
        </div>
      </div>

      {/* Success banner if deployed */}
      {deployedProduct && (
        <div className="rounded-2xl border border-[#10B981]/30 bg-white dark:bg-[#121214] p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-3 text-[#059669] dark:text-[#10B981]">
            <CheckCircle2 className="h-6 w-6" />
            <h3 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">Product Microsite Live</h3>
          </div>
          <p className="text-sm text-[#6B7280] dark:text-[#A1A1AA]">
            The product is provisioned, images are converted to WebP, and the subdomain is live:
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#F9FAFB] dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A] rounded-xl p-4">
            <div className="font-mono text-sm text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2">
              <Globe className="h-4 w-4 text-[#10B981]" />
              <span>{getSubdomainHost(deployedProduct.subdomain)}</span>
            </div>
            <div className="flex items-center gap-3">
              <a
                href={`/s/${deployedProduct.subdomain}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-white dark:hover:bg-[#E5E7EB] px-4 py-2 text-xs font-semibold text-white dark:text-[#111827] transition-colors shadow-xs"
              >
                Open subdomain
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={() => router.push(`/products/${deployedProduct.slug || deployedProduct.subdomain}`)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] px-4 py-2 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#18181B] transition-colors cursor-pointer"
              >
                View lab specs
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Form */}
      {!deployedProduct && (
        <form onSubmit={handleDeploy} className="space-y-6">
          {error && (
            <div className="rounded-xl border border-[#EF4444]/30 bg-[#FEF2F2] dark:bg-[#EF4444]/10 p-4 flex items-start gap-3 text-[#DC2626] dark:text-[#F87171] text-sm shadow-xs">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <div>
                <p className="font-semibold">Deployment error</p>
                <p className="mt-0.5 text-xs">{error}</p>
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 sm:p-8 space-y-6 shadow-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Product Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">
                  Product name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Pure Marine Collagen Peptides"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2.5 text-sm text-[#111827] dark:text-[#F9FAFB] placeholder-[#9CA3AF] focus:border-[#111827] dark:focus:border-white focus:outline-none"
                />
              </div>

              {/* Category */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">
                  Health goal category
                </label>
                <CustomSelect
                  value={categoryId}
                  onChange={(val) => setCategoryId(val)}
                  placeholder="Select a category..."
                  options={categories.map((c) => ({
                    value: c.id,
                    label: c.name,
                  }))}
                />
              </div>
            </div>

            {/* Subdomain Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">
                Product subdomain *
              </label>
              <div className="flex rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] overflow-hidden focus-within:border-[#111827] dark:focus-within:border-white">
                <input
                  type="text"
                  required
                  placeholder="collagen"
                  value={subdomain}
                  onChange={(e) => setSubdomain(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                  className="flex-1 bg-transparent px-3.5 py-2.5 text-sm text-[#111827] dark:text-[#F9FAFB] placeholder-[#9CA3AF] focus:outline-none font-mono"
                />
                <span className="flex items-center px-4 bg-[#F3F4F6] dark:bg-[#27272A] text-xs font-mono text-[#6B7280] dark:text-[#D4D4D8] border-l border-[#E5E7EB] dark:border-[#27272A]">
                  .{SITE_DOMAIN}
                </span>
              </div>
              <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA]">
                Dedicated address: <span className="font-mono text-[#111827] dark:text-[#F9FAFB]">{getSubdomainUrl(subdomain || "your-product")}</span>
              </p>
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">
                Formulation & active bioactives description
              </label>
              <textarea
                rows={2}
                placeholder="e.g. Wild-caught hydrolyzed marine collagen types I & III with natural hyaluronic acid and vitamin C..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2.5 text-sm text-[#111827] dark:text-[#F9FAFB] placeholder-[#9CA3AF] focus:border-[#111827] dark:focus:border-white focus:outline-none"
              />
            </div>

            {/* PRODUCT IMAGE UPLOAD */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">
                  Product image (auto-compress to WebP)
                </label>
                <span className="text-[11px] font-mono text-[#059669] dark:text-[#10B981] bg-[#ECFDF5] dark:bg-[#10B981]/10 px-2.5 py-0.5 rounded-full border border-[#10B981]/25">
                  Auto WebP
                </span>
              </div>

              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleImageDrop}
                onClick={() => imageInputRef.current?.click()}
                className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 cursor-pointer transition-all ${
                  productImage
                    ? "border-[#111827] dark:border-white bg-[#F9FAFB] dark:bg-[#18181B]"
                    : "border-[#E5E7EB] dark:border-[#27272A] hover:border-[#9CA3AF] dark:hover:border-[#52525B] bg-[#F9FAFB]/60 dark:bg-[#18181B]/60"
                }`}
              >
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageSelect}
                  className="hidden"
                />

                {imagePreview ? (
                  <div className="flex flex-col sm:flex-row items-center gap-4 w-full">
                    <div className="h-24 w-24 rounded-xl overflow-hidden border border-[#E5E7EB] dark:border-[#27272A] bg-white shrink-0 shadow-xs">
                      <img src={imagePreview} alt="Product Preview" className="h-full w-full object-cover" />
                    </div>
                    <div className="space-y-1 text-center sm:text-left flex-1">
                      <p className="text-sm font-semibold text-[#111827] dark:text-[#F9FAFB]">{productImage?.name}</p>
                      <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA]">
                        {productImage ? (productImage.size / 1024).toFixed(1) : 0} KB • Converts to optimized WebP
                      </p>
                      <span className="inline-block text-xs font-medium text-[#111827] dark:text-white underline">
                        Choose another image
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="text-center space-y-2">
                    <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3F4F6] dark:bg-[#27272A] text-[#6B7280] dark:text-[#A1A1AA]">
                      <ImageIcon className="h-5 w-5" />
                    </div>
                    <p className="text-sm font-semibold text-[#111827] dark:text-[#F9FAFB]">
                      Upload product packaging image, or <span className="underline">browse</span>
                    </p>
                    <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA]">
                      PNG, JPG, JPEG, AVIF • Auto-converted to WebP
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Drag & Drop ZIP Dropzone */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">
                Product static website ZIP archive *
              </label>
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleFileDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 cursor-pointer transition-all ${
                  file
                    ? "border-[#111827] dark:border-white bg-[#F9FAFB] dark:bg-[#18181B]"
                    : "border-[#E5E7EB] dark:border-[#27272A] hover:border-[#9CA3AF] dark:hover:border-[#52525B] bg-[#F9FAFB]/60 dark:bg-[#18181B]/60"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".zip"
                  onChange={handleFileSelect}
                  className="hidden"
                />

                {file ? (
                  <div className="text-center space-y-2">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#111827] text-white dark:bg-white dark:text-[#111827]">
                      <FileArchive className="h-6 w-6" />
                    </div>
                    <p className="text-sm font-semibold text-[#111827] dark:text-[#F9FAFB]">{file.name}</p>
                    <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA]">
                      {(file.size / (1024 * 1024)).toFixed(2)} MB • Ready to deploy
                    </p>
                    <span className="inline-block text-xs font-medium text-[#111827] dark:text-white underline">
                      Choose a different archive
                    </span>
                  </div>
                ) : (
                  <div className="text-center space-y-2">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F3F4F6] dark:bg-[#27272A] text-[#6B7280] dark:text-[#A1A1AA]">
                      <UploadCloud className="h-6 w-6" />
                    </div>
                    <p className="text-sm font-semibold text-[#111827] dark:text-[#F9FAFB]">
                      Drag & drop your product ZIP here, or <span className="underline">browse</span>
                    </p>
                    <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA]">
                      HTML, CSS, JS, images, fonts (max 50MB)
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Security checklist note */}
            <div className="rounded-xl bg-[#F9FAFB] dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A] p-4 flex items-start gap-3 text-xs text-[#6B7280] dark:text-[#A1A1AA]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#10B981] mt-0.5" />
              <div>
                <p className="font-semibold text-[#111827] dark:text-[#F9FAFB]">Automatic extraction & WebP optimization</p>
                <p className="mt-0.5 leading-relaxed">
                  Archives must contain <code className="text-[#111827] dark:text-[#F9FAFB] font-mono">index.html</code>. Raster images inside the archive convert automatically to compressed <code className="text-[#111827] dark:text-[#F9FAFB] font-mono">.webp</code>.
                </p>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => router.push("/admin")}
              className="rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#18181B] px-5 py-2.5 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#27272A] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isDeploying || !file || !name}
              className="inline-flex items-center gap-2 rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-white dark:hover:bg-[#E5E7EB] px-6 py-2.5 text-xs font-semibold text-white dark:text-[#111827] disabled:opacity-50 disabled:cursor-not-allowed shadow-xs transition-all cursor-pointer"
            >
              {isDeploying ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{deployStep || "Deploying..."}</span>
                </>
              ) : (
                <>
                  <UploadCloud className="h-4 w-4" />
                  Deploy product microsite
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}