
import { useState, useEffect, useRef } from "react";

import {
  FileText,
  Upload,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Download,
  RefreshCw,
  Brain,
  Clock,
  X,
  FileCheck,
  Lightbulb
} from "lucide-react";

import {
  uploadResume,
  getResumes,
  downloadResume
} from "../../services/resumeApi";

import "./ResumeAnalyzer.css";

function ResumeAnalyzer() {
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);

  const [error, setError] = useState("");
  const [resumeResult, setResumeResult] = useState(null);
  const [resumeHistory, setResumeHistory] = useState([]);

  const [downloadingId, setDownloadingId] = useState(null);

  // =====================================
  // FETCH RESUME HISTORY
  // =====================================

  const fetchResumeHistory = async () => {
    try {
      setHistoryLoading(true);

      const result = await getResumes();

      setResumeHistory(result.resumes || []);

    } catch (err) {
      console.error("Resume history error:", err);
      setError(err.message);

    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    // Load history once when the page opens
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchResumeHistory();
  }, []);

  // =====================================
  // FILE SELECTION
  // =====================================

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    setError("");
    setResumeResult(null);

    if (!file) return;

    if (
      file.type !== "application/pdf" ||
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Please select a PDF file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("File size cannot exceed 5 MB.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
  };

  // =====================================
  // DRAG AND DROP
  // =====================================

  const handleDrop = (event) => {
    event.preventDefault();

    const file = event.dataTransfer.files?.[0];

    if (!file) return;

    const fakeEvent = {
      target: {
        files: [file],
        value: ""
      }
    };

    handleFileChange(fakeEvent);
  };

  // =====================================
  // REMOVE SELECTED FILE
  // =====================================

  const removeFile = () => {
    setSelectedFile(null);
    setError("");
    setResumeResult(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // =====================================
  // UPLOAD AND ANALYZE
  // =====================================

  const handleAnalyze = async () => {
    if (!selectedFile) {
      setError("Please select your resume first.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setResumeResult(null);

      const result = await uploadResume(selectedFile);

      setResumeResult(result.resume);

      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      await fetchResumeHistory();

    } catch (err) {
      console.error("Resume upload error:", err);
      setError(err.message || "Resume analysis failed.");

    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // DOWNLOAD RESUME
  // =====================================

  const handleDownload = async (resume) => {
    try {
      setDownloadingId(resume._id);

      await downloadResume(
        resume._id,
        resume.fileName
      );

    } catch (err) {
      setError(err.message);

    } finally {
      setDownloadingId(null);
    }
  };

  // =====================================
  // DATE FORMAT
  // =====================================

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  // =====================================
  // SCORE LABEL
  // =====================================

  const getScoreLabel = (score) => {
    if (score >= 80) return "Strong resume structure";
    if (score >= 60) return "Good starting point";
    if (score >= 40) return "Needs improvement";

    return "Needs more optimization";
  };

  // =====================================
  // RENDER
  // =====================================

  return (
    <div className="resume-page">

      {/* HEADER */}

      <div className="resume-page-header">

        <div>
          <span className="resume-eyebrow">
            CAREER DEVELOPMENT / RESUME
          </span>

          <h1>Resume Analyzer</h1>

          <p>
            Analyze your resume and identify opportunities
            to improve your career profile.
          </p>
        </div>

        <div className="resume-header-icon">
          <FileText size={25} />
        </div>

      </div>

      {/* UPLOAD SECTION */}

      <section className="resume-upload-card">

        <div className="resume-section-heading">

          <div>
            <h2>Upload your resume</h2>

            <p>
              Upload your latest resume to get your analysis.
            </p>
          </div>

          <span className="pdf-label">
            PDF ONLY
          </span>

        </div>

        <div
          className="resume-dropzone"
          onDragOver={(event) => event.preventDefault()}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            hidden
            onChange={handleFileChange}
          />

          <div className="resume-upload-icon">
            <Upload size={24} />
          </div>

          <h3>
            Click to upload or drag and drop
          </h3>

          <p>
            Select your resume in PDF format.
          </p>

          <span>
            Maximum file size: 5 MB
          </span>

        </div>

        {/* SELECTED FILE */}

        {selectedFile && (
          <div className="selected-resume">

            <div className="selected-file-info">

              <FileText size={25} />

              <div>
                <strong>{selectedFile.name}</strong>

                <span>
                  {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                </span>
              </div>

            </div>

            <button
              className="resume-remove-button"
              onClick={removeFile}
              type="button"
            >
              <X size={18} />
            </button>

          </div>
        )}

        {/* ERROR */}

        {error && (
          <div className="resume-error">
            <AlertCircle size={17} />
            {error}
          </div>
        )}

        {/* ANALYZE BUTTON */}

        <button
          className="resume-analyze-button"
          onClick={handleAnalyze}
          disabled={!selectedFile || loading}
        >

          {loading ? (
            <>
              <RefreshCw className="spin" size={17} />
              Analyzing Resume...
            </>
          ) : (
            <>
              <Sparkles size={17} />
              Analyze Resume
            </>
          )}

        </button>

      </section>

      {/* ANALYSIS RESULT */}

      {resumeResult && (
        <section className="resume-results">

          <div className="resume-result-heading">

            <div>
              <span className="resume-eyebrow">
                ANALYSIS COMPLETE
              </span>

              <h2>Your Resume Results</h2>
            </div>

            <span className="resume-status">
              <CheckCircle2 size={16} />
              Completed
            </span>

          </div>

          {/* SCORE */}

          <div className="resume-score-card">

            <div>
              <span>YOUR ATS SCORE</span>

              <div className="resume-score-number">
                {resumeResult.atsScore}
                <small>/100</small>
              </div>

              <p>
                {getScoreLabel(resumeResult.atsScore)}
              </p>
            </div>

            <div className="score-circle">

              <svg viewBox="0 0 120 120">

                <circle
                  className="score-track"
                  cx="60"
                  cy="60"
                  r="48"
                />

                <circle
                  className="score-progress"
                  cx="60"
                  cy="60"
                  r="48"
                  strokeDasharray={`${(resumeResult.atsScore / 100) * 301.6} 301.6`}
                />

              </svg>

              <strong>
                {resumeResult.atsScore}%
              </strong>

            </div>

          </div>

          {/* RESULT GRID */}

          <div className="resume-result-grid">

            {/* IDENTIFIED SKILLS */}

            <div className="resume-result-card">

              <div className="resume-result-title">
                <Brain size={19} />
                <h3>Identified Skills</h3>
              </div>

              <div className="skill-tags">

                {resumeResult.identifiedSkills?.length > 0 ? (
                  resumeResult.identifiedSkills.map((skill) => (
                    <span key={skill}>
                      {skill}
                    </span>
                  ))
                ) : (
                  <p>
                    No recognized technical skills found.
                  </p>
                )}

              </div>

            </div>

            {/* RESUME INFORMATION */}

            <div className="resume-result-card">

              <div className="resume-result-title">
                <FileCheck size={19} />
                <h3>Analysis Information</h3>
              </div>

              <div className="section-tags">

                <span>
                  <CheckCircle2 size={16} />
                  PDF successfully processed
                </span>

                <span>
                  <CheckCircle2 size={16} />
                  Text extraction completed
                </span>

                <span>
                  <CheckCircle2 size={16} />
                  Skill identification completed
                </span>

                <span>
                  <CheckCircle2 size={16} />
                  ATS score generated
                </span>

              </div>

            </div>

          </div>

          {/* SUGGESTIONS */}

          <div className="resume-result-card suggestions-card">

            <div className="resume-result-title">
              <Lightbulb size={20} />
              <h3>Improvement Suggestions</h3>
            </div>

            {resumeResult.suggestions?.map((suggestion, index) => (
              <div className="suggestion-item" key={index}>

                <span>{index + 1}</span>

                <p>{suggestion}</p>

              </div>
            ))}

          </div>

        </section>
      )}

      {/* RESUME HISTORY */}

      <section className="resume-history">

        <div className="resume-section-heading">

          <div>
            <h2>Resume History</h2>

            <p>
              Previously uploaded and analyzed resumes.
            </p>
          </div>

          <button
            className="resume-refresh-button"
            onClick={fetchResumeHistory}
            disabled={historyLoading}
          >
            <RefreshCw
              size={15}
              className={historyLoading ? "spin" : ""}
            />

            Refresh
          </button>

        </div>

        {historyLoading ? (

          <div className="resume-empty">
            <RefreshCw className="spin" size={23} />
            <p>Loading resume history...</p>
          </div>

        ) : resumeHistory.length === 0 ? (

          <div className="resume-empty">

            <FileText size={32} />

            <h3>No resumes uploaded yet</h3>

            <p>
              Your uploaded resumes will appear here.
            </p>

          </div>

        ) : (

          <div className="resume-history-list">

            {resumeHistory.map((resume) => (

              <div
                className="resume-history-item"
                key={resume._id}
              >

                <div className="history-file-icon">
                  <FileText size={21} />
                </div>

                <div className="history-file-details">

                  <strong>{resume.fileName}</strong>

                  <span>
                    <Clock size={12} />
                    {formatDate(resume.createdAt)}
                  </span>

                  <span>
                    {resume.analysisStatus}
                  </span>

                </div>

                <div className="history-score">

                  <strong>
                    {resume.atsScore ?? "--"}
                  </strong>

                  <span>ATS SCORE</span>

                </div>

                <button
                  className="history-download"
                  onClick={() => handleDownload(resume)}
                  disabled={downloadingId === resume._id}
                  title="Download resume"
                >

                  {downloadingId === resume._id ? (
                    <RefreshCw size={17} className="spin" />
                  ) : (
                    <Download size={17} />
                  )}

                </button>

              </div>

            ))}

          </div>

        )}

      </section>

    </div>
  );
}

export default ResumeAnalyzer;
