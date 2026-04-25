import { useState } from "react";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";

function App() {
  const [file, setFile] = useState(null);
  const [jobDesc, setJobDesc] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [rankFiles, setRankFiles] = useState([]);
const [rankings, setRankings] = useState([]);
const [skippedFiles, setSkippedFiles] = useState([]);

  const handleAnalyze = async () => {
    if (!file || !jobDesc) {
      alert("Please upload resume and enter job description.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("job_desc", jobDesc);

    try {
      setLoading(true);

      const response = await fetch("http://127.0.0.1:8000/resume/analyze", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

if (data.error) {
  alert(data.error);
  setResult(null);
  return;
}

setResult(data);
    } catch (error) {
      console.error(error);
      alert("Analysis failed.");
    } finally {
      setLoading(false);
    }
  };
  const handleRank = async () => {
    if (rankFiles.length === 0 || !jobDesc) {
      alert("Upload resumes and enter job description.");
      return;
    }
  
    const formData = new FormData();
  
    rankFiles.forEach((file) => {
      formData.append("files", file);
    });
  
    formData.append("job_desc", jobDesc);
  
    try {
      const response = await fetch("http://127.0.0.1:8000/resume/rank", {
        method: "POST",
        body: formData,
      });
  
      const data = await response.json();
      setRankings(data.rankings);
setSkippedFiles(data.skipped_files || []);
    } catch (error) {
      console.error(error);
      alert("Ranking failed.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-slate-800 mb-8">
          AI Resume Screener
        </h1>

        <div className="grid md:grid-cols-2 gap-8">

          {/* LEFT PANEL */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-2xl font-semibold mb-4">
              Upload Resume
            </h2>

            <label className="block cursor-pointer">
              <div
                className={`border-2 border-dashed rounded-2xl p-8 text-center transition cursor-pointer ${
                  dragActive
                    ? "border-blue-500 bg-blue-50"
                    : "border-slate-300 bg-slate-50 hover:border-blue-400"
                }`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);

                  const droppedFile = e.dataTransfer.files[0];
                  if (droppedFile) setFile(droppedFile);
                }}
              >
                <p className="text-lg font-medium text-slate-700">
                  Drag & Drop Resume Here
                </p>

                <p className="text-sm text-slate-500 mt-2">
                  or click to browse files
                </p>

                {file && (
                  <div className="mt-4 text-blue-600 font-medium">
                    Uploaded: {file.name}
                  </div>
                )}
              </div>

              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => setFile(e.target.files[0])}
                className="hidden"
              />
            </label>

            <textarea
              placeholder="Paste Job Description Here..."
              value={jobDesc}
              onChange={(e) => setJobDesc(e.target.value)}
              className="w-full mt-6 p-4 border rounded-xl min-h-[180px]"
            />

            <button
              onClick={handleAnalyze}
              disabled={loading}
              className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold disabled:bg-slate-400"
            >
              {loading ? "Analyzing..." : "Analyze Resume"}
            </button>
          </div>

          {/* RIGHT PANEL */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-2xl font-semibold mb-4">
              Analysis Results
            </h2>

            {!result ? (
              <div className="text-slate-400 text-center py-20">
                No analysis yet
              </div>
            ) : (
              <div className="space-y-6">

                <div>
                  <h3 className="text-lg font-semibold mb-2">Overall Match</h3>

                  <div className="flex items-center gap-4">
                    <p
                      className={`text-4xl font-bold ${
                        result.overall_score >= 0.8
                          ? "text-green-600"
                          : result.overall_score >= 0.6
                          ? "text-yellow-500"
                          : "text-red-500"
                      }`}
                    >
                      {(result.overall_score * 100).toFixed(0)}%
                    </p>

                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        result.overall_score >= 0.8
                          ? "bg-green-100 text-green-700"
                          : result.overall_score >= 0.6
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {result.overall_score >= 0.8
                        ? "Excellent Fit"
                        : result.overall_score >= 0.6
                        ? "Moderate Match"
                        : "Needs Improvement"}
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-4">Section Scores</h3>

                  {[
                    { label: "Skills", value: result.skills_score },
                    { label: "Experience", value: result.experience_score },
                    { label: "Education", value: result.education_score },
                  ].map((item, idx) => (
                    <div key={idx} className="mb-4">
                      <div className="flex justify-between text-sm mb-1">
                        <span>{item.label}</span>
                        <span>{(item.value * 100).toFixed(0)}%</span>
                      </div>

                      <div className="w-full bg-slate-200 rounded-full h-3">
                        <div
                          className="bg-blue-600 h-3 rounded-full transition-all duration-500"
                          style={{ width: `${item.value * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Missing Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {result.missing_skills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Suggestions</h3>
                  <ul className="list-disc list-inside text-slate-700 space-y-1">
                    {result.suggestions.map((suggestion, idx) => (
                      <li key={idx}>{suggestion}</li>
                    ))}
                  </ul>
                </div>

              </div>
            )}
          </div>

        </div>
        <div className="mt-12 bg-white rounded-2xl shadow-lg p-6">
  <h2 className="text-2xl font-semibold mb-4">
    Bulk Candidate Ranking
  </h2>

  <input
    type="file"
    multiple
    accept=".pdf,.doc,.docx"
    onChange={(e) => setRankFiles(Array.from(e.target.files))}
    className="w-full border rounded-xl p-3"
  />

  <button
    onClick={handleRank}
    className="w-full mt-4 bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-xl font-semibold"
  >
    Rank Candidates
  </button>

  {rankings.length > 0 && (
    <div className="mt-6 space-y-3">
      {rankings.map((candidate, idx) => (
        <div
          key={idx}
          className="flex justify-between bg-slate-50 p-4 rounded-xl"
        >
        <div
  key={idx}
  className="bg-slate-50 p-4 rounded-xl space-y-3"
>
  <div className="flex justify-between items-center">
    <span className="font-medium">{candidate.filename}</span>
    <span className="font-semibold text-blue-600">
      {(candidate.score * 100).toFixed(0)}%
    </span>
  </div>

  <div>
    <p className="text-sm font-medium text-slate-600 mb-1">
      Matched Skills
    </p>
    <div className="flex flex-wrap gap-2">
      {candidate.matched_skills?.map((skill, i) => (
        <span
          key={i}
          className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs"
        >
          {skill}
        </span>
      ))}
    </div>
  </div>

  <div>
    <p className="text-sm font-medium text-slate-600 mb-1">
      Missing Skills
    </p>
    <div className="flex flex-wrap gap-2">
      {candidate.missing_skills?.map((skill, i) => (
        <span
          key={i}
          className="bg-red-100 text-red-700 px-2 py-1 rounded-full text-xs"
        >
          {skill}
        </span>
      ))}
    </div>
  </div>
</div>
        </div>
      ))}
    </div>
  )}
  {skippedFiles.length > 0 && (
  <div className="mt-6 bg-red-50 border border-red-200 rounded-xl p-4">
    <h3 className="font-semibold text-red-700 mb-2">
      Skipped Invalid Documents
    </h3>

    <ul className="list-disc list-inside text-red-600 text-sm space-y-1">
      {skippedFiles.map((file, idx) => (
        <li key={idx}>{file}</li>
      ))}
    </ul>
  </div>
)}
</div>
      </div>
    </div>
  );
}

export default App;