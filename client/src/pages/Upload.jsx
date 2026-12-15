import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { resumeApi, careersApi } from '../lib/api';
import { useAnalysis } from '../hooks/useAnalysis';
import { useToast } from '../components/Toast';
import UploadDropzone from '../components/UploadDropzone';

const TABS = ['Upload File', 'Paste Text', 'Import URL', 'Previous Resumes'];

export default function Upload() {
  const navigate = useNavigate();
  const toast = useToast();
  const { runAnalysis, loading: analysing, step } = useAnalysis();
  const [tab, setTab] = useState(0);
  const [uploading, setUploading] = useState(false);

  // Upload file
  const [file, setFile] = useState(null);
  const [fileResumeId, setFileResumeId] = useState(null);

  // Paste text
  const [text, setText] = useState('');
  const [textResumeId, setTextResumeId] = useState(null);

  // Import URL
  const [url, setUrl] = useState('');
  const [urlResumeId, setUrlResumeId] = useState(null);

  // Shared
  const [targetRole, setTargetRole] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [roles, setRoles] = useState([]);
  const [previousResumes, setPreviousResumes] = useState([]);
  const [prevLoaded, setPrevLoaded] = useState(false);

  const loadRoles = async () => {
    if (roles.length) return;
    try {
      const data = await careersApi.roles();
      setRoles(data.roles || []);
    } catch {}
  };

  const loadPreviousResumes = async () => {
    if (prevLoaded) return;
    try {
      const data = await resumeApi.list();
      setPreviousResumes(data.resumes || []);
      setPrevLoaded(true);
    } catch (err) {
      toast('Could not load previous resumes', 'error');
    }
  };

  const handleTabChange = (i) => {
    setTab(i);
    if (i === 0) loadRoles();
    if (i === 3) loadPreviousResumes();
  };

  // Handle file upload
  const handleFileSelect = async (selectedFile) => {
    setFile(selectedFile);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('resume', selectedFile);
      const data = await resumeApi.upload(fd);
      setFileResumeId(data.resumeId);
      toast('Resume uploaded!', 'success');
    } catch (err) {
      toast(err.message || 'Upload failed', 'error');
      setFile(null);
    } finally {
      setUploading(false);
    }
  };

  // Run analysis helper
  const startAnalysis = async (resumeId) => {
    if (!resumeId) return;
    const result = await runAnalysis({ resumeId, targetRole: targetRole || undefined, jobDescription: jobDescription || undefined }, toast);
    if (result) {
      toast('Analysis complete!', 'success');
      navigate(`/analysis/${result.analysisId}`);
    }
  };

  // Import text
  const handleTextAnalyze = async () => {
    if (text.length < 200) {
      toast('Please paste at least 200 characters of resume text', 'error');
      return;
    }
    setUploading(true);
    try {
      const data = await resumeApi.importText(text);
      setTextResumeId(data.resumeId);
      toast('Text saved!', 'success');
      await startAnalysis(data.resumeId);
    } catch (err) {
      toast(err.message || 'Failed to process text', 'error');
    } finally {
      setUploading(false);
    }
  };

  // Import URL
  const handleUrlAnalyze = async () => {
    if (!url) {
      toast('Please enter a URL', 'error');
      return;
    }
    setUploading(true);
    try {
      const data = await resumeApi.importUrl(url);
      setUrlResumeId(data.resumeId);
      toast('File fetched from URL!', 'success');
      await startAnalysis(data.resumeId);
    } catch (err) {
      toast(err.message || 'Failed to import from URL', 'error');
    } finally {
      setUploading(false);
    }
  };

  const isLoading = uploading || analysing;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-white mb-2">Analyze Your Resume</h1>
        <p className="text-slate-400 mb-8">Upload, paste, or import your resume to get AI-powered insights.</p>

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-slate-800 rounded-xl mb-6 overflow-x-auto">
          {TABS.map((t, i) => (
            <button
              key={t}
              onClick={() => handleTabChange(i)}
              className={`tab-btn flex-1 whitespace-nowrap ${tab === i ? 'tab-btn-active' : 'tab-btn-inactive'}`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Tab: Upload File */}
        {tab === 0 && (
          <div className="space-y-6">
            <UploadDropzone onFile={handleFileSelect} loading={isLoading} />
            {fileResumeId && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                <div className="card border-emerald-700/40">
                  <p className="text-emerald-400 font-medium">✅ Resume uploaded successfully</p>
                </div>
                <AnalysisOptions
                  roles={roles}
                  targetRole={targetRole}
                  setTargetRole={setTargetRole}
                  jobDescription={jobDescription}
                  setJobDescription={setJobDescription}
                  loadRoles={loadRoles}
                />
                <button
                  onClick={() => startAnalysis(fileResumeId)}
                  disabled={isLoading}
                  className="btn-emerald w-full py-3"
                >
                  {isLoading ? <AnalyzingIndicator step={step} /> : 'Analyze Resume →'}
                </button>
              </motion.div>
            )}
          </div>
        )}

        {/* Tab: Paste Text */}
        {tab === 1 && (
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Paste your resume text
                <span className="text-slate-500 font-normal ml-2">{text.length} / 50,000 chars (min 200)</span>
              </label>
              <textarea
                className="input min-h-[280px] resize-y font-mono text-sm"
                placeholder="Paste your resume content here..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={50000}
                disabled={isLoading}
              />
            </div>
            <AnalysisOptions
              roles={roles}
              targetRole={targetRole}
              setTargetRole={setTargetRole}
              jobDescription={jobDescription}
              setJobDescription={setJobDescription}
              loadRoles={loadRoles}
            />
            <button
              onClick={handleTextAnalyze}
              disabled={isLoading || text.length < 200}
              className="btn-emerald w-full py-3"
            >
              {isLoading ? <AnalyzingIndicator step={step} /> : 'Analyze Text →'}
            </button>
          </div>
        )}

        {/* Tab: Import URL */}
        {tab === 2 && (
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Resume URL</label>
              <input
                type="url"
                className="input"
                placeholder="https://example.com/resume.pdf"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                disabled={isLoading}
              />
              <p className="text-xs text-slate-500 mt-2">Must link directly to a PDF or DOCX file (max 5MB)</p>
            </div>
            <AnalysisOptions
              roles={roles}
              targetRole={targetRole}
              setTargetRole={setTargetRole}
              jobDescription={jobDescription}
              setJobDescription={setJobDescription}
              loadRoles={loadRoles}
            />
            <button
              onClick={handleUrlAnalyze}
              disabled={isLoading || !url}
              className="btn-emerald w-full py-3"
            >
              {isLoading ? <AnalyzingIndicator step={step} /> : 'Fetch & Analyze →'}
            </button>
          </div>
        )}

        {/* Tab: Previous Resumes */}
        {tab === 3 && (
          <div className="space-y-4">
            {!prevLoaded ? (
              <p className="text-slate-400 text-sm">Loading...</p>
            ) : previousResumes.length === 0 ? (
              <EmptyState
                icon="📂"
                title="No previous resumes"
                desc="Upload your first resume to get started."
                action={{ label: 'Upload a Resume', onClick: () => setTab(0) }}
              />
            ) : (
              previousResumes.map((r) => (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="card hover:border-indigo-600/40 transition-all cursor-pointer"
                  onClick={() => {
                    if (r.latestAnalysis) {
                      navigate(`/analysis/${r.latestAnalysis.id}`);
                    } else {
                      startAnalysis(r.id);
                    }
                  }}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-slate-200">{r.fileName}</p>
                      <p className="text-xs text-slate-500 mt-1">
                        {r.source} · {new Date(r.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      {r.latestAnalysis ? (
                        <span className="text-emerald-400 font-bold">{r.latestAnalysis.overallScore}/100</span>
                      ) : (
                        <span className="text-slate-500 text-xs">Not analyzed</span>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}

function AnalysisOptions({ roles, targetRole, setTargetRole, jobDescription, setJobDescription, loadRoles }) {
  return (
    <div className="card bg-slate-800/50 space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-2">
          Target Role <span className="text-slate-500 font-normal">(optional)</span>
        </label>
        <select
          className="input"
          value={targetRole}
          onChange={(e) => setTargetRole(e.target.value)}
          onFocus={loadRoles}
        >
          <option value="">Select a role...</option>
          {roles.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-2">
          Job Description <span className="text-slate-500 font-normal">(optional — for JD matching)</span>
        </label>
        <textarea
          className="input min-h-[100px] resize-y text-sm"
          placeholder="Paste the job description to get a match score..."
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          maxLength={10000}
        />
      </div>
    </div>
  );
}

function AnalyzingIndicator({ step }) {
  return (
    <span className="flex items-center justify-center gap-2">
      <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
      </svg>
      {step || 'Analyzing...'}
    </span>
  );
}

function EmptyState({ icon, title, desc, action }) {
  return (
    <div className="card text-center py-12">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="font-semibold text-slate-200 mb-2">{title}</h3>
      <p className="text-slate-400 text-sm mb-6">{desc}</p>
      {action && (
        <button onClick={action.onClick} className="btn-primary">
          {action.label}
        </button>
      )}
    </div>
  );
}
