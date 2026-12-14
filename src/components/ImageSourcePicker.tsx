import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  HardDrive,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Search,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  connectGoogleDrive,
  createFastAiPreviewDataUrl,
  DriveImageFile,
  getCachedDriveToken,
  importDriveImageToServer,
  listGoogleDriveImages,
  uploadLocalMachineImage,
} from '../utils/googleDriveClient';

export interface PhotoAnalysisStartMeta {
  fileName: string;
  inlineImageDataUrl?: string;
  driveThumbnailUrl?: string;
  source: 'pc' | 'drive';
}

export interface UploadedPhotoMeta {
  url: string;
  fileName: string;
  source: 'pc' | 'drive';
  analysisAlreadyStarted?: boolean;
}

interface ImageSourcePickerProps {
  value: string;
  onChange: (nextUrl: string) => void;
  onPhotoUploadStart?: (meta: PhotoAnalysisStartMeta) => void;
  onPhotoUploaded?: (meta: UploadedPhotoMeta) => void;
  isAnalyzingAi?: boolean;
  compact?: boolean;
  label?: string;
}

export const ImageSourcePicker: React.FC<ImageSourcePickerProps> = ({
  value,
  onChange,
  onPhotoUploadStart,
  onPhotoUploaded,
  isAnalyzingAi = false,
  compact = false,
  label = 'Machine Photo (PC & Google Drive)',
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatusMsg, setUploadStatusMsg] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Google Drive state (unified inside the single upload tab)
  const [driveConnected, setDriveConnected] = useState(() => Boolean(getCachedDriveToken()));
  const [isConnectingDrive, setIsConnectingDrive] = useState(false);
  const [isLoadingDriveFiles, setIsLoadingDriveFiles] = useState(false);
  const [importingDriveId, setImportingDriveId] = useState<string | null>(null);
  const [driveSearchQuery, setDriveSearchQuery] = useState('');
  const [driveFiles, setDriveFiles] = useState<DriveImageFile[]>([]);
  const [showDriveBrowser, setShowDriveBrowser] = useState(() => Boolean(getCachedDriveToken()));

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const fetchDriveGallery = useCallback(async (search = '') => {
    setIsLoadingDriveFiles(true);
    setUploadError(null);
    try {
      const files = await listGoogleDriveImages(search);
      setDriveFiles(files);
      setDriveConnected(true);
    } catch (err: unknown) {
      if (err instanceof Error && err.message === 'DRIVE_AUTH_REQUIRED') {
        setDriveConnected(false);
        setDriveFiles([]);
      } else {
        setUploadError(err instanceof Error ? err.message : 'Unable to load Google Drive files.');
      }
    } finally {
      setIsLoadingDriveFiles(false);
    }
  }, []);

  useEffect(() => {
    if (showDriveBrowser && getCachedDriveToken() && driveFiles.length === 0) {
      void fetchDriveGallery(driveSearchQuery);
    }
  }, [showDriveBrowser, driveFiles.length, driveSearchQuery, fetchDriveGallery]);

  const handleLocalFileSelected = async (file: File | undefined | null) => {
    if (!file) return;
    setUploadError(null);
    setUploadStatusMsg(null);
    setIsUploading(true);
    try {
      // Kick off lightweight AI preview analysis in parallel while full image uploads
      const inlinePreview = await createFastAiPreviewDataUrl(file);
      onPhotoUploadStart?.({
        fileName: file.name,
        inlineImageDataUrl: inlinePreview,
        source: 'pc',
      });

      const uploaded = await uploadLocalMachineImage(file);
      onChange(uploaded.url);
      const kb = Math.max(1, Math.round(uploaded.bytes / 1024));
      setUploadStatusMsg(`Uploaded "${file.name}" (${kb} KB) to catalog media.`);
      onPhotoUploaded?.({
        url: uploaded.url,
        fileName: uploaded.fileName || file.name,
        source: 'pc',
        analysisAlreadyStarted: true,
      });
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : 'Unable to upload image file.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleConnectDriveClick = async () => {
    setUploadError(null);
    setUploadStatusMsg(null);
    setIsConnectingDrive(true);
    try {
      await connectGoogleDrive();
      setDriveConnected(true);
      setShowDriveBrowser(true);
      await fetchDriveGallery(driveSearchQuery);
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : 'Unable to connect Google Drive.');
    } finally {
      setIsConnectingDrive(false);
    }
  };

  const handleImportDriveFile = async (file: DriveImageFile) => {
    setUploadError(null);
    setUploadStatusMsg(null);
    setImportingDriveId(file.id);
    try {
      const imported = await importDriveImageToServer(file.id);
      onChange(imported.url);
      const kb = Math.max(1, Math.round(imported.bytes / 1024));
      setUploadStatusMsg(`Imported "${file.name}" (${kb} KB) from Google Drive.`);
      onPhotoUploaded?.({
        url: imported.url,
        fileName: imported.fileName || file.name,
        source: 'drive',
      });
    } catch (err: unknown) {
      if (err instanceof Error && err.message === 'DRIVE_AUTH_REQUIRED') {
        setDriveConnected(false);
        setUploadError('Google Drive session expired. Click Connect Google Drive to sign in again.');
      } else {
        setUploadError(err instanceof Error ? err.message : 'Failed to import image from Google Drive.');
      }
    } finally {
      setImportingDriveId(null);
    }
  };

  return (
    <div className="space-y-3 rounded-lg border border-[#E2E4E8] dark:border-[#262A33] bg-[#F6F6F4]/60 dark:bg-[#111318]/75 p-3.5">
      {/* Unified Single Tab Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E4E8] dark:border-[#262A33] pb-2.5">
        <div className="inline-flex items-center gap-2">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#004B97]/12 text-[#004B97] dark:bg-sky-500/15 dark:text-sky-400">
            <ImageIcon className="h-3.5 w-3.5" />
          </span>
          <span className="font-semibold text-[#111315] dark:text-white text-xs">
            {label}
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-md border border-[#004B97]/25 bg-[#004B97]/8 dark:bg-sky-500/10 px-2.5 py-1 font-mono text-[10px] font-medium text-[#004B97] dark:text-sky-300">
          <Upload className="h-3 w-3" />
          <span>Upload from PC &amp; Google Drive</span>
        </span>
      </div>

      {uploadError && (
        <div className="flex items-start gap-2 rounded-md border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-2.5 text-[11px] text-rose-800 dark:text-rose-200">
          <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
          <span>{uploadError}</span>
        </div>
      )}

      {uploadStatusMsg && (
        <div className="flex items-start gap-2 rounded-md border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 p-2 text-[11px] text-emerald-800 dark:text-emerald-200">
          <Check className="h-3.5 w-3.5 shrink-0 mt-0.5" />
          <span>{uploadStatusMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-start">
        {/* Combined PC Upload + Google Drive Workspace */}
        <div className="md:col-span-8 space-y-2.5">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const dropped = e.dataTransfer.files?.[0];
              void handleLocalFileSelected(dropped);
            }}
            className={`flex flex-col items-center justify-center rounded-md border-2 border-dashed px-4 text-center transition-colors ${
              compact ? 'py-3.5' : 'py-5'
            } ${
              isDragging
                ? 'border-[#004B97] bg-[#004B97]/5 dark:bg-sky-900/15'
                : 'border-[#D1D5DB] dark:border-[#2E3440] bg-white/85 dark:bg-[#0D0F12]/80'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={(e) => void handleLocalFileSelected(e.target.files?.[0])}
            />

            {isUploading ? (
              <div className="flex flex-col items-center gap-2 text-xs text-[#004B97] dark:text-sky-400">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span className="font-medium">Optimizing &amp; uploading photo...</span>
              </div>
            ) : (
              <>
                <Upload className="h-4.5 w-4.5 text-[#004B97] dark:text-sky-400 mb-1" />
                <p className="text-xs font-semibold text-[#111315] dark:text-white">
                  Drag &amp; drop a photo here, upload from PC, or import from Google Drive
                </p>
                <p className="mt-0.5 text-[11px] text-[#5A606B] dark:text-slate-400">
                  JPG, PNG, WebP, or GIF · Auto-triggers AI spec detection on upload
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="btn-press inline-flex items-center gap-1.5 rounded-md bg-[#004B97] hover:bg-[#003B78] px-3.5 py-1.5 text-[11px] font-semibold text-white cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload from PC</span>
                  </button>

                  {!driveConnected ? (
                    <button
                      type="button"
                      disabled={isConnectingDrive}
                      onClick={() => void handleConnectDriveClick()}
                      className="btn-press inline-flex items-center gap-2 rounded-md border border-[#D1D5DB] dark:border-[#2E3440] bg-white hover:bg-[#F8FAFD] dark:bg-[#171A21] dark:hover:bg-[#1E232D] px-3.5 py-1.5 text-[11px] font-semibold text-[#111315] dark:text-white cursor-pointer disabled:opacity-60"
                    >
                      <span className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="block h-full w-full">
                          <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                          <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                          <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                          <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                        </svg>
                      </span>
                      <span>
                        {isConnectingDrive ? 'Connecting Drive...' : 'Browse Google Drive'}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        const next = !showDriveBrowser;
                        setShowDriveBrowser(next);
                        if (next && driveFiles.length === 0) {
                          void fetchDriveGallery(driveSearchQuery);
                        }
                      }}
                      className="btn-press inline-flex items-center gap-1.5 rounded-md border border-[#004B97]/40 bg-[#004B97]/8 dark:bg-sky-500/15 px-3.5 py-1.5 text-[11px] font-semibold text-[#004B97] dark:text-sky-300 cursor-pointer"
                    >
                      <HardDrive className="h-3.5 w-3.5" />
                      <span>{showDriveBrowser ? 'Hide Drive Photos' : 'Show Google Drive Photos'}</span>
                    </button>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Inline Google Drive Gallery Browser inside the same unified tab */}
          {driveConnected && showDriveBrowser && (
            <div className="rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white/80 dark:bg-[#0D0F12]/80 p-3 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[160px]">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#5A606B]" />
                  <input
                    type="search"
                    value={driveSearchQuery}
                    onChange={(e) => setDriveSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        void fetchDriveGallery(driveSearchQuery);
                      }
                    }}
                    placeholder="Search machine photos in Google Drive..."
                    className="w-full rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#15181E] pl-8 pr-2.5 py-1.5 text-[11px] text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  disabled={isLoadingDriveFiles}
                  onClick={() => void fetchDriveGallery(driveSearchQuery)}
                  className="inline-flex items-center gap-1 rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#1C2029] hover:border-[#004B97] px-2.5 py-1.5 text-[11px] font-medium text-[#111315] dark:text-white cursor-pointer"
                >
                  <RefreshCw className={`h-3 w-3 ${isLoadingDriveFiles ? 'animate-spin' : ''}`} />
                  <span>Search Drive</span>
                </button>
              </div>

              {isLoadingDriveFiles ? (
                <div className="flex items-center justify-center gap-2 py-4 text-xs text-[#5A606B] dark:text-slate-400">
                  <Loader2 className="h-4 w-4 animate-spin text-[#004B97]" />
                  <span>Loading photos from Google Drive...</span>
                </div>
              ) : driveFiles.length === 0 ? (
                <div className="py-3 text-center text-[11px] text-[#5A606B] dark:text-slate-400">
                  No matching images found in Google Drive. Try another search or upload from PC above.
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-44 overflow-y-auto pr-1">
                  {driveFiles.map((file) => {
                    const isBusy = importingDriveId === file.id;
                    return (
                      <button
                        key={file.id}
                        type="button"
                        disabled={Boolean(importingDriveId)}
                        onClick={() => void handleImportDriveFile(file)}
                        title={`Import ${file.name}`}
                        className="group relative flex flex-col overflow-hidden rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#15181E] hover:border-[#004B97] text-left transition-colors cursor-pointer disabled:opacity-60"
                      >
                        <div className="relative aspect-[4/3] w-full bg-[#ECECE8] dark:bg-[#1C2029] overflow-hidden">
                          {file.thumbnailLink ? (
                            <img
                              src={file.thumbnailLink}
                              alt={file.name}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[#5A606B]">
                              <ImageIcon className="h-5 w-5" />
                            </div>
                          )}
                          {isBusy && (
                            <div className="absolute inset-0 flex items-center justify-center bg-[#0D0F12]/65 text-white">
                              <Loader2 className="h-4 w-4 animate-spin" />
                            </div>
                          )}
                        </div>
                        <span className="truncate px-1.5 py-1 font-mono text-[10px] text-[#111315] dark:text-slate-200">
                          {file.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Active Image Path Readout */}
          <div className="flex items-center gap-2 rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-[#F6F6F4] dark:bg-[#111318] px-2.5 py-1.5 font-mono text-[10px] text-[#5A606B] dark:text-slate-400">
            <span className="shrink-0 font-semibold text-[#111315] dark:text-slate-200">
              Active Photo:
            </span>
            <span className="truncate">{value || 'None selected yet'}</span>
          </div>
        </div>

        {/* Live Photo Preview */}
        <div className="md:col-span-4 relative aspect-[4/3] overflow-hidden rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-[#ECECE8] dark:bg-[#1C2029]">
          {value ? (
            <img
              src={value}
              alt="Selected equipment preview"
              className="h-full w-full object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-[11px] text-[#5A606B] dark:text-slate-400">
              <ImageIcon className="h-5 w-5 opacity-60" />
              <span>No photo uploaded</span>
            </div>
          )}

          {isAnalyzingAi && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-[#0D0F12]/65 backdrop-blur-[2px] px-3 text-center text-white">
              <Sparkles className="h-4 w-4 text-sky-300 animate-pulse" />
              <span className="text-[11px] font-semibold">AI Reading Machine...</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
