import { useState } from "react";
import { ArrowRight, Award, BookOpen, CheckCircle2, FileCode2 } from "lucide-react";
import heroArtwork from "../assets/images/python_atelier_hero_1796646780689.jpg";
import { COURSE_LESSONS, COURSE_MODULES, CourseModuleId } from "../data/courseLessons";
import { LessonProgress } from "./SelfStudyCourse";

interface HomePageProps {
  lessonProgress: Record<string, LessonProgress>;
  onSelectCourseLevel: (moduleId: CourseModuleId) => void;
  onGoToExam: () => void;
  onGoToCheatSheet: () => void;
}

export function HomePage({
  lessonProgress,
  onSelectCourseLevel,
  onGoToExam,
  onGoToCheatSheet,
}: HomePageProps) {
  const [imgError, setImgError] = useState(false);
  const totalCompleted = COURSE_LESSONS.filter((l) => lessonProgress[l.id]?.passed).length;

  const firstIncompleteLesson = COURSE_LESSONS.find((l) => !lessonProgress[l.id]?.passed);
  const recommendedModuleId: CourseModuleId = firstIncompleteLesson
    ? firstIncompleteLesson.moduleId
    : "beginner";

  return (
    <div className="space-y-8">
      {/* Two-Column Editorial Split Hero */}
      <section className="overflow-hidden rounded-xl border border-[#DDE2DD] bg-white">
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col justify-between p-6 sm:p-9 lg:col-span-7">
            <div>
              <p className="text-sm font-semibold text-[#0F5C4D]">
                Self-Study Python Training &amp; Certification
              </p>
              <h1 className="mt-2.5 font-display text-[clamp(2rem,3.4vw,2.85rem)] font-bold leading-[1.12] tracking-tight text-[#111816] [text-wrap:balance]">
                Learn Python step by step, right in your browser
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#424E4A]">
                Pick a level below to begin with guided baby-step lessons, hands-on coding exercises, and an
                interactive Python 3 sandbox. Everything runs locally on your device with zero server storage.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#63706B] tabular-nums">
                <span>18 Guided Lessons</span>
                <span aria-hidden="true">·</span>
                <span>15 Exam Challenges</span>
                <span aria-hidden="true">·</span>
                <span>On-Device PDF Certificates</span>
              </div>
            </div>

            <div className="mt-7 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onSelectCourseLevel(recommendedModuleId)}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#0F5C4D] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B463A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] whitespace-nowrap shrink-0"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {totalCompleted > 0 && totalCompleted < COURSE_LESSONS.length
                      ? "Continue Course"
                      : "Start Beginner Course"}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onGoToExam}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#CFD6CF] bg-white px-4 py-2.5 text-sm font-semibold text-[#111816] transition-colors hover:bg-[#F5F6F4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] whitespace-nowrap shrink-0"
                >
                  <Award className="h-4 w-4 text-[#0F5C4D]" aria-hidden="true" />
                  <span>Take Certification Exam</span>
                </button>
              </div>

              {totalCompleted > 0 && (
                <div className="flex flex-wrap items-center gap-2.5 border-t border-[#ECEFEA] pt-4 text-sm font-medium text-[#424E4A]">
                  <CheckCircle2 className="h-4 w-4 text-[#0F5C4D]" aria-hidden="true" />
                  <span className="tabular-nums">
                    Current session progress: <strong className="text-[#111816]">{totalCompleted}</strong> of{" "}
                    {COURSE_LESSONS.length} lessons completed
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Right Media Column */}
          <div className="relative min-h-[240px] border-t border-[#DDE2DD] bg-[#131B1E] lg:col-span-5 lg:min-h-[340px] lg:border-t-0 lg:border-l">
            {!imgError ? (
              <img
                src={heroArtwork}
                alt="Architectural geometric pathways illustrating progressive Python programming modules"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-[#131B1E] p-8 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-[#2A3B3F] bg-[#1A262A] text-[#6EE7B7]">
                  <BookOpen className="h-7 w-7" aria-hidden="true" />
                </div>
                <p className="mt-4 font-display text-lg font-semibold text-white">
                  Interactive Python 3 Studio
                </p>
                <p className="mt-1 text-sm text-[#9FB0AA]">
                  Beginner, Intermediate, and Advanced Pathways
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Course Level Selection Grid */}
      <section aria-label="Course Levels">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#111816]">
            Choose Your Course Level
          </h2>
          <p className="text-sm text-[#63706B]">
            3 structured modules · 6 lessons per level
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {COURSE_MODULES.map((mod) => {
            const lessons = COURSE_LESSONS.filter((l) => l.moduleId === mod.id);
            const completedCount = lessons.filter((l) => lessonProgress[l.id]?.passed).length;
            const percent = Math.round((completedCount / lessons.length) * 100);
            const levelTitle = mod.title.replace(/^Module \d+:\s*/, "");
            const shortLevelName =
              mod.id === "beginner"
                ? "Beginner"
                : mod.id === "intermediate"
                  ? "Intermediate"
                  : "Advanced";

            return (
              <article
                key={mod.id}
                className="flex flex-col justify-between rounded-xl border border-[#DDE2DD] bg-white p-6 transition-colors hover:border-[#99B8AE]"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-display text-2xl font-bold tracking-tight text-[#0F5C4D] tabular-nums">
                      0{mod.number}
                    </span>
                    <span className="text-sm font-medium text-[#63706B] tabular-nums">
                      {lessons.length} Lessons
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-xl font-bold tracking-tight text-[#111816]">
                    {levelTitle}
                  </h3>

                  <p className="mt-2 text-[15px] leading-relaxed text-[#424E4A]">
                    {mod.subtitle}
                  </p>

                  {/* Lesson Preview List */}
                  <ul className="mt-5 space-y-2.5 border-t border-[#ECEFEA] pt-4 text-sm">
                    {lessons.map((lesson) => {
                      const isDone = Boolean(lessonProgress[lesson.id]?.passed);
                      return (
                        <li key={lesson.id} className="flex items-center gap-2.5">
                          {isDone ? (
                            <CheckCircle2
                              className="h-4 w-4 shrink-0 text-[#0F5C4D]"
                              aria-hidden="true"
                            />
                          ) : (
                            <span
                              className="w-4 shrink-0 text-center font-mono text-xs font-semibold text-[#63706B] tabular-nums"
                              aria-hidden="true"
                            >
                              {lesson.lessonNumber}.
                            </span>
                          )}
                          <span className={isDone ? "font-medium text-[#0B463A]" : "text-[#424E4A]"}>
                            {lesson.title}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="mt-6 border-t border-[#ECEFEA] pt-4">
                  <div className="mb-2 flex items-center justify-between text-sm font-medium text-[#424E4A] tabular-nums">
                    <span>Progress</span>
                    <span>
                      {completedCount} / {lessons.length} ({percent}%)
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-valuenow={completedCount}
                    aria-valuemin={0}
                    aria-valuemax={lessons.length}
                    aria-label={`${levelTitle} progress`}
                    className="mb-4 h-2 w-full overflow-hidden rounded-full bg-[#E7EBE7]"
                  >
                    <div
                      className="h-full rounded-full bg-[#0F5C4D] transition-all duration-300"
                      style={{ width: `${percent}%` }}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectCourseLevel(mod.id)}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0F5C4D] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B463A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] whitespace-nowrap"
                  >
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {completedCount > 0 && completedCount < lessons.length
                        ? `Continue ${shortLevelName} Course`
                        : completedCount === lessons.length
                          ? `Review ${shortLevelName} Course`
                          : `Start ${shortLevelName} Course`}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Secondary Actions: Certification Exam & Cheat Sheet */}
      <section aria-label="Additional Resources" className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#DDE2DD] bg-white p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-bold text-[#111816]">
              Ready for Your Completion Record?
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[#424E4A]">
              Take a Beginner, Intermediate, or Advanced exam—or the full assessment—to download an informal
              educational completion certificate (not a recognised qualification or credential).
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToExam}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#CFD6CF] bg-white px-4 py-2 text-sm font-semibold text-[#111816] transition-colors hover:bg-[#F5F6F4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] whitespace-nowrap shrink-0"
          >
            <Award className="h-4 w-4 text-[#0F5C4D]" aria-hidden="true" />
            <span>Go to Certification Exam</span>
          </button>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#DDE2DD] bg-white p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-bold text-[#111816]">
              Python Syntax Cheat Sheet
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[#424E4A]">
              Browse quick examples for variables, loops, dictionaries, classes, decorators, and generators anytime.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToCheatSheet}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#CFD6CF] bg-white px-4 py-2 text-sm font-semibold text-[#111816] transition-colors hover:bg-[#F5F6F4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] whitespace-nowrap shrink-0"
          >
            <FileCode2 className="h-4 w-4 text-[#0F5C4D]" aria-hidden="true" />
            <span>Open Cheat Sheet</span>
          </button>
        </div>
      </section>
    </div>
  );
}
