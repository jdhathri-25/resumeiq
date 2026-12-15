import { useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';

export default function UploadDropzone({ onFile, loading = false }) {
  const [dragging, setDragging] = useState(false);
  const [fileInfo, setFileInfo] = useState(null);
  const inputRef = useRef(null);

  const handleFile = useCallback((file) => {
    if (!file) return;
    const ext = file.name.split('.').pop().toLowerCase();
    if (!['pdf', 'docx'].includes(ext)) {
      alert('Only PDF and DOCX files are allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be under 5MB.');
      return;
    }
    setFileInfo({ name: file.name, size: (file.size / 1024).toFixed(1) + ' KB' });
    onFile(file);
  }, [onFile]);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  return (
    <div>
      <motion.div
        className={`relative border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200
          ${dragging ? 'border-indigo-500 bg-indigo-500/10' : 'border-slate-600 hover:border-indigo-500/60 hover:bg-slate-800/50'}
          ${loading ? 'opacity-50 pointer-events-none' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => !loading && inputRef.current?.click()}
        role="button"
        tabIndex={0}
        aria-label="Upload resume file"
        onKeyDown={(e) => e.key === 'Enter' && !loading && inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx"
          className="hidden"
          onChange={(e) => handleFile(e.target.files[0])}
          disabled={loading}
          aria-hidden="true"
        />

        <motion.div
          animate={{ scale: dragging ? 1.05 : 1 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="w-16 h-16 rounded-2xl bg-indigo-600/20 flex items-center justify-center">
            <svg className="w-8 h-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>

          {fileInfo ? (
            <div>
              <p className="font-semibold text-emerald-400">{fileInfo.name}</p>
              <p className="text-sm text-slate-400">{fileInfo.size}</p>
            </div>
          ) : (
            <div>
              <p className="font-semibold text-slate-200">Drop your resume here</p>
              <p className="text-sm text-slate-400 mt-1">or click to browse</p>
              <p className="text-xs text-slate-500 mt-2">PDF or DOCX — max 5MB</p>
            </div>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
