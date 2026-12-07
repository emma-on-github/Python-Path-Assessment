import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Code2,
  Lightbulb,
  Loader2,
  Play,
  Terminal,
} from "lucide-react";
import {
  COURSE_LESSONS,
  COURSE_MODULES,
  CourseLesson,
  CourseModuleId,
} from "../data/courseLessons";
import { PythonExecutionResult, runPythonCode } from "../lib/pyodide";
import { CodeEditor } from "./CodeEditor";

export interface LessonProgress {
  code: string;
  passed: boolean;
  hintVisible: boolean;
  solutionVisible: boolean;
  lastResult: PythonExecutionResult | null;
}

export function createInitialCourseProgress(): Record<string, LessonProgress> {
  const initial: Record<string, LessonProgress> = {};
  for (const lesson of COURSE_LESSONS) {
    initial[lesson.id] = {
      code: lesson.starterCode,
      passed: false,
      hintVisible: false,
      solutionVisible: false,
      lastResult: null,
    };
  }
  return initial;
}

interface SelfStudyCourseProps {
  engineStatus: "loading" | "ready" | "error";
  selectedModuleId: CourseModuleId;
  onSelectModule: (moduleId: CourseModuleId) => void;
  selectedLessonId: string;
  onSelectLesson: (lessonId: string) => void;
  lessonProgress: Record<string, LessonProgress>;
  onUpdateLesson: (
    lessonId: string,
    updater: (prev: LessonProgress) => LessonProgress
  ) => void;
  onGoToExam: () => void;
  onBackToHome: () => void;
}

