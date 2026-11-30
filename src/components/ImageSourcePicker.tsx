import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  HardDrive,
  Image as ImageIcon,
  Link2,
  Loader2,
  RefreshCw,
  Search,
  Upload,
} from 'lucide-react';
import { STUDIO_IMAGE_PRESETS } from '../data/studioImageLibrary';
import {
  connectGoogleDrive,
  DriveImageFile,
  getCachedDriveToken,
  importDriveImageToServer,
  listGoogleDriveImages,
  normalizeImageLink,
  uploadLocalMachineImage,
} from '../utils/googleDriveClient';

type SourceTab = 'computer' | 'drive' | 'presets' | 'link';

interface ImageSourcePickerProps {
  value: string;
  onChange: (nextUrl: string) => void;
  compact?: boolean;
  label?: string;
}

export const ImageSourcePicker: React.FC<ImageSourcePickerProps> = ({
  value,
  onChange,
  compact = false,
  label = 'Machine Photo Source',
}) => {
  const [activeTab, setActiveTab] = useState<SourceTab>('computer');
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatusMsg, setUploadStatusMsg] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Google Drive state
  const [driveConnected, setDriveConnected] = useState(() => Boolean(getCachedDriveToken()));
  const [isConnectingDrive, setIsConnectingDrive] = useState(false);
  const [isLoadingDriveFiles, setIsLoadingDriveFiles] = useState(false);
  const [importingDriveId, setImportingDriveId] = useState<string | null>(null);
  const [driveSearchQuery, setDriveSearchQuery] = useState('');
  const [driveFiles, setDriveFiles] = useState<DriveImageFile[]>([]);

  // Paste link state
  const [linkDraft, setLinkDraft] = useState(value);
  const [linkHelperNote, setLinkHelperNote] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setLinkDraft(value);
  }, [value]);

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
    if (activeTab === 'drive' && getCachedDriveToken() && driveFiles.length === 0) {
      void fetchDriveGallery(driveSearchQuery);
    }
  }, [activeTab, driveFiles.length, driveSearchQuery, fetchDriveGallery]);

  const handleLocalFileSelected = async (file: File | undefined | null) => {
    if (!file) return;
    setUploadError(null);
    setUploadStatusMsg(null);
    setIsUploading(true);
    try {
      const uploaded = await uploadLocalMachineImage(file);
      onChange(uploaded.url);
      setLinkDraft(uploaded.url);
      const kb = Math.max(1, Math.round(uploaded.bytes / 1024));
      setUploadStatusMsg(`Uploaded "${file.name}" (${kb} KB) to catalog media.`);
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
      setLinkDraft(imported.url);
      const kb = Math.max(1, Math.round(imported.bytes / 1024));
      setUploadStatusMsg(`Imported "${file.name}" (${kb} KB) from Google Drive.`);
    } catch (err: unknown) {
      if (err instanceof Error && err.message === 'DRIVE_AUTH_REQUIRED') {
        setDriveConnected(false);
        setUploadError('Google Drive session expired. Click Sign in with Google to reconnect.');
      } else {
        setUploadError(err instanceof Error ? err.message : 'Failed to import image from Google Drive.');
      }
    } finally {
      setImportingDriveId(null);
    }
  };

  const handleApplyPastedLink = () => {
    setUploadError(null);
    setLinkHelperNote(null);
    const normalized = normalizeImageLink(linkDraft);
    if (normalized.error) {
      setUploadError(normalized.error);
      return;
    }
    if (!normalized.url) {
      setUploadError('Enter an image URL or upload an image file.');
      return;
    }
    onChange(normalized.url);
    setLinkDraft(normalized.url);
    if (normalized.convertedDriveLink) {
      setLinkHelperNote(
        'Converted Google Drive share link to direct image URL. Make sure Drive sharing is set to "Anyone with the link" or use the Google Drive tab to import directly.'
      );
    } else {
      setUploadStatusMsg('Image link updated.');
    }
  };

  const tabButtonClass = (tab: SourceTab) =>
    `inline-flex items-center justify-center gap-1.5 rounded-sm border px-2.5 py-2 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
      activeTab === tab
        ? 'border-[#004B97] bg-[#004B97] text-white font-semibold shadow-xs'
        : 'border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#15181E] text-[#111315] dark:text-slate-200 hover:border-[#004B97] hover:bg-[#ECECE8]/60 dark:hover:bg-[#1C2029]'
    }`;

  return (
    <div className="space-y-3 rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-[#F6F6F4]/50 dark:bg-[#111318]/60 p-3.5">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-[#111315] dark:text-white flex items-center gap-1.5 text-xs">
            <ImageIcon className="h-4 w-4 text-[#004B97] dark:text-sky-400" />
            <span>{label}</span>
          </span>
          <span className="font-mono text-[10px] text-[#5A606B] dark:text-slate-400">
            PC Upload · Google Drive · Studio Presets · Link
          </span>
        </div>

        {/* 4 Prominent Source Selector Tabs */}
        <div
          role="tablist"
          aria-label="Equipment image upload options"
          className="grid grid-cols-2 sm:grid-cols-4 gap-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'computer'}
            onClick={() => setActiveTab('computer')}
            className={tabButtonClass('computer')}
          >
            <Upload className="h-3.5 w-3.5 shrink-0" />
            <span>Upload from PC</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'drive'}
            onClick={() => setActiveTab('drive')}
            className={tabButtonClass('drive')}
          >
            <HardDrive className="h-3.5 w-3.5 shrink-0" />
            <span>Google Drive</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'presets'}
            onClick={() => setActiveTab('presets')}
            className={tabButtonClass('presets')}
          >
            <ImageIcon className="h-3.5 w-3.5 shrink-0" />
            <span>Studio Presets</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'link'}
            onClick={() => setActiveTab('link')}
            className={tabButtonClass('link')}
          >
            <Link2 className="h-3.5 w-3.5 shrink-0" />
            <span>Paste Link</span>
          </button>
        </div>
      </div>

      {uploadError && (
        <div className="flex items-start gap-2 rounded-sm border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-2.5 text-[11px] text-rose-800 dark:text-rose-200">
          <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
          <span>{uploadError}</span>
        </div>
      )}

      {uploadStatusMsg && (
        <div className="flex items-start gap-2 rounded-sm border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 p-2 text-[11px] text-emerald-800 dark:text-emerald-200">
          <Check className="h-3.5 w-3.5 shrink-0 mt-0.5" />
          <span>{uploadStatusMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-start">
        <div className="md:col-span-8 space-y-2.5">
          {/* TAB 1: UPLOAD FROM PC / COMPUTER */}
          {activeTab === 'computer' && (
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
              className={`flex flex-col items-center justify-center rounded-sm border-2 border-dashed px-4 text-center transition-colors ${
                compact ? 'py-3.5' : 'py-5'
              } ${
                isDragging
                  ? 'border-[#004B97] bg-[#004B97]/5 dark:bg-sky-900/15'
                  : 'border-[#D1D5DB] dark:border-[#2E3440] bg-white/80 dark:bg-[#0D0F12]/80'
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
                  <Loader2 className="h-6 w-6 animate-spin" />
                  <span className="font-medium">Optimizing &amp; uploading photo...</span>
                </div>
              ) : (
                <>
                  <Upload className="h-5 w-5 text-[#004B97] dark:text-sky-400 mb-1.5" />
                  <p className="text-xs font-semibold text-[#111315] dark:text-white">
                    Drag &amp; drop a machine photo here, or select a source below
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5A606B] dark:text-slate-400">
                    JPG, PNG, WebP, or GIF · Auto-optimized up to 1400px
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="btn-press inline-flex items-center gap-1.5 rounded-sm bg-[#004B97] hover:bg-[#003B78] px-3.5 py-1.5 text-[11px] font-semibold text-white cursor-pointer"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>Choose Photo from PC</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('drive')}
                      className="btn-press inline-flex items-center gap-1.5 rounded-sm border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#1C2029] hover:border-[#004B97] px-3.5 py-1.5 text-[11px] font-semibold text-[#111315] dark:text-white cursor-pointer"
                    >
                      <HardDrive className="h-3.5 w-3.5 text-[#004B97] dark:text-sky-400" />
                      <span>Import from Google Drive</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB 2: GOOGLE DRIVE PICKER */}
          {activeTab === 'drive' && (
            <div className="rounded-sm border border-[#E2E4E8] dark:border-[#262A33] bg-[#F6F6F4]/60 dark:bg-[#0D0F12]/70 p-3 space-y-3">
              {!driveConnected ? (
                <div className="flex flex-col items-center justify-center py-4 text-center space-y-2.5">
                  <p className="text-xs font-semibold text-[#111315] dark:text-white">
                    Connect Google Drive to browse and import machinery photos
                  </p>
                  <p className="max-w-md text-[11px] text-[#5A606B] dark:text-slate-400">
                    Read-only access lets you pick equipment images stored in your Google Drive and save optimized copies onto HaoSail for all buyers.
                  </p>

                  {/* Official Google Sign-In Button Styling */}
                  <button
                    type="button"
                    disabled={isConnectingDrive}
                    onClick={() => void handleConnectDriveClick()}
                    className="inline-flex items-center gap-2.5 rounded-sm border border-[#747775] bg-white hover:bg-[#F8FAFD] px-4 py-2 text-xs font-medium text-[#1F1F1F] shadow-xs transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <span className="h-4 w-4 shrink-0" aria-hidden="true">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="block h-full w-full">
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                        <path fill="none" d="M0 0h48v48H0z" />
                      </svg>
                    </span>
                    <span>
                      {isConnectingDrive ? 'Connecting Google Drive...' : 'Sign in with Google to Browse Drive'}
                    </span>
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative flex-1 min-w-[170px]">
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
                        placeholder="Search photo names in Google Drive..."
                        className="w-full rounded-sm border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#15181E] pl-8 pr-2.5 py-1.5 text-[11px] text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={isLoadingDriveFiles}
                      onClick={() => void fetchDriveGallery(driveSearchQuery)}
                      className="inline-flex items-center gap-1 rounded-sm border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#1C2029] hover:border-[#004B97] px-2.5 py-1.5 text-[11px] font-medium text-[#111315] dark:text-white cursor-pointer"
                    >
                      <RefreshCw className={`h-3 w-3 ${isLoadingDriveFiles ? 'animate-spin' : ''}`} />
                      <span>Search Drive</span>
                    </button>
                  </div>

                  {isLoadingDriveFiles ? (
                    <div className="flex items-center justify-center gap-2 py-6 text-xs text-[#5A606B] dark:text-slate-400">
                      <Loader2 className="h-4 w-4 animate-spin text-[#004B97]" />
                      <span>Loading images from your Google Drive...</span>
                    </div>
                  ) : driveFiles.length === 0 ? (
                    <div className="py-5 text-center text-[11px] text-[#5A606B] dark:text-slate-400">
                      No matching image files found in your Google Drive. Try another search or upload a photo to Drive first.
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-52 overflow-y-auto pr-1">
                      {driveFiles.map((file) => {
                        const isBusy = importingDriveId === file.id;
                        return (
                          <button
                            key={file.id}
                            type="button"
                            disabled={Boolean(importingDriveId)}
                            onClick={() => void handleImportDriveFile(file)}
                            title={`Import ${file.name}`}
                            className="group relative flex flex-col overflow-hidden rounded-sm border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#15181E] hover:border-[#004B97] text-left transition-colors cursor-pointer disabled:opacity-60"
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
                </>
              )}
            </div>
          )}

          {/* TAB 3: STUDIO PRESETS */}
          {activeTab === 'presets' && (
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {STUDIO_IMAGE_PRESETS.map((preset) => {
                const selected = value === preset.src;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setUploadError(null);
                      setUploadStatusMsg(null);
                      onChange(preset.src);
                    }}
                    title={`${preset.label} (${preset.category})`}
                    className={`relative aspect-[4/3] overflow-hidden rounded-sm border transition-all cursor-pointer ${
                      selected
                        ? 'border-[#004B97] ring-2 ring-[#004B97]/40'
                        : 'border-[#E2E4E8] dark:border-[#262A33] opacity-85 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={preset.src}
                      alt={preset.label}
                      className="h-full w-full object-cover"
                    />
                    {selected && (
                      <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#004B97] text-white">
                        <Check className="h-2.5 w-2.5" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* TAB 4: PASTE LINK OR DRIVE SHARE LINK */}
          {activeTab === 'link' && (
            <div className="space-y-2 rounded-sm border border-[#E2E4E8] dark:border-[#262A33] bg-[#F6F6F4]/60 dark:bg-[#0D0F12]/70 p-3">
              <label className="block text-[11px] font-medium text-[#5A606B] dark:text-slate-300">
                Paste Image URL or Google Drive Share Link
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={1000}
                  value={linkDraft}
                  onChange={(e) => setLinkDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleApplyPastedLink();
                    }
                  }}
                  placeholder="https://... or https://drive.google.com/file/d/.../view"
                  className="flex-1 rounded-sm border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#0D0F12] px-3 py-1.5 font-mono text-[11px] text-[#111315] dark:text-white focus:border-[#004B97] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleApplyPastedLink}
                  className="rounded-sm bg-[#004B97] hover:bg-[#003B78] px-3 py-1.5 text-[11px] font-semibold text-white cursor-pointer whitespace-nowrap"
                >
                  Apply Link
                </button>
              </div>
              {linkHelperNote ? (
                <p className="text-[11px] text-[#004B97] dark:text-sky-400">{linkHelperNote}</p>
              ) : (
                <p className="text-[10px] text-[#5A606B] dark:text-slate-400">
                  Tip: Standard Google Drive links (<code className="font-mono">drive.google.com/file/d/.../view</code>) are converted automatically on Apply.
                </p>
              )}
            </div>
          )}

          {/* Active Image Path Readout */}
          <div className="flex items-center gap-2 rounded-sm border border-[#E2E4E8] dark:border-[#262A33] bg-[#F6F6F4] dark:bg-[#111318] px-2.5 py-1.5 font-mono text-[10px] text-[#5A606B] dark:text-slate-400">
            <span className="shrink-0 font-semibold text-[#111315] dark:text-slate-200">
              Active Photo:
            </span>
            <span className="truncate">{value || 'None selected yet'}</span>
          </div>
        </div>

        {/* Live Photo Preview */}
        <div className="md:col-span-4 aspect-[4/3] overflow-hidden rounded-sm border border-[#E2E4E8] dark:border-[#262A33] bg-[#ECECE8] dark:bg-[#1C2029]">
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
              <span>No photo selected</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
