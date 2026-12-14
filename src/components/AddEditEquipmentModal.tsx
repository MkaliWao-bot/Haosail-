import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, RefreshCw, Sparkles, X } from 'lucide-react';
import { Category, PowerSource, Product } from '../types/machinery';
import { CATEGORIES_CONFIG } from '../data/machineryData';
import { CreateCatalogProductInput } from '../context/CatalogOverridesContext';
import {
  ImageSourcePicker,
  PhotoAnalysisStartMeta,
  UploadedPhotoMeta,
} from './ImageSourcePicker';
import {
  analyzeMachineSpecifications,
  saveMachineAiReference,
} from '../utils/googleDriveClient';

interface AddEditEquipmentModalProps {
  isOpen: boolean;
  editingProduct?: Product | null;
  onClose: () => void;
  onSubmit: (
    input: CreateCatalogProductInput,
    existingProductId?: string
  ) => Promise<{ ok: boolean; error?: string }>;
}

const DIVISION_OPTIONS = CATEGORIES_CONFIG.filter((c) => c.id !== 'all') as Array<{
  id: Exclude<Category, 'all'>;
  label: string;
  subCategories?: Array<{ id: string; label: string }>;
}>;

type AiStatusState =
  | { state: 'idle' }
  | { state: 'analyzing'; message: string; readingLabel: string }
  | {
      state: 'done';
      message: string;
      visualReferenceSummary: string;
      filledCount: number;
      analyzedImage: boolean;
      analyzedName: boolean;
    }
  | { state: 'error'; message: string };

