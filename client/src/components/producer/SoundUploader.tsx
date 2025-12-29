import { useState, useRef, useCallback } from 'react';
import { Upload, X, Check, AlertCircle } from 'lucide-react';
import { Button, Input } from '../ui';
import { cn } from '@/utils/cn';
import { toast } from 'react-hot-toast';

interface UploadFile {
  id: string;
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
  elementType?: string;
  name?: string;
}

interface SoundUploaderProps {
  onUploadComplete?: (fileId: string, elementId: string) => void;
  className?: string;
}

/**
 * SoundUploader - Audio file upload with drag & drop
 * Calm Tech: Simple drop zone, minimal decoration
 */
const SoundUploader = ({ onUploadComplete, className }: SoundUploaderProps) => {
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const elementTypes = [
    { value: 'drums', label: 'Drums' },
    { value: 'bass', label: 'Bass' },
    { value: 'melody', label: 'Melody' },
    { value: 'vocals', label: 'Vocals' },
    { value: 'fx', label: 'FX' },
    { value: 'other', label: 'Other' },
  ];

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const droppedFiles = Array.from(e.dataTransfer.files).filter((file) =>
      file.type.startsWith('audio/')
    );

    if (droppedFiles.length > 0) {
      handleFiles(droppedFiles);
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []).filter((file) =>
      file.type.startsWith('audio/')
    );

    if (selectedFiles.length > 0) {
      handleFiles(selectedFiles);
    }
  };

  const handleFiles = (fileList: File[]) => {
    const newFiles: UploadFile[] = fileList.map((file) => ({
      id: Math.random().toString(36).substring(7),
      file,
      progress: 0,
      status: 'pending' as const,
      name: file.name.replace(/\.[^/.]+$/, ''), // Remove extension
    }));

    setFiles((prev) => [...prev, ...newFiles]);
  };

  const handleUpload = async (fileId: string) => {
    const file = files.find((f) => f.id === fileId);
    if (!file) return;

    // Update status to uploading
    setFiles((prev) =>
      prev.map((f) => (f.id === fileId ? { ...f, status: 'uploading' } : f))
    );

    try {
      // Simulate upload progress
      for (let progress = 0; progress <= 100; progress += 10) {
        await new Promise((resolve) => setTimeout(resolve, 200));
        setFiles((prev) =>
          prev.map((f) => (f.id === fileId ? { ...f, progress } : f))
        );
      }

      // TODO: Replace with actual API call
      // const formData = new FormData();
      // formData.append('file', file.file);
      // formData.append('elementType', file.elementType || 'other');
      // formData.append('name', file.name || file.file.name);
      // const response = await fetch('/api/elements/upload', {
      //   method: 'POST',
      //   body: formData,
      // });
      // const data = await response.json();

      // Simulate success
      setFiles((prev) =>
        prev.map((f) => (f.id === fileId ? { ...f, status: 'success', progress: 100 } : f))
      );

      toast.success('Element uploaded');
      onUploadComplete?.(fileId, `element-${fileId}`);

      // Auto-dismiss after success
      setTimeout(() => {
        setFiles((prev) => prev.filter((f) => f.id !== fileId));
      }, 2000);
    } catch (error: any) {
      setFiles((prev) =>
        prev.map((f) =>
          f.id === fileId
            ? { ...f, status: 'error', error: error.message || 'Upload failed' }
            : f
        )
      );
    }
  };

  const handleCancel = (fileId: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== fileId));
  };

  const handleRetry = (fileId: string) => {
    handleUpload(fileId);
  };

  const handleUpdateFile = (fileId: string, updates: Partial<UploadFile>) => {
    setFiles((prev) =>
      prev.map((f) => (f.id === fileId ? { ...f, ...updates } : f))
    );
  };

  const pendingFiles = files.filter((f) => f.status === 'pending');
  const uploadingFiles = files.filter((f) => f.status === 'uploading');
  const completedFiles = files.filter((f) => f.status === 'success' || f.status === 'error');

  return (
    <div className={cn('space-y-4', className)}>
      {/* Drop Zone */}
      <div
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={cn(
          'border-2 border-dashed rounded-lg py-12 px-4 cursor-pointer transition-colors duration-200',
          isDragging
            ? 'border-accent bg-accent-muted'
            : 'border-border bg-transparent hover:bg-surface/50'
        )}
      >
        <div className="flex flex-col items-center justify-center text-center space-y-2">
          <Upload className="w-8 h-8 text-text-muted" />
          <p className="text-sm text-text-secondary">Drop audio files here</p>
          <p className="text-xs text-text-muted">or click to browse</p>
          <p className="text-xs text-text-muted mt-2">
            Supported: MP3, WAV, OGG, M4A
          </p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          multiple
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {/* Upload Progress Rows */}
      {files.length > 0 && (
        <div className="space-y-3">
          {files.map((file) => (
            <div
              key={file.id}
              className="bg-surface border border-border rounded-lg p-3 space-y-3"
            >
              {/* File Info Row */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  {file.status === 'success' ? (
                    <Check className="w-4 h-4 text-success flex-shrink-0" />
                  ) : file.status === 'error' ? (
                    <AlertCircle className="w-4 h-4 text-error flex-shrink-0" />
                  ) : null}
                  <span className="text-sm text-text-primary truncate">
                    {file.file.name}
                  </span>
                  {file.status === 'uploading' && (
                    <span className="text-xs text-text-muted flex-shrink-0">
                      {file.progress}%
                    </span>
                  )}
                </div>
                {file.status === 'uploading' && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCancel(file.id)}
                    className="p-0 w-6 h-6 flex-shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </div>

              {/* Progress Bar */}
              {file.status === 'uploading' && (
                <div className="h-1 bg-border rounded-full overflow-hidden">
                  <div
                    className="h-full bg-accent transition-all duration-300"
                    style={{ width: `${file.progress}%` }}
                  />
                </div>
              )}

              {/* Error Message */}
              {file.status === 'error' && (
                <div className="flex items-center justify-between">
                  <p className="text-sm text-error">{file.error}</p>
                  <Button variant="ghost" size="sm" onClick={() => handleRetry(file.id)}>
                    Retry
                  </Button>
                </div>
              )}

              {/* Form Fields (for pending files) */}
              {file.status === 'pending' && (
                <div className="space-y-3 pt-2 border-t border-border">
                  <div>
                    <label className="block text-sm text-text-secondary mb-2">
                      Element Type
                    </label>
                    <select
                      value={file.elementType || ''}
                      onChange={(e) =>
                        handleUpdateFile(file.id, { elementType: e.target.value })
                      }
                      className="w-full h-11 bg-background border border-border rounded-[10px] px-[14px] text-text-primary focus:outline-none focus:border-accent transition-colors"
                    >
                      <option value="">Select type</option>
                      {elementTypes.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <Input
                    label="Name"
                    value={file.name || ''}
                    onChange={(e) => handleUpdateFile(file.id, { name: e.target.value })}
                    placeholder={file.file.name.replace(/\.[^/.]+$/, '')}
                  />
                  <Button
                    variant="primary"
                    onClick={() => handleUpload(file.id)}
                    disabled={!file.elementType || !file.name}
                    className="w-full"
                  >
                    Upload
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SoundUploader;

