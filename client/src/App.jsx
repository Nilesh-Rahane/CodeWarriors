import { useCallback, useEffect, useRef, useState } from "react";
import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import Workspace from "./components/Workspace.jsx";
import AnalysisResults from "./components/AnalysisResults.jsx";
import Features from "./components/Features.jsx";
import ProductPreview from "./components/ProductPreview.jsx";
import Footer from "./components/Footer.jsx";
import Toast from "./components/Toast.jsx";
import { EXAMPLE_REQUEST } from "./data/sampleData.js";
import { analyzeProjectRequest } from "./services/analyzeApi.js";

export default function App() {
  const [requestText, setRequestText] = useState("");
  const [status, setStatus] = useState("idle"); // "idle" | "loading" | "success" | "error"
  const [error, setError] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [draftBrief, setDraftBrief] = useState("");
  const [checkedDeliverables, setCheckedDeliverables] = useState([]);
  const [toast, setToast] = useState(null);

  const timerRef = useRef(null);
  const abortControllerRef = useRef(null);
  const isSubmittingRef = useRef(false);
  const resultsRef = useRef(null);

  const showToast = useCallback((nextToast) => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }
    setToast(nextToast);
    timerRef.current = window.setTimeout(() => {
      setToast(null);
      timerRef.current = null;
    }, 4500);
  }, []);

  const dismissToast = useCallback(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setToast(null);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // Scroll and focus the results section cleanly once a live result arrives
  useEffect(() => {
    if (status === "success" && analysisResult && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      resultsRef.current.focus({ preventScroll: true });
    }
  }, [status, analysisResult]);

  const handleLoadExample = () => {
    if (isSubmittingRef.current) return;
    setRequestText(EXAMPLE_REQUEST);
    setError(null);
    if (status === "error") {
      setStatus(analysisResult ? "success" : "idle");
    }
    showToast({
      title: "Sample request loaded",
      message: "Edit the text or click Analyze Request to send it to the backend API.",
      variant: "success",
    });
  };

  const handleClear = () => {
    if (isSubmittingRef.current) return;
    setRequestText("");
    setError(null);
    setAnalysisResult(null);
    setDraftBrief("");
    setCheckedDeliverables([]);
    setStatus("idle");
  };

  const handleChangeText = (value) => {
    setRequestText(value);
    if (error) {
      setError(null);
      if (status === "error") {
        setStatus(analysisResult ? "success" : "idle");
      }
    }
  };

  const handleAnalyze = async () => {
    if (isSubmittingRef.current) return;
    if (requestText.trim().length === 0) return;

    isSubmittingRef.current = true;
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setStatus("loading");
    setError(null);

    try {
      const data = await analyzeProjectRequest(requestText, {
        signal: controller.signal,
      });

      setAnalysisResult(data);
      setDraftBrief(data.draftBrief);
      setCheckedDeliverables(data.deliverables.map((item) => Boolean(item.completed)));
      setStatus("success");

      showToast({
        title: "Analysis complete",
        message: "Structured requirements and draft brief are ready below.",
        variant: "success",
      });
    } catch (err) {
      if (err?.name === "AbortError") {
        return;
      }

      setError({
        status: err?.status ?? 0,
        code: err?.code ?? "ERROR",
        message:
          err?.message ||
          "Unable to complete analysis right now. Please try again.",
        retryable: err?.retryable !== false,
      });
      setStatus("error");

      showToast({
        title: "Analysis failed",
        message: err?.message || "Please review the error details and try again.",
        variant: "error",
      });
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      isSubmittingRef.current = false;
    }
  };

  const handleToggleDeliverable = (index) => {
    setCheckedDeliverables((prev) =>
      prev.map((checked, idx) => (idx === index ? !checked : checked))
    );
  };

  const handleResetDraftBrief = () => {
    if (!analysisResult) return;
    setDraftBrief(analysisResult.draftBrief);
    showToast({
      title: "Draft reset",
      message: "Restored the original generated project brief.",
      variant: "info",
    });
  };

  const handleCopyBrief = async () => {
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) {
        throw new Error("Clipboard API unavailable");
      }
      await navigator.clipboard.writeText(draftBrief);
      showToast({
        title: "Brief copied to clipboard",
        message: "Ready to paste into Notion, Google Docs, or email.",
        variant: "success",
      });
      return true;
    } catch {
      showToast({
        title: "Could not copy brief",
        message: "Your browser blocked clipboard access. Please select and copy manually.",
        variant: "error",
      });
      return false;
    }
  };

  return (
    <div className="min-h-screen bg-white text-midnight">
      <Navbar />
      <main>
        <Hero />
        <Workspace
          requestText={requestText}
          status={status}
          error={error}
          onChangeText={handleChangeText}
          onLoadExample={handleLoadExample}
          onClear={handleClear}
          onAnalyze={handleAnalyze}
          onRetry={handleAnalyze}
        />
        <AnalysisResults
          result={analysisResult}
          draftBrief={draftBrief}
          checkedDeliverables={checkedDeliverables}
          onChangeDraftBrief={setDraftBrief}
          onResetDraftBrief={handleResetDraftBrief}
          onToggleDeliverable={handleToggleDeliverable}
          onCopyBrief={handleCopyBrief}
          sectionRef={resultsRef}
        />
        <Features />
        <ProductPreview />
      </main>
      <Footer />
      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