export const AddEditEquipmentModal: React.FC<AddEditEquipmentModalProps> = ({
  isOpen,
  editingProduct,
  onClose,
  onSubmit,
}) => {
  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState<Exclude<Category, 'all'>>('woodworking');
  const [subCategory, setSubCategory] = useState('');
  const [priceKes, setPriceKes] = useState('185000');
  const [originalPriceKes, setOriginalPriceKes] = useState('');
  const [stockCount, setStockCount] = useState('6');
  const [inStock, setInStock] = useState(true);
  const [freightTier, setFreightTier] = useState<Product['freightTier']>('freight-ltl');
  const [isFreeFreight, setIsFreeFreight] = useState(true);
  const [powerSource, setPowerSource] = useState<PowerSource>('3-phase-400v');
  const [image, setImage] = useState('');
  const [motor, setMotor] = useState('4.0 kW Industrial Induction Motor');
  const [voltage, setVoltage] = useState('415V / 3-Phase 50Hz');
  const [amperage, setAmperage] = useState('16A');
  const [capacity, setCapacity] = useState('Commercial Production Duty');
  const [footprint, setFootprint] = useState('1450 x 900 x 1150 mm');
  const [weightLbs, setWeightLbs] = useState('420');
  const [warrantyYears, setWarrantyYears] = useState('2');
  const [description, setDescription] = useState('');
  const [featuresText, setFeaturesText] = useState(
    'Heavy cast-iron worktable for zero vibration\nKenya grid thermal overload & emergency stop\nBacked by Nairobi Industrial Area spare parts'
  );
  const [includedText, setIncludedText] = useState(
    'Main Machine Assembly\nStandard Tooling & Guard Kit\nOperator Manual & Calibration Certificate'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [aiStatus, setAiStatus] = useState<AiStatusState>({ state: 'idle' });
  const [aiHighlightedFields, setAiHighlightedFields] = useState<Set<string>>(new Set());

  const touchedFieldsRef = useRef<Set<string>>(new Set());
  const lastUploadedFileNameRef = useRef<string>('');
  const lastInlinePreviewRef = useRef<string | undefined>(undefined);
  const lastVisualRefSummaryRef = useRef<string>('');
  const lastAnalyzedSignatureRef = useRef<string>('');
  const hasNewUploadInSessionRef = useRef<boolean>(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const markTouched = (field: string) => {
    touchedFieldsRef.current.add(field);
  };

  useEffect(() => {
    if (!isOpen) {
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
      return;
    }

    touchedFieldsRef.current = new Set();
    lastUploadedFileNameRef.current = '';
    lastInlinePreviewRef.current = undefined;
    lastVisualRefSummaryRef.current = '';
    lastAnalyzedSignatureRef.current = '';
    hasNewUploadInSessionRef.current = false;
    setAiStatus({ state: 'idle' });
    setAiHighlightedFields(new Set());
    setErrorMsg(null);

    if (editingProduct) {
      setSku(editingProduct.sku);
      setName(editingProduct.name);
      setSubtitle(editingProduct.subtitle);
      setCategory(
        editingProduct.category === 'all' ? 'woodworking' : editingProduct.category
      );
      setSubCategory(editingProduct.subCategory || '');
      setPriceKes(String(editingProduct.price));
      setOriginalPriceKes(
        editingProduct.originalPrice ? String(editingProduct.originalPrice) : ''
      );
      setStockCount(String(editingProduct.stockCount));
      setInStock(editingProduct.inStock);
      setFreightTier(editingProduct.freightTier);
      setIsFreeFreight(editingProduct.isFreeFreight);
      setPowerSource(editingProduct.powerSource);
      setImage(editingProduct.image);
      setMotor(editingProduct.specs.motor);
      setVoltage(editingProduct.specs.voltage);
      setAmperage(editingProduct.specs.amperage);
      setCapacity(editingProduct.specs.capacity);
      setFootprint(editingProduct.specs.footprint);
      setWeightLbs(String(editingProduct.specs.weightLbs));
      setWarrantyYears(String(editingProduct.specs.warrantyYears));
      setDescription(editingProduct.description);
      setFeaturesText(editingProduct.features.join('\n'));
      setIncludedText(editingProduct.includedItems.join('\n'));
    } else {
      setSku('HS-NEW-101');
      setName('');
      setSubtitle('');
      setCategory('woodworking');
      setSubCategory('');
      setPriceKes('185000');
      setOriginalPriceKes('');
      setStockCount('6');
      setInStock(true);
      setFreightTier('freight-ltl');
      setIsFreeFreight(true);
      setPowerSource('3-phase-400v');
      setImage('');
      setMotor('4.0 kW Industrial Induction Motor');
      setVoltage('415V / 3-Phase 50Hz');
      setAmperage('16A');
      setCapacity('Commercial Production Duty');
      setFootprint('1450 x 900 x 1150 mm');
      setWeightLbs('420');
      setWarrantyYears('2');
      setDescription('');
      setFeaturesText(
        'Heavy cast-iron worktable for zero vibration\nKenya grid thermal overload & emergency stop\nBacked by Nairobi Industrial Area spare parts'
      );
      setIncludedText(
        'Main Machine Assembly\nStandard Tooling & Guard Kit\nOperator Manual & Calibration Certificate'
      );
    }
  }, [isOpen, editingProduct]);

  const runBackgroundSpecAnalysis = useCallback(
    async (opts: {
      imageUrl?: string;
      inlineImageDataUrl?: string;
      fileName?: string;
      machineTitleOverride?: string;
      forceOverwriteSpecs?: boolean;
    }) => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      const targetImage = (opts.imageUrl ?? image).trim();
      const targetInlinePreview = opts.inlineImageDataUrl ?? lastInlinePreviewRef.current;
      const targetTitle = (opts.machineTitleOverride ?? name).trim();
      const targetFileName = opts.fileName ?? lastUploadedFileNameRef.current;

      if (!targetImage && !targetInlinePreview && !targetTitle) return;

      lastAnalyzedSignatureRef.current = `${targetImage}::${targetTitle}`;

      const hasAnyVisual = Boolean(targetImage || targetInlinePreview);
      const readingLabel =
        hasAnyVisual && targetTitle
          ? `Reading tool photo + tool name "${targetTitle}"`
          : hasAnyVisual
            ? 'Reading uploaded tool photo'
            : `Reading tool name "${targetTitle}"`;

      setAiStatus({
        state: 'analyzing',
        readingLabel,
        message: `${readingLabel} — fast-identifying specs...`,
      });

      try {
        const analysis = await analyzeMachineSpecifications(
          {
            imageUrl: targetImage || undefined,
            inlineImageDataUrl: targetInlinePreview || undefined,
            fileName: targetFileName || undefined,
            machineTitle: targetTitle || undefined,
            categoryHint: category,
          },
          controller.signal
        );

        if (controller.signal.aborted) return;

        const force = Boolean(opts.forceOverwriteSpecs);
        const touched = touchedFieldsRef.current;
        const filled = new Set<string>();

        const canFill = (field: string, isCurrentlyEmpty = false) =>
          force
            ? !touched.has(field) || field !== 'name'
            : !touched.has(field) && (!editingProduct || isCurrentlyEmpty);

        if (!touched.has('sku') && (!editingProduct || !sku.trim())) {
          setSku(analysis.suggestedSku);
          filled.add('sku');
        }
        if (!touched.has('name') && (!editingProduct || !name.trim())) {
          setName(analysis.detectedModelName);
          filled.add('name');
        }
        if (canFill('subtitle', !subtitle.trim())) {
          setSubtitle(analysis.subtitle);
          filled.add('subtitle');
        }
        if (!touched.has('category') && !editingProduct) {
          setCategory(analysis.category);
          filled.add('category');
        }
        if (!touched.has('subCategory') && (!editingProduct || !subCategory)) {
          setSubCategory(analysis.subCategory);
          filled.add('subCategory');
        }
        if (!touched.has('priceKes') && !editingProduct && analysis.estimatedPriceKes > 0) {
          setPriceKes(String(analysis.estimatedPriceKes));
          filled.add('priceKes');
        }
        if (force || (!touched.has('powerSource') && !editingProduct)) {
          setPowerSource(analysis.powerSource);
          filled.add('powerSource');
        }
        if (force || (!touched.has('freightTier') && !editingProduct)) {
          setFreightTier(analysis.freightTier);
          filled.add('freightTier');
        }
        if (force || canFill('motor', !motor.trim())) {
          setMotor(analysis.motor);
          filled.add('motor');
        }
        if (force || canFill('voltage', !voltage.trim())) {
          setVoltage(analysis.voltage);
          filled.add('voltage');
        }
        if (force || canFill('amperage', !amperage.trim())) {
          setAmperage(analysis.amperage);
          filled.add('amperage');
        }
        if (force || canFill('capacity', !capacity.trim())) {
          setCapacity(analysis.capacity);
          filled.add('capacity');
        }
        if (force || canFill('footprint', !footprint.trim())) {
          setFootprint(analysis.footprint);
          filled.add('footprint');
        }
        if (force || (!touched.has('weightLbs') && !editingProduct)) {
          setWeightLbs(String(analysis.weightLbs));
          filled.add('weightLbs');
        }
        if (force || (!touched.has('warrantyYears') && !editingProduct)) {
          setWarrantyYears(String(analysis.warrantyYears));
          filled.add('warrantyYears');
        }
        if (force || canFill('description', !description.trim())) {
          setDescription(analysis.description);
          filled.add('description');
        }
        if (
          analysis.features.length > 0 &&
          (force || canFill('featuresText', !featuresText.trim()))
        ) {
          setFeaturesText(analysis.features.join('\n'));
          filled.add('featuresText');
        }
        if (
          analysis.includedItems.length > 0 &&
          (force || canFill('includedText', !includedText.trim()))
        ) {
          setIncludedText(analysis.includedItems.join('\n'));
          filled.add('includedText');
        }

        lastVisualRefSummaryRef.current = analysis.visualReferenceSummary || analysis.confidenceNote;
        setAiHighlightedFields(filled);
        setAiStatus({
          state: 'done',
          message: analysis.confidenceNote,
          visualReferenceSummary: analysis.visualReferenceSummary,
          filledCount: filled.size,
          analyzedImage: analysis.analyzedImage,
          analyzedName: analysis.analyzedName,
        });
      } catch (err: unknown) {
        if (controller.signal.aborted) return;
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setAiStatus({
          state: 'error',
          message:
            err instanceof Error
              ? err.message
              : 'AI specification assistant could not analyze this tool.',
        });
      }
    },
    [
      amperage,
      capacity,
      category,
      description,
      editingProduct,
      featuresText,
      footprint,
      image,
      includedText,
      motor,
      name,
      sku,
      subCategory,
      subtitle,
      voltage,
    ]
  );

  // Automatically re-read both tool photo + user-typed tool name when Tool Name is entered/refined
  useEffect(() => {
    if (!isOpen) return;
    if (!touchedFieldsRef.current.has('name')) return;
    const cleanName = name.trim();
    const cleanImage = image.trim();
    if (cleanName.length < 3 || (!cleanImage && !lastInlinePreviewRef.current)) return;
    if (editingProduct && !hasNewUploadInSessionRef.current) return;

    const sig = `${cleanImage}::${cleanName}`;
    if (sig === lastAnalyzedSignatureRef.current) return;

    const timer = setTimeout(() => {
      void runBackgroundSpecAnalysis({
        imageUrl: cleanImage || undefined,
        inlineImageDataUrl: lastInlinePreviewRef.current,
        machineTitleOverride: cleanName,
        forceOverwriteSpecs: false,
      });
    }, 450);

    return () => clearTimeout(timer);
  }, [isOpen, name, image, editingProduct, runBackgroundSpecAnalysis]);

  const handlePhotoUploadStart = (meta: PhotoAnalysisStartMeta) => {
    hasNewUploadInSessionRef.current = true;
    lastUploadedFileNameRef.current = meta.fileName;
    if (meta.inlineImageDataUrl) {
      lastInlinePreviewRef.current = meta.inlineImageDataUrl;
    }
    void runBackgroundSpecAnalysis({
      imageUrl: meta.driveThumbnailUrl,
      inlineImageDataUrl: meta.inlineImageDataUrl,
      fileName: meta.fileName,
      forceOverwriteSpecs: false,
    });
  };

  const handlePhotoUploaded = (meta: UploadedPhotoMeta) => {
    hasNewUploadInSessionRef.current = true;
    lastUploadedFileNameRef.current = meta.fileName;
    if (meta.analysisAlreadyStarted) {
      lastAnalyzedSignatureRef.current = `${meta.url}::${name.trim()}`;
      return;
    }
    lastInlinePreviewRef.current = undefined;
    void runBackgroundSpecAnalysis({
      imageUrl: meta.url,
      fileName: meta.fileName,
      forceOverwriteSpecs: false,
    });
  };

  if (!isOpen) return null;

  const selectedCategoryObj =
    DIVISION_OPTIONS.find((c) => c.id === category) || DIVISION_OPTIONS[0];
  const subCatOptions = (selectedCategoryObj.subCategories || []).filter(
    (s) => !s.id.startsWith('all-')
  );
  const selectedSubObj = subCatOptions.find((s) => s.id === subCategory);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const parsedPrice = Number(priceKes);
    const parsedStock = Number(stockCount);
    const parsedWeight = Number(weightLbs);
    const parsedWarranty = Number(warrantyYears);

    if (!sku.trim() || sku.trim().length < 2) {
      setErrorMsg('Enter a valid SKU code (minimum 2 characters).');
      return;
    }
    if (!name.trim() || name.trim().length < 2) {
      setErrorMsg('Enter the machine model name.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 100 || parsedPrice > 50_000_000) {
      setErrorMsg('Price must be between KES 100 and KES 50,000,000.');
      return;
    }
    if (!Number.isFinite(parsedStock) || parsedStock < 0 || parsedStock > 10_000) {
      setErrorMsg('Yard stock count must be between 0 and 10,000.');
      return;
    }
    if (!image.trim()) {
      setErrorMsg('Upload a machine photo from your PC or import one from Google Drive.');
      return;
    }

    setIsSubmitting(true);
    try {
      const features = featuresText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 12);
      const includedItems = includedText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 12);

      const res = await onSubmit(
        {
          sku: sku.trim(),
          name: name.trim(),
          subtitle: subtitle.trim() || `${selectedCategoryObj.label} equipment ready for dispatch`,
          category,
          categoryLabel: selectedCategoryObj.label,
          subCategory: selectedSubObj?.id,
          subCategoryLabel: selectedSubObj?.label,
          priceKes: parsedPrice,
          originalPriceKes: originalPriceKes ? Number(originalPriceKes) : undefined,
          stockCount: parsedStock,
          inStock,
          freightTier,
          isFreeFreight,
          isNewArrival: true,
          image: image.trim(),
          powerSource,
          motor: motor.trim(),
          voltage: voltage.trim(),
          amperage: amperage.trim(),
          capacity: capacity.trim(),
          footprint: footprint.trim(),
          weightLbs: Number.isFinite(parsedWeight) && parsedWeight >= 1 ? parsedWeight : 250,
          warrantyYears:
            Number.isFinite(parsedWarranty) && parsedWarranty >= 1 ? parsedWarranty : 2,
          description:
            description.trim() ||
            `${name.trim()} stocked in Nairobi Industrial Area for nationwide Kenyan workshop deployment.`,
          features,
          includedItems,
        },
        editingProduct?.id
      );

      if (res.ok) {
        // Persist latest tool name + image visual reference for Technical Desk lookup
        void saveMachineAiReference({
          sku: sku.trim().toUpperCase(),
          machineName: name.trim(),
          imageUrl: image.trim(),
          category: selectedCategoryObj.label,
          capacity: capacity.trim(),
          motor: motor.trim(),
          voltage: voltage.trim(),
          features,
          visualReferenceSummary:
            lastVisualRefSummaryRef.current ||
            `${name.trim()} (${sku.trim().toUpperCase()}): ${capacity.trim()}, ${motor.trim()}, ${voltage.trim()}.`,
          analyzedImage: Boolean(image.trim()),
        });
        onClose();
      } else {
        setErrorMsg(res.error || 'Failed to save catalog item.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const aiFieldRing = (field: string) =>
    aiHighlightedFields.has(field)
      ? 'border-sky-500/60 dark:border-sky-400/50 ring-1 ring-sky-500/20'
      : 'border-[#E2E4E8] dark:border-[#262A33]';

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={editingProduct ? 'Edit Equipment Listing' : 'Add New Equipment'}
    >
      <div
        className="fixed inset-0 bg-[#0D0F12]/75 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 flex flex-col w-full max-w-4xl max-h-[92vh] overflow-hidden rounded-lg border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#15181E] text-[#111315] dark:text-[#F3F4F6] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E2E4E8] dark:border-[#262A33] bg-[#F6F6F4] dark:bg-[#111318] px-6 py-4 shrink-0">
          <div>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#004B97] dark:text-sky-400 block">
              Catalog Inventory Manager
            </span>
            <h3 className="font-display text-base font-bold text-[#111315] dark:text-white">
              {editingProduct ? `Edit Equipment: ${editingProduct.sku}` : 'Add New Equipment to Catalog'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close equipment form"
            className="rounded-md p-1.5 text-[#5A606B] dark:text-slate-400 hover:bg-[#E2E4E8] dark:hover:bg-[#262A33] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
          {errorMsg && (
            <div className="flex items-start gap-2 rounded-md border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-3 text-rose-800 dark:text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Core Identity & Tool Name (paired right above Photo for immediate Image + Name AI reading) */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
            <div className="sm:col-span-5">
              <label className="block font-medium text-[#5A606B] dark:text-slate-300 mb-1">
                Tool / Machine Name *
              </label>
              <input
                type="text"
                required
                maxLength={140}
                value={name}
                onChange={(e) => {
                  markTouched('name');
                  setName(e.target.value);
                }}
                placeholder="e.g. HaoSail CNC-1325 Industrial Router"
                className={`w-full rounded-sm border bg-white dark:bg-[#0D0F12] px-3 py-2 text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none ${aiFieldRing('name')}`}
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block font-medium text-[#5A606B] dark:text-slate-300 mb-1">
                Model SKU *
              </label>
              <input
                type="text"
                required
                maxLength={40}
                value={sku}
                onChange={(e) => {
                  markTouched('sku');
                  setSku(e.target.value);
                }}
                placeholder="HS-CNC-1325"
                className={`w-full rounded-sm border bg-white dark:bg-[#0D0F12] px-3 py-2 font-mono text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none ${aiFieldRing('sku')}`}
              />
            </div>

            <div className="sm:col-span-4">
              <label className="block font-medium text-[#5A606B] dark:text-slate-300 mb-1">
                Division Category *
              </label>
              <select
                value={category}
                onChange={(e) => {
                  markTouched('category');
                  markTouched('subCategory');
                  setCategory(e.target.value as Exclude<Category, 'all'>);
                  setSubCategory('');
                }}
                className={`w-full rounded-sm border bg-white dark:bg-[#0D0F12] px-3 py-2 text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none cursor-pointer ${aiFieldRing('category')}`}
              >
                {DIVISION_OPTIONS.map((div) => (
                  <option key={div.id} value={div.id}>
                    {div.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Unified Machine Photo Source Picker (PC Upload + Google Drive) */}
          <ImageSourcePicker
            compact
            value={image}
            onChange={(nextUrl) => {
              if (!nextUrl) {
                lastInlinePreviewRef.current = undefined;
              }
              setImage(nextUrl);
            }}
            onPhotoUploadStart={handlePhotoUploadStart}
            onPhotoUploaded={handlePhotoUploaded}
            isAnalyzingAi={aiStatus.state === 'analyzing'}
            label="Equipment Photo (PC & Google Drive)"
          />

          {/* Background AI Specification & Visual Reference Bar */}
          <div
            className={`flex flex-col gap-2 rounded-lg border px-3.5 py-2.5 transition-colors ${
              aiStatus.state === 'analyzing'
                ? 'border-[#004B97]/40 bg-[#004B97]/8 dark:bg-sky-500/10 text-[#004B97] dark:text-sky-200'
                : aiStatus.state === 'done'
                  ? 'border-emerald-500/35 bg-emerald-500/8 text-emerald-800 dark:text-emerald-200'
                  : aiStatus.state === 'error'
                    ? 'border-rose-500/40 bg-rose-500/8 text-rose-800 dark:text-rose-200'
                    : 'border-[#E2E4E8] dark:border-[#262A33] bg-[#F6F6F4]/70 dark:bg-[#111318]/80 text-[#5A606B] dark:text-slate-300'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                {aiStatus.state === 'analyzing' ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#004B97] dark:text-sky-400" />
                ) : aiStatus.state === 'done' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : aiStatus.state === 'error' ? (
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                ) : (
                  <Sparkles className="h-4 w-4 shrink-0 text-[#004B97] dark:text-sky-400" />
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[#111315] dark:text-white text-[11px]">
                      {aiStatus.state === 'analyzing'
                        ? aiStatus.readingLabel
                        : aiStatus.state === 'done'
                          ? `AI Filled ${aiStatus.filledCount} Specs & Saved Reference`
                          : aiStatus.state === 'error'
                            ? 'AI Specification Assistant Notice'
                            : 'AI Tool Reader Ready (Photo + Name)'}
                    </span>

                    {aiStatus.state === 'done' && (
                      <span className="font-mono text-[10px] text-emerald-700 dark:text-emerald-300">
                        {aiStatus.analyzedImage && aiStatus.analyzedName
                          ? '[Read: Tool Photo + Tool Name]'
                          : aiStatus.analyzedImage
                            ? '[Read: Tool Photo — enter Tool Name above to refine]'
                            : '[Read: Tool Name]'}
                      </span>
                    )}
                  </div>
                  <span className="block truncate text-[11px] opacity-90">
                    {aiStatus.state === 'idle'
                      ? 'Reads both the uploaded tool photo and tool name to populate Key Features, Working Capacity, and save a reference for Technical Desk AI.'
                      : aiStatus.message}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={aiStatus.state === 'analyzing' || (!image.trim() && !name.trim())}
                onClick={() => void runBackgroundSpecAnalysis({ forceOverwriteSpecs: true })}
                className="btn-press inline-flex items-center gap-1.5 rounded-md border border-[#004B97]/35 bg-white dark:bg-[#171B22] hover:border-[#004B97] px-3 py-1.5 text-[11px] font-semibold text-[#004B97] dark:text-sky-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
              >
                <RefreshCw
                  className={`h-3 w-3 ${aiStatus.state === 'analyzing' ? 'animate-spin' : ''}`}
                />
                <span>
                  {aiStatus.state === 'analyzing'
                    ? 'Reading...'
                    : aiStatus.state === 'done'
                      ? 'Re-read Photo & Name'
                      : 'Read Photo & Name'}
                </span>
              </button>
            </div>

            {aiStatus.state === 'done' && aiStatus.visualReferenceSummary && (
              <div className="rounded-md border border-emerald-500/20 bg-white/55 dark:bg-[#0D0F12]/45 px-2.5 py-1.5 text-[11px] text-[#111315] dark:text-slate-200">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300 mr-1.5">
                  Saved AI Reference:
                </span>
                <span>{aiStatus.visualReferenceSummary}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
            <div className="sm:col-span-8">
              <label className="block font-medium text-[#5A606B] dark:text-slate-300 mb-1">
                Short Engineering Subtitle *
              </label>
              <input
                type="text"
                required
                maxLength={200}
                value={subtitle}
                onChange={(e) => {
                  markTouched('subtitle');
                  setSubtitle(e.target.value);
                }}
                placeholder="4-spindle precision timber profiling with variable feed drive"
                className={`w-full rounded-sm border bg-white dark:bg-[#0D0F12] px-3 py-2 text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none ${aiFieldRing('subtitle')}`}
              />
            </div>

            <div className="sm:col-span-4">
              <label className="block font-medium text-[#5A606B] dark:text-slate-300 mb-1">
                Sub-Category (Optional)
              </label>
              <select
                value={subCategory}
                onChange={(e) => {
                  markTouched('subCategory');
                  setSubCategory(e.target.value);
                }}
                className={`w-full rounded-sm border bg-white dark:bg-[#0D0F12] px-3 py-2 text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none cursor-pointer ${aiFieldRing('subCategory')}`}
              >
                <option value="">General Division Equipment</option>
                {subCatOptions.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Pricing, Stock & Logistics */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 border-y border-[#E2E4E8] dark:border-[#262A33] py-4">
            <div>
              <label className="block font-medium text-[#5A606B] dark:text-slate-300 mb-1">
                Cash Price (KES) *
              </label>
              <input
                type="number"
                required
                min={100}
                max={50000000}
                value={priceKes}
                onChange={(e) => {
                  markTouched('priceKes');
                  setPriceKes(e.target.value);
                }}
                className={`w-full rounded-sm border bg-white dark:bg-[#0D0F12] px-3 py-2 font-mono tabular-nums text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none ${aiFieldRing('priceKes')}`}
              />
            </div>

            <div>
              <label className="block font-medium text-[#5A606B] dark:text-slate-300 mb-1">
                List / Old Price (KES)
              </label>
              <input
                type="number"
                min={0}
                max={50000000}
                value={originalPriceKes}
                onChange={(e) => setOriginalPriceKes(e.target.value)}
                placeholder="Optional"
                className="w-full rounded-sm border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#0D0F12] px-3 py-2 font-mono tabular-nums text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-medium text-[#5A606B] dark:text-slate-300 mb-1">
                Yard Stock Units *
              </label>
              <input
                type="number"
                required
                min={0}
                max={10000}
                value={stockCount}
                onChange={(e) => setStockCount(e.target.value)}
                className="w-full rounded-sm border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#0D0F12] px-3 py-2 font-mono tabular-nums text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-medium text-[#5A606B] dark:text-slate-300 mb-1">
                Freight Class *
              </label>
              <select
                value={freightTier}
                onChange={(e) => {
                  markTouched('freightTier');
                  setFreightTier(e.target.value as Product['freightTier']);
                }}
                className={`w-full rounded-sm border bg-white dark:bg-[#0D0F12] px-2.5 py-2 text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none cursor-pointer ${aiFieldRing('freightTier')}`}
              >
                <option value="standard-ground">Standard Van</option>
                <option value="freight-ltl">Commercial LTL</option>
                <option value="heavy-freight">Heavy Tailgate</option>
              </select>
            </div>

            <div>
              <label className="block font-medium text-[#5A606B] dark:text-slate-300 mb-1">
                Power Supply *
              </label>
              <select
                value={powerSource}
                onChange={(e) => {
                  markTouched('powerSource');
                  setPowerSource(e.target.value as PowerSource);
                }}
                className={`w-full rounded-sm border bg-white dark:bg-[#0D0F12] px-2.5 py-2 text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none cursor-pointer ${aiFieldRing('powerSource')}`}
              >
                <option value="3-phase-400v">400V 3-Phase</option>
                <option value="corded-230v">230V Single-Phase</option>
                <option value="engine-manual">Diesel / Manual</option>
                <option value="cordless-18v">Cordless Battery</option>
              </select>
            </div>
          </div>

          {/* Availability Toggles */}
          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-[#111315] dark:text-slate-200">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => setInStock(e.target.checked)}
                className="rounded border-slate-300 text-[#004B97] cursor-pointer"
              />
              <span>In Stock &amp; Ready for Nairobi Dispatch</span>
            </label>

            <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-[#111315] dark:text-slate-200">
              <input
                type="checkbox"
                checked={isFreeFreight}
                onChange={(e) => setIsFreeFreight(e.target.checked)}
                className="rounded border-slate-300 text-[#004B97] cursor-pointer"
              />
              <span>Include Free Regional Freight</span>
            </label>
          </div>

          {/* Engineering Specifications */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-[#E2E4E8] dark:border-[#262A33] pt-4">
            <div>
              <label className="block font-medium text-[#5A606B] dark:text-slate-300 mb-1">
                Motor / Engine
              </label>
              <input
                type="text"
                maxLength={100}
                value={motor}
                onChange={(e) => {
                  markTouched('motor');
                  setMotor(e.target.value);
                }}
                className={`w-full rounded-sm border bg-white dark:bg-[#0D0F12] px-2.5 py-1.5 text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none ${aiFieldRing('motor')}`}
              />
            </div>
            <div>
              <label className="block font-medium text-[#5A606B] dark:text-slate-300 mb-1">
                Voltage
              </label>
              <input
                type="text"
                maxLength={80}
                value={voltage}
                onChange={(e) => {
                  markTouched('voltage');
                  setVoltage(e.target.value);
                }}
                className={`w-full rounded-sm border bg-white dark:bg-[#0D0F12] px-2.5 py-1.5 font-mono text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none ${aiFieldRing('voltage')}`}
              />
            </div>
            <div>
              <label className="block font-medium text-[#5A606B] dark:text-slate-300 mb-1">
                Amperage
              </label>
              <input
                type="text"
                maxLength={60}
                value={amperage}
                onChange={(e) => {
                  markTouched('amperage');
                  setAmperage(e.target.value);
                }}
                className={`w-full rounded-sm border bg-white dark:bg-[#0D0F12] px-2.5 py-1.5 font-mono text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none ${aiFieldRing('amperage')}`}
              />
            </div>
            <div>
              <label className="block font-medium text-[#5A606B] dark:text-slate-300 mb-1">
                Weight (lbs)
              </label>
              <input
                type="number"
                min={1}
                max={100000}
                value={weightLbs}
                onChange={(e) => {
                  markTouched('weightLbs');
                  setWeightLbs(e.target.value);
                }}
                className={`w-full rounded-sm border bg-white dark:bg-[#0D0F12] px-2.5 py-1.5 font-mono tabular-nums text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none ${aiFieldRing('weightLbs')}`}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="flex items-center justify-between font-medium text-[#5A606B] dark:text-slate-300 mb-1">
                <span>Working Capacity</span>
                {aiHighlightedFields.has('capacity') && (
                  <span className="font-mono text-[10px] text-sky-600 dark:text-sky-400">
                    AI filled
                  </span>
                )}
              </label>
              <input
                type="text"
                maxLength={120}
                value={capacity}
                onChange={(e) => {
                  markTouched('capacity');
                  setCapacity(e.target.value);
                }}
                className={`w-full rounded-sm border bg-white dark:bg-[#0D0F12] px-2.5 py-1.5 text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none ${aiFieldRing('capacity')}`}
              />
            </div>
            <div>
              <label className="block font-medium text-[#5A606B] dark:text-slate-300 mb-1">
                Footprint
              </label>
              <input
                type="text"
                maxLength={100}
                value={footprint}
                onChange={(e) => {
                  markTouched('footprint');
                  setFootprint(e.target.value);
                }}
                className={`w-full rounded-sm border bg-white dark:bg-[#0D0F12] px-2.5 py-1.5 font-mono text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none ${aiFieldRing('footprint')}`}
              />
            </div>
            <div>
              <label className="block font-medium text-[#5A606B] dark:text-slate-300 mb-1">
                Warranty (Years)
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={warrantyYears}
                onChange={(e) => {
                  markTouched('warrantyYears');
                  setWarrantyYears(e.target.value);
                }}
                className={`w-full rounded-sm border bg-white dark:bg-[#0D0F12] px-2.5 py-1.5 font-mono tabular-nums text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none ${aiFieldRing('warrantyYears')}`}
              />
            </div>
          </div>

          {/* Description & Bullet Lists */}
          <div className="space-y-3 border-t border-[#E2E4E8] dark:border-[#262A33] pt-4">
            <div>
              <label className="block font-medium text-[#5A606B] dark:text-slate-300 mb-1">
                Technical Description
              </label>
              <textarea
                rows={2}
                maxLength={1500}
                value={description}
                onChange={(e) => {
                  markTouched('description');
                  setDescription(e.target.value);
                }}
                placeholder="Commercial workshop specification overview..."
                className={`w-full rounded-sm border bg-white dark:bg-[#0D0F12] px-3 py-2 text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none ${aiFieldRing('description')}`}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="flex items-center justify-between font-medium text-[#5A606B] dark:text-slate-300 mb-1">
                  <span>Key Features (one per line, max 12)</span>
                  {aiHighlightedFields.has('featuresText') && (
                    <span className="font-mono text-[10px] text-sky-600 dark:text-sky-400">
                      AI filled
                    </span>
                  )}
                </label>
                <textarea
                  rows={4}
                  value={featuresText}
                  onChange={(e) => {
                    markTouched('featuresText');
                    setFeaturesText(e.target.value);
                  }}
                  className={`w-full rounded-sm border bg-white dark:bg-[#0D0F12] px-3 py-2 text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none ${aiFieldRing('featuresText')}`}
                />
              </div>
              <div>
                <label className="flex items-center justify-between font-medium text-[#5A606B] dark:text-slate-300 mb-1">
                  <span>Included in Crate (one per line, max 12)</span>
                  {aiHighlightedFields.has('includedText') && (
                    <span className="font-mono text-[10px] text-sky-600 dark:text-sky-400">
                      AI filled
                    </span>
                  )}
                </label>
                <textarea
                  rows={4}
                  value={includedText}
                  onChange={(e) => {
                    markTouched('includedText');
                    setIncludedText(e.target.value);
                  }}
                  className={`w-full rounded-sm border bg-white dark:bg-[#0D0F12] px-3 py-2 text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none ${aiFieldRing('includedText')}`}
                />
              </div>
            </div>
          </div>

          {/* Sticky Action Footer */}
          <div className="flex items-center justify-end gap-3 border-t border-[#E2E4E8] dark:border-[#262A33] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#1C2029] px-4 py-2 font-medium text-[#5A606B] dark:text-slate-300 hover:text-[#111315] dark:hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-press rounded-md bg-[#004B97] hover:bg-[#003B78] px-5 py-2 font-semibold text-white cursor-pointer disabled:opacity-60"
            >
              {isSubmitting
                ? 'Saving to Catalog...'
                : editingProduct
                  ? 'Save Changes'
                  : 'Publish to Live Storefront'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
