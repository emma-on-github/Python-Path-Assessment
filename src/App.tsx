import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { COURSE_LESSONS, CourseModuleId } from "./data/courseLessons";
import { getPyodide } from "./lib/pyodide";
import { CheatSheetPanel } from "./components/CheatSheetPanel";
import { HomePage } from "./components/HomePage";
import {
  createInitialCourseProgress,
  LessonProgress,
  SelfStudyCourse,
} from "./components/SelfStudyCourse";
import {
  CertificationExam,
  createInitialExamState,
  ExamSessionState,
} from "./components/CertificationExam";

type EngineStatus = "loading" | "ready" | "error";
type ActiveView = "home" | "course" | "exam" | "cheatsheet" | "privacy";

const NAV_ITEMS: { id: ActiveView; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "course", label: "Self-Study Course" },
  { id: "exam", label: "Certification Exam" },
  { id: "cheatsheet", label: "Cheat Sheet" },
  { id: "privacy", label: "Privacy" },
];

export default function App() {
  const [engineStatus, setEngineStatus] = useState<EngineStatus>("loading");
  const [engineError, setEngineError] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<ActiveView>("home");

  // All course progress, exam state, and learner name live strictly in temporary page memory.
  const [selectedModuleId, setSelectedModuleId] = useState<CourseModuleId>("beginner");
  const [selectedLessonId, setSelectedLessonId] = useState<string>("b1");
  const [lessonProgress, setLessonProgress] = useState<Record<string, LessonProgress>>(
    createInitialCourseProgress
  );

  const [learnerName, setLearnerName] = useState<string>("");
  const [examState, setExamState] = useState<ExamSessionState>(createInitialExamState);

  const initialisePyodide = useCallback(async () => {
    setEngineStatus("loading");
    setEngineError(null);
    try {
      await getPyodide();
      setEngineStatus("ready");
    } catch (err) {
      setEngineStatus("error");
      setEngineError(
        err instanceof Error
          ? err.message
          : "Could not initialise the in-browser Python runtime."
      );
    }
  }, []);

  useEffect(() => {
    initialisePyodide();
  }, [initialisePyodide]);

  const handleUpdateLesson = (
    lessonId: string,
    updater: (prev: LessonProgress) => LessonProgress
  ) => {
    setLessonProgress((prev) => ({
      ...prev,
      [lessonId]: updater(prev[lessonId]),
    }));
  };

  const handleSelectCourseLevel = (moduleId: CourseModuleId) => {
    setSelectedModuleId(moduleId);
    const moduleLessons = COURSE_LESSONS.filter((l) => l.moduleId === moduleId);
    const firstIncomplete = moduleLessons.find((l) => !lessonProgress[l.id]?.passed);
    setSelectedLessonId((firstIncomplete ?? moduleLessons[0]).id);
    setActiveView("course");
  };

  const handleReviewLessonFromExam = (moduleId: CourseModuleId, lessonId: string) => {
    setSelectedModuleId(moduleId);
    setSelectedLessonId(lessonId);
    setActiveView("course");
  };

  return (
    <div className="min-h-screen bg-[#F5F6F4] text-[#111816] flex flex-col">
      {/* Top Bar: 3-zone contract */}
      <header className="sticky top-0 z-20 border-b border-[#DDE2DD] bg-white/95 backdrop-blur-sm print:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              setActiveView("home");
            }}
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#111816] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F5C4D]"
          >
            Python Path Assessment
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-[15px] font-medium text-[#424E4A]"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  className={`py-1 transition-colors underline-offset-8 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F5C4D] ${
                    isActive
                      ? "font-semibold text-[#111816] underline decoration-[#0F5C4D] decoration-2"
                      : "hover:text-[#111816] hover:underline decoration-[#B8C4BE]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            {activeView !== "exam" ? (
              <button
                type="button"
                onClick={() => setActiveView("exam")}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0F5C4D] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0B463A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] whitespace-nowrap shrink-0"
              >
                <Award className="h-4 w-4" aria-hidden="true" />
                <span>Certification Exam</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveView("course")}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#CFD6CF] bg-white px-4 py-2 text-sm font-semibold text-[#111816] transition-colors hover:bg-[#F5F6F4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] whitespace-nowrap shrink-0"
              >
                <span>Back to Course</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile View Switcher (kept non-sticky to respect 15% mobile sticky height cap) */}
      <nav
        aria-label="Mobile navigation"
        className="flex items-center gap-1.5 overflow-x-auto border-b border-[#DDE2DD] bg-white px-4 py-2 md:hidden print:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveView(item.id)}
              className={`min-h-[40px] rounded-md px-3 py-1.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                isActive
                  ? "bg-[#0F5C4D] text-white"
                  : "text-[#424E4A] hover:bg-[#F5F6F4] hover:text-[#111816]"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6 sm:py-8">
        {/* WebAssembly Status Bar */}
        <div className="mb-5 flex flex-wrap items-center gap-3 print:hidden">
          {engineStatus === "loading" && (
            <span className="inline-flex items-center gap-2 text-sm font-medium text-[#424E4A] whitespace-nowrap shrink-0">
              <Loader2 className="h-4 w-4 animate-spin text-[#0F5C4D]" aria-hidden="true" />
              <span>Loading browser Python sandbox...</span>
            </span>
          )}

          {engineStatus === "ready" && (
            <span className="inline-flex items-center gap-2 text-sm font-medium text-[#424E4A] whitespace-nowrap shrink-0">
              <CheckCircle2 className="h-4 w-4 text-[#0F5C4D]" aria-hidden="true" />
              <span>Python 3 WebAssembly ready</span>
            </span>
          )}

          {engineStatus === "error" && (
            <span className="inline-flex items-center gap-2 text-sm font-medium text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{engineError}</span>
              <button
                type="button"
                onClick={initialisePyodide}
                className="underline hover:text-red-900"
              >
                Retry
              </button>
            </span>
          )}
        </div>

        {/* Active View Content */}
        {activeView === "home" && (
          <HomePage
            lessonProgress={lessonProgress}
            onSelectCourseLevel={handleSelectCourseLevel}
            onGoToExam={() => setActiveView("exam")}
            onGoToCheatSheet={() => setActiveView("cheatsheet")}
          />
        )}

        {activeView === "course" && (
          <SelfStudyCourse
            engineStatus={engineStatus}
            selectedModuleId={selectedModuleId}
            onSelectModule={setSelectedModuleId}
            selectedLessonId={selectedLessonId}
            onSelectLesson={setSelectedLessonId}
            lessonProgress={lessonProgress}
            onUpdateLesson={handleUpdateLesson}
            onGoToExam={() => setActiveView("exam")}
            onBackToHome={() => setActiveView("home")}
          />
        )}

        {activeView === "exam" && (
          <CertificationExam
            engineStatus={engineStatus}
            learnerName={learnerName}
            onLearnerNameChange={setLearnerName}
            examState={examState}
            onUpdateExamState={setExamState}
            onReviewLesson={handleReviewLessonFromExam}
          />
        )}

        {activeView === "cheatsheet" && <CheatSheetPanel />}

        {activeView === "privacy" && (
          <section
            aria-label="Zero-Storage UK GDPR Privacy Architecture"
            className="mx-auto max-w-3xl rounded-xl border border-[#DDE2DD] bg-white p-6 sm:p-8"
          >
            <div className="mb-5 flex items-center gap-3 border-b border-[#E6EAE6] pb-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#B8DDD3] bg-[#ECF5F2] text-[#0F5C4D]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-display text-2xl font-bold text-[#111816]">
                Zero-Storage UK GDPR Architecture
              </h2>
            </div>

            <div className="space-y-4 text-base leading-relaxed text-[#424E4A]">
              <p>
                Python Path Assessment is engineered to store zero personal data on any server or browser persistence
                layer.
              </p>
              <ul className="list-disc space-y-3 pl-5 text-[#424E4A]">
                <li>
                  <strong className="font-semibold text-[#111816]">Temporary Page Memory Only:</strong> Your lesson
                  progress, exam code, scores, and optional learner name exist solely in active React page memory and
                  clear immediately when the tab closes.
                </li>
                <li>
                  <strong className="font-semibold text-[#111816]">No Browser Persistence or Tracking:</strong> No
                  cookies, no <code>localStorage</code>, no <code>sessionStorage</code>, no user accounts, and no
                  analytics scripts are used.
                </li>
                <li>
                  <strong className="font-semibold text-[#111816]">
                    Local WebAssembly Execution &amp; On-Device Completion Records:
                  </strong>{" "}
                  All Python code, hidden exam test assertions, and PDF certificate rendering run directly inside your
                  browser. Certificates are informal educational completion records for personal self-study and are not
                  a recognised qualification or credential.
                </li>
              </ul>
            </div>
          </section>
        )}
      </main>

      <footer className="border-t border-[#DDE2DD] bg-white print:hidden">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
          <div className="mb-3 space-y-2 border-b border-[#ECEFEA] pb-3.5">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0F5C4D]" aria-hidden="true" />
              <p className="text-sm leading-relaxed text-[#424E4A]">
                <strong className="font-semibold text-[#111816]">Zero-Storage UK GDPR Privacy Notice:</strong> Python
                runs locally in your browser via WebAssembly. Lesson progress, exam answers, and optional learner names
                stay strictly in temporary page memory and are never saved to cookies, local storage, or any backend
                server.
              </p>
            </div>
            <p className="pl-6 text-sm leading-relaxed text-[#424E4A]">
              <strong className="font-semibold text-[#111816]">Educational Disclaimer:</strong> Assessments and
              certificates issued on this site are informal educational completion records only and do not constitute a
              recognised qualification or credential.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-[#63706B]">
            <span>Python Path Assessment · Created by Emma Hicks</span>
            <span>Client-Side Self-Study · Informal Completion Records Only</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