export function SelfStudyCourse({
  engineStatus,
  selectedModuleId,
  onSelectModule,
  selectedLessonId,
  onSelectLesson,
  lessonProgress,
  onUpdateLesson,
  onGoToExam,
  onBackToHome,
}: SelfStudyCourseProps) {
  const [isRunning, setIsRunning] = useState(false);

  const moduleLessons = useMemo(
    () => COURSE_LESSONS.filter((l) => l.moduleId === selectedModuleId),
    [selectedModuleId]
  );

  const activeModule =
    COURSE_MODULES.find((m) => m.id === selectedModuleId) ?? COURSE_MODULES[0];

  const activeLesson: CourseLesson =
    moduleLessons.find((l) => l.id === selectedLessonId) ?? moduleLessons[0];
  const currentState = lessonProgress[activeLesson.id];

  const moduleCompleted = useMemo(
    () => moduleLessons.filter((l) => lessonProgress[l.id]?.passed).length,
    [moduleLessons, lessonProgress]
  );

  const modulePercent = Math.round(
    (moduleCompleted / moduleLessons.length) * 100
  );

  const totalCompleted = useMemo(
    () => COURSE_LESSONS.filter((l) => lessonProgress[l.id]?.passed).length,
    [lessonProgress]
  );

  const overallPercent = Math.round(
    (totalCompleted / COURSE_LESSONS.length) * 100
  );

  const handleModuleChange = (moduleId: CourseModuleId) => {
    onSelectModule(moduleId);
    const lessonsInModule = COURSE_LESSONS.filter((l) => l.moduleId === moduleId);
    const firstIncomplete = lessonsInModule.find((l) => !lessonProgress[l.id]?.passed);
    if (firstIncomplete) {
      onSelectLesson(firstIncomplete.id);
    } else if (lessonsInModule[0]) {
      onSelectLesson(lessonsInModule[0].id);
    }
  };

  const handleRunLesson = async () => {
    if (engineStatus !== "ready" || isRunning) return;
    setIsRunning(true);
    const lesson = activeLesson;

    try {
      const result = await runPythonCode(currentState.code, {
        hiddenTests: lesson.hiddenTests,
      });

      const didPass = !result.errorType && result.testsPassed;
      onUpdateLesson(lesson.id, (prev) => ({
        ...prev,
        lastResult: result,
        passed: prev.passed || didPass,
      }));
    } catch (err) {
      onUpdateLesson(lesson.id, (prev) => ({
        ...prev,
        lastResult: {
          stdout: "",
          returnValue: null,
          errorType: "RuntimeError",
          traceback: err instanceof Error ? err.message : "Execution error",
          friendlyTip: "Unable to run code in the Python sandbox right now.",
          testsPassed: false,
          testMessage: null,
        },
      }));
    } finally {
      setIsRunning(false);
    }
  };

  const handleNextLesson = () => {
    const idx = COURSE_LESSONS.findIndex((l) => l.id === activeLesson.id);
    if (idx >= 0 && idx < COURSE_LESSONS.length - 1) {
      const next = COURSE_LESSONS[idx + 1];
      onSelectModule(next.moduleId);
      onSelectLesson(next.id);
    } else {
      onGoToExam();
    }
  };

  const isLastOverallLesson =
    activeLesson.id === COURSE_LESSONS[COURSE_LESSONS.length - 1].id;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      {/* LEFT SIDEBAR: Course Level & Vertical Lesson Progression */}
      <aside
        aria-label="Course Progression and Lessons"
        className="space-y-4 lg:col-span-4 xl:col-span-3"
      >
        <div className="rounded-xl border border-[#DDE2DD] bg-white p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onBackToHome}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F5C4D] hover:text-[#0B463A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>All Levels</span>
            </button>
            <span className="text-sm font-semibold text-[#63706B] tabular-nums">
              {totalCompleted} / {COURSE_LESSONS.length} total
            </span>
          </div>

          <h2 className="font-display text-lg font-bold text-[#111816]">
            {activeModule.title}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-[#424E4A]">
            {activeModule.subtitle}
          </p>

          {/* Module Progression Bar */}
          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-sm font-semibold text-[#424E4A] tabular-nums">
              <span>Level Progress</span>
              <span>
                {moduleCompleted} of {moduleLessons.length} ({modulePercent}%)
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={moduleCompleted}
              aria-valuemin={0}
              aria-valuemax={moduleLessons.length}
              aria-label={`${activeModule.title} progress`}
              className="h-2.5 w-full overflow-hidden rounded-full bg-[#E7EBE7]"
            >
              <div
                className="h-full rounded-full bg-[#0F5C4D] transition-all duration-300"
                style={{ width: `${modulePercent}%` }}
              />
            </div>
          </div>

          {/* Vertical Lesson Progression List */}
          <div className="mt-5 border-t border-[#E6EAE6] pt-4">
            <p className="mb-2.5 text-xs font-semibold text-[#63706B]">
              Lessons
            </p>
            <nav aria-label="Module lessons" className="space-y-2">
              {moduleLessons.map((lesson) => {
                const isCurrent = lesson.id === activeLesson.id;
                const isDone = Boolean(lessonProgress[lesson.id]?.passed);

                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => onSelectLesson(lesson.id)}
                    aria-current={isCurrent ? "step" : undefined}
                    className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] ${
                      isCurrent
                        ? "border-[#0F5C4D] bg-[#ECF5F2] text-[#111816]"
                        : isDone
                          ? "border-[#B8DDD3] bg-[#F3FAF7] text-[#0B463A] hover:bg-[#ECF5F2]"
                          : "border-[#DDE2DD] bg-white text-[#424E4A] hover:bg-[#F5F6F4]"
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold tabular-nums ${
                        isCurrent
                          ? "bg-[#0F5C4D] text-white"
                          : isDone
                            ? "bg-[#15735B] text-white"
                            : "bg-[#EEF1EE] text-[#424E4A]"
                      }`}
                    >
                      {isDone && !isCurrent ? (
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        lesson.lessonNumber
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">
                        {lesson.title}
                      </p>
                      <p
                        className={`text-xs ${
                          isCurrent
                            ? "font-medium text-[#0F5C4D]"
                            : isDone
                              ? "text-[#15735B]"
                              : "text-[#63706B]"
                        }`}
                      >
                        {isDone ? "Completed" : isCurrent ? "In progress" : "Not started"}
                      </p>
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Switch Course Level */}
          <div className="mt-5 border-t border-[#E6EAE6] pt-4">
            <p className="mb-2 text-xs font-semibold text-[#63706B]">
              Switch Level ({overallPercent}% overall)
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {COURSE_MODULES.map((mod) => {
                const lessons = COURSE_LESSONS.filter((l) => l.moduleId === mod.id);
                const doneCount = lessons.filter((l) => lessonProgress[l.id]?.passed).length;
                const isSelected = mod.id === selectedModuleId;
                const shortLabel =
                  mod.id === "beginner"
                    ? "Beginner"
                    : mod.id === "intermediate"
                      ? "Intermed."
                      : "Advanced";

                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => handleModuleChange(mod.id)}
                    className={`rounded-lg border px-2 py-2 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] ${
                      isSelected
                        ? "border-[#0F5C4D] bg-[#0F5C4D] text-white"
                        : "border-[#DDE2DD] bg-[#F7F8F6] text-[#424E4A] hover:bg-[#ECEFEA]"
                    }`}
                  >
                    <span className="block text-xs font-semibold">{shortLabel}</span>
                    <span
                      className={`block text-xs tabular-nums ${
                        isSelected ? "text-[#D1ECE3]" : "text-[#63706B]"
                      }`}
                    >
                      {doneCount}/{lessons.length}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 border-t border-[#E6EAE6] pt-4">
            <button
              type="button"
              onClick={onGoToExam}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#CFD6CF] bg-white px-3.5 py-2 text-sm font-semibold text-[#111816] transition-colors hover:bg-[#F5F6F4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] whitespace-nowrap"
            >
              <Award className="h-4 w-4 text-[#0F5C4D]" aria-hidden="true" />
              <span>Take Certification Exam</span>
            </button>
          </div>
        </div>
      </aside>

      {/* RIGHT WORKSPACE: 1. Lesson -> 2. Hands-On Exercise -> 3. Python Sandbox */}
      <div className="space-y-5 lg:col-span-8 xl:col-span-9">
        {/* 1. Lesson Explanation Card */}
        <section
          aria-label="Lesson Explanation"
          className="rounded-xl border border-[#DDE2DD] bg-white p-6"
        >
          <div className="mb-2 flex items-center gap-2 text-sm text-[#63706B]">
            <BookOpen className="h-4 w-4 text-[#0F5C4D]" aria-hidden="true" />
            <span className="font-semibold text-[#0F5C4D]">
              Lesson {activeLesson.lessonNumber} of {moduleLessons.length}
            </span>
          </div>

          <h3 className="font-display text-2xl font-bold tracking-tight text-[#111816]">
            {activeLesson.title}
          </h3>

          <p className="mt-3 text-base leading-relaxed text-[#424E4A]">
            {activeLesson.explanation}
          </p>

          <div className="mt-4">
            <p className="mb-2 text-sm font-semibold text-[#111816]">Syntax Example</p>
            <pre className="overflow-x-auto rounded-lg border border-[#222E33] bg-[#131B1E] px-4 py-3 font-mono text-sm leading-relaxed text-[#F1F5F4]">
              <code>{activeLesson.syntaxExample}</code>
            </pre>
          </div>

          <div className="mt-4 rounded-lg border border-[#E3E7E2] bg-[#F7F8F6] p-4">
            <p className="text-sm font-semibold text-[#111816]">Why it matters</p>
            <p className="mt-1 text-sm leading-relaxed text-[#424E4A]">
              {activeLesson.whyItMatters}
            </p>
          </div>
        </section>

        {/* 2. Hands-On Exercise Card (Full Width Below Lesson, Before Sandbox) */}
        <section
          aria-label="Hands-On Exercise"
          className="rounded-xl border border-[#DDE2DD] bg-white p-6"
        >
          <h4 className="font-display text-lg font-bold text-[#111816]">Hands-On Exercise</h4>
          <p className="mt-2 text-base leading-relaxed text-[#424E4A]">
            {activeLesson.taskPrompt}
          </p>

          <div className="mt-4 rounded-lg border border-[#E3E7E2] bg-[#F7F8F6] px-4 py-3">
            <p className="text-sm font-semibold text-[#111816]">Target Behaviour</p>
            <p className="mt-1 font-mono text-sm text-[#111816]">
              {activeLesson.expectedSummary}
            </p>
          </div>

          <div className="mt-4 border-t border-[#E6EAE6] pt-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  onUpdateLesson(activeLesson.id, (prev) => ({
                    ...prev,
                    hintVisible: !prev.hintVisible,
                  }))
                }
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#CFD6CF] bg-white px-4 py-2 text-sm font-semibold text-[#111816] transition-colors hover:bg-[#F5F6F4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] whitespace-nowrap shrink-0"
              >
                <Lightbulb className="h-4 w-4 text-amber-600" aria-hidden="true" />
                <span>{currentState.hintVisible ? "Hide Hint" : "Show Hint"}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onUpdateLesson(activeLesson.id, (prev) => ({
                    ...prev,
                    solutionVisible: !prev.solutionVisible,
                  }))
                }
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#CFD6CF] bg-white px-4 py-2 text-sm font-semibold text-[#111816] transition-colors hover:bg-[#F5F6F4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] whitespace-nowrap shrink-0"
              >
                <Code2 className="h-4 w-4 text-[#0F5C4D]" aria-hidden="true" />
                <span>{currentState.solutionVisible ? "Hide Solution" : "Show Solution"}</span>
              </button>
            </div>

            {currentState.hintVisible && (
              <div className="mt-3 whitespace-pre-line rounded-lg border border-amber-200 bg-amber-50/70 p-4 text-sm leading-relaxed text-amber-950">
                {activeLesson.hint}
              </div>
            )}

            {currentState.solutionVisible && (
              <div className="mt-3 rounded-lg border border-[#B8DDD3] bg-[#ECF5F2]/60 p-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[#0B463A]">Sample Solution</p>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateLesson(activeLesson.id, (prev) => ({
                        ...prev,
                        code: activeLesson.solution,
                      }))
                    }
                    className="rounded-md border border-[#99B8AE] bg-white px-3 py-1 text-xs font-semibold text-[#0F5C4D] transition-colors hover:bg-[#ECF5F2]"
                  >
                    Load into Sandbox
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-md border border-[#222E33] bg-[#131B1E] px-3.5 py-3 font-mono text-sm leading-relaxed text-[#F1F5F4]">
                  <code>{activeLesson.solution}</code>
                </pre>
              </div>
            )}
          </div>
        </section>

        {/* 3. Larger Python Sandbox, Controls & Console Output */}
        <section
          aria-label="Python Sandbox and Console Output"
          className="space-y-4 rounded-xl border border-[#DDE2DD] bg-white p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-display text-lg font-bold text-[#111816]">Python Sandbox</h4>
              <p className="text-sm text-[#424E4A]">
                Write and test your code directly in the browser before moving to the next lesson.
              </p>
            </div>
            {currentState.passed && (
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F5C4D]">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Lesson Completed</span>
              </span>
            )}
          </div>

          <CodeEditor
            size="large"
            value={currentState.code}
            onChange={(nextCode) =>
              onUpdateLesson(activeLesson.id, (prev) => ({
                ...prev,
                code: nextCode,
              }))
            }
            onReset={() =>
              onUpdateLesson(activeLesson.id, (prev) => ({
                ...prev,
                code: activeLesson.starterCode,
                lastResult: null,
              }))
            }
            onRunShortcut={handleRunLesson}
            disabled={isRunning}
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleRunLesson}
              disabled={engineStatus !== "ready" || isRunning}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#0F5C4D] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B463A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] disabled:cursor-not-allowed disabled:bg-[#D5DCD6] disabled:text-[#63706B] whitespace-nowrap shrink-0"
            >
              {engineStatus === "loading" || isRunning ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              )}
              <span>
                {engineStatus === "loading"
                  ? "Initialising Python..."
                  : isRunning
                    ? "Running Checks..."
                    : "Run & Check Code"}
              </span>
            </button>

            {currentState.passed && (
              <button
                type="button"
                onClick={handleNextLesson}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#111816] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#27332F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111816] whitespace-nowrap shrink-0"
              >
                {isLastOverallLesson ? (
                  <>
                    <Award className="h-4 w-4" aria-hidden="true" />
                    <span>Go to Certification Exam</span>
                  </>
                ) : (
                  <>
                    <span>Next Lesson</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </button>
            )}
          </div>

          {/* Console Output */}
          <div className="overflow-hidden rounded-xl border border-[#DDE2DD] bg-white">
            <div className="flex items-center justify-between border-b border-[#E6EAE6] bg-[#F7F8F6] px-4 py-2.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#111816]">
                <Terminal className="h-4 w-4 text-[#63706B]" aria-hidden="true" />
                <span>Console Output</span>
              </div>
              {currentState.lastResult && !currentState.lastResult.errorType && (
                <span className="text-sm text-[#63706B]">Executed in browser</span>
              )}
            </div>

            <div className="p-4">
              {!currentState.lastResult ? (
                <p className="font-mono text-sm text-[#63706B]">
                  Click &quot;Run &amp; Check Code&quot; to test your solution.
                </p>
              ) : (
                <div className="space-y-3">
                  <div>
                    <p className="mb-1.5 text-sm font-medium text-[#424E4A]">Printed Output (stdout)</p>
                    <pre className="min-h-[64px] overflow-x-auto rounded-lg border border-[#222E33] bg-[#131B1E] px-4 py-3 font-mono text-base leading-relaxed text-[#F1F5F4]">
                      <code>
                        {currentState.lastResult.stdout.length > 0
                          ? currentState.lastResult.stdout
                          : "(nothing printed)"}
                      </code>
                    </pre>
                  </div>

                  {currentState.lastResult.returnValue !== null && (
                    <div>
                      <p className="mb-1.5 text-sm font-medium text-[#424E4A]">Return Value</p>
                      <pre className="overflow-x-auto rounded-lg border border-[#E3E7E2] bg-[#F7F8F6] px-4 py-2.5 font-mono text-sm text-[#111816]">
                        <code>{currentState.lastResult.returnValue}</code>
                      </pre>
                    </div>
                  )}

                  {currentState.lastResult.errorType && (
                    <div className="space-y-2.5 rounded-lg border border-red-200 bg-red-50/70 p-4">
                      {currentState.lastResult.friendlyTip && (
                        <div className="flex items-start gap-2.5">
                          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
                          <p className="text-base font-medium leading-relaxed text-red-950">
                            {currentState.lastResult.friendlyTip}
                          </p>
                        </div>
                      )}
                      {currentState.lastResult.traceback && (
                        <pre className="overflow-x-auto rounded-md border border-[#222E33] bg-[#131B1E] px-3.5 py-3 font-mono text-sm leading-relaxed text-red-300">
                          <code>{currentState.lastResult.traceback}</code>
                        </pre>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Grading Result Banner */}
          {currentState.lastResult &&
            !currentState.lastResult.errorType &&
            currentState.lastResult.testsPassed && (
              <div
                role="status"
                className="flex flex-col justify-between gap-3 rounded-xl border border-[#B8DDD3] bg-[#ECF5F2] p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0F5C4D]" aria-hidden="true" />
                  <div>
                    <p className="text-base font-semibold text-[#0B463A]">
                      Lesson Complete — All Checks Passed
                    </p>
                    <p className="text-sm text-[#155E4B]">
                      Great work! Your code passed all WebAssembly checks.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleNextLesson}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#0F5C4D] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0B463A] whitespace-nowrap shrink-0"
                >
                  <span>{isLastOverallLesson ? "Start Certification Exam" : "Next Lesson"}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}

          {currentState.lastResult &&
            !currentState.lastResult.errorType &&
            !currentState.lastResult.testsPassed && (
              <div
                role="status"
                className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-950"
              >
                <p className="text-base font-semibold text-amber-900">Not quite there yet</p>
                <p className="mt-1 text-sm leading-relaxed text-amber-900">
                  {currentState.lastResult.testMessage ||
                    "Check your logic against the target behaviour and try running again."}
                </p>
              </div>
            )}
        </section>
      </div>
    </div>
  );
}
