"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import LessonVideoPlayer from "./LessonVideoPlayer";
import { CourseViewerProps, Lesson } from "./types";
import { processCourseDetailsForViewer } from "./utils";
import CourseCertificateCTA from "./CourseCertificateCTA";
import CourseReviewPrompt from "./CourseReviewPrompt";
import LessonPager from "./LessonPager";
import {
  readLastOpenedLessonId,
  readLessonIdFromLocation,
  writeLastOpenedLessonId,
  writeLessonUrl,
} from "./lessonUrl";
import { findContinueLesson, lessonNeighbors } from "@/lib/courseLessonNav";
import Link from "next/link";
import { toast } from "sonner";
import { Download, Eye, ClipboardList } from "lucide-react";
import {
  getAssignmentStatusClasses,
  getAssignmentStatusLabel,
} from "@/lib/assignmentHelpers";
import type { CourseProgressData } from "@/lib/courseProgressApi";
import { useCourseProgressSync } from "@/hooks/useCourseProgressSync";
import {
  getQuizStatusClasses,
  getQuizStatusLabel,
} from "@/lib/quizHelpers";
import { downloadLessonResource } from "@/lib/downloadLessonResource";
import { viewLessonMaterial } from "@/lib/lessonMaterial";

export default function DesktopCourseViewer({
  courseDetails,
  userCompletedLessonIds,
  courseSlug,
  accessToken,
  studentId,
  apiProgressPercent: initialApiProgressPercent,
  assignmentSubmissionStatuses = {},
  quizSubmissionStatuses = {},
  completedQuizIds: initialCompletedQuizIds = [],
  courseCertificate = null,
  requestedLessonId = null,
}: CourseViewerProps) {
  const [completedLessonIds, setCompletedLessonIds] = useState(
    userCompletedLessonIds
  );
  const [completedQuizIds, setCompletedQuizIds] = useState(
    new Set(initialCompletedQuizIds)
  );
  const [apiProgressPercent, setApiProgressPercent] = useState(
    initialApiProgressPercent ?? null
  );

  const { chapters, progress } = useMemo(
    () =>
      processCourseDetailsForViewer(
        courseDetails,
        completedLessonIds,
        apiProgressPercent
      ),
    [courseDetails, completedLessonIds, apiProgressPercent]
  );

  const lessons = useMemo(
    () => chapters.flatMap((chapter) => chapter.lessons),
    [chapters]
  );

  const lessonById = useCallback(
    (lessonId: number | null) =>
      lessonId ? lessons.find((lesson) => lesson.id === lessonId) ?? null : null,
    [lessons]
  );

  const [activeLesson, setActiveLesson] = useState<Lesson | null>(() => {
    return (
      lessonById(requestedLessonId) ??
      findContinueLesson(lessons)
    );
  });

  const openLesson = useCallback(
    (lesson: Lesson, mode: "push" | "replace" = "push") => {
      setActiveLesson(lesson);
      writeLastOpenedLessonId(studentId, courseSlug, lesson.id);
      writeLessonUrl(courseSlug, lesson.id, mode);
    },
    [courseSlug, studentId]
  );

  useEffect(() => {
    if (!activeLesson) return;
    const refreshed = chapters
      .flatMap((chapter) => chapter.lessons)
      .find((lesson) => lesson.id === activeLesson.id);
    if (
      refreshed &&
      (refreshed.completed !== activeLesson.completed ||
        refreshed.videoEmbedId !== activeLesson.videoEmbedId)
    ) {
      setActiveLesson(refreshed);
    }
  }, [chapters, activeLesson]);

  useEffect(() => {
    const fromUrl = lessonById(requestedLessonId ?? readLessonIdFromLocation());
    if (fromUrl) {
      setActiveLesson(fromUrl);
      writeLastOpenedLessonId(studentId, courseSlug, fromUrl.id);
      if (!requestedLessonId) {
        writeLessonUrl(courseSlug, fromUrl.id, "replace");
      }
      return;
    }

    const lastId = readLastOpenedLessonId(studentId, courseSlug);
    const resume = findContinueLesson(lessons, lastId);
    if (resume) {
      setActiveLesson(resume);
      writeLessonUrl(courseSlug, resume.id, "replace");
    }
    // Resume once per course. Later class switches go through openLesson.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseSlug, studentId]);

  useEffect(() => {
    const onPop = () => {
      const lesson = lessonById(readLessonIdFromLocation());
      if (lesson) setActiveLesson(lesson);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [lessonById]);

  const neighbors = activeLesson
    ? lessonNeighbors(lessons, activeLesson.id)
    : { prev: null, next: null, index: -1 };

  const handleLessonCompleted = useCallback(
    (lessonId: number, data?: CourseProgressData | null) => {
      if (data?.completed_lesson_ids) {
        setCompletedLessonIds(new Set(data.completed_lesson_ids));
      } else {
        setCompletedLessonIds((prev) => new Set([...prev, lessonId]));
      }
      if (data?.completed_quiz_ids) {
        setCompletedQuizIds(new Set(data.completed_quiz_ids));
      }
      if (data?.progress_percent != null) {
        setApiProgressPercent(data.progress_percent);
      }
    },
    []
  );

  const handleProgressUpdate = useCallback((data: CourseProgressData) => {
    if (data.completed_lesson_ids) {
      setCompletedLessonIds(new Set(data.completed_lesson_ids));
    }
    if (data.completed_quiz_ids) {
      setCompletedQuizIds(new Set(data.completed_quiz_ids));
    }
    if (data.progress_percent != null) {
      setApiProgressPercent(data.progress_percent);
    }
  }, []);

  useCourseProgressSync({
    courseSlug,
    accessToken,
    onProgressUpdate: handleProgressUpdate,
  });

  const [downloadingResourceId, setDownloadingResourceId] = useState<
    number | null
  >(null);

  const handleViewLessonResource = (resource: {
    file_path: string;
    title: string;
  }) => {
    viewLessonMaterial(resource.file_path, resource.title);
  };

  const handleDownloadLessonResource = async (resource: {
    id: number;
    lesson_id?: number;
    file_path: string;
    title: string;
  }) => {
    if (downloadingResourceId != null) return;
    setDownloadingResourceId(resource.id);
    try {
      await downloadLessonResource({
        courseSlug,
        lessonId: resource.lesson_id || activeLesson?.id || 0,
        resourceId: resource.id,
        filePath: resource.file_path,
        fileName: resource.title,
        accessToken,
      });
    } catch (err) {
      console.error(err);
      toast.error("Download failed");
    } finally {
      setDownloadingResourceId(null);
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#FAFAFA] py-6 px-4 font-inter">
      {/* Breadcrumb */}
      <div className="text-sm text-gray-500 max-w-6xl mx-auto mb-4 flex gap-2">
        <span className="cursor-pointer hover:text-black">কোর্সসমূহ</span>
        <span>/</span>
        <span className="cursor-pointer hover:text-black">
          {courseDetails.title}
        </span>
        <span>/</span>
        <span className="text-black font-medium">{activeLesson?.title}</span>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_22rem] gap-6">
        {/* LEFT SIDE */}
        <div className="w-full space-y-6">
          {/* VIDEO PLAYER */}
          <div className="w-full rounded-xl overflow-hidden bg-black shadow-md aspect-video">
            {activeLesson?.videoProvider && activeLesson.videoEmbedId ? (
              <LessonVideoPlayer
                key={activeLesson.id}
                provider={activeLesson.videoProvider}
                videoId={activeLesson.videoEmbedId}
                autoPlay
                lessonId={activeLesson.id}
                courseId={courseDetails.id}
                courseSlug={courseSlug}
                accessToken={accessToken}
                studentId={studentId}
                isAlreadyCompleted={completedLessonIds.has(activeLesson.id)}
                onLessonCompleted={handleLessonCompleted}
              />
            ) : (
              <div className="flex h-full min-h-[200px] items-center justify-center text-white text-sm">
                Select a lesson to start or no video available.
              </div>
            )}
          </div>

          {/* LESSON TITLE */}
          <div className="space-y-3">
            <h1 className="text-2xl font-semibold text-gray-900 mb-1">
              {activeLesson?.title}
            </h1>
            {activeLesson?.description &&
            activeLesson.description.trim() &&
            activeLesson.description.trim() !== activeLesson.title.trim() ? (
              <p className="text-gray-500 text-sm">{activeLesson.description}</p>
            ) : null}
            <LessonPager
              hasPrev={Boolean(neighbors.prev)}
              hasNext={Boolean(neighbors.next)}
              onPrev={() => neighbors.prev && openLesson(neighbors.prev)}
              onNext={() => neighbors.next && openLesson(neighbors.next)}
            />
          </div>

          {/* ACTION BUTTONS */}
          {/* <div className="flex items-center gap-4 text-gray-600 text-sm">
            <button className="flex items-center gap-1 hover:text-black">
              <span>🔗</span> শেয়ার
            </button>
            <button className="flex items-center gap-1 hover:text-black">
              <span>🚫</span> রিপোর্ট
            </button>
            <button className="ml-auto flex items-center gap-1 hover:text-black">
              <span>⬇️</span> ডাউনলোড
            </button>
          </div> */}

          {/* CHAPTER MATERIAL SECTION */}
          {activeLesson &&
            activeLesson.resources &&
            activeLesson.resources.length > 0 && (
              <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4">
                <h2 className="font-semibold mb-3">চ্যাপ্টার ম্যাটেরিয়াল</h2>
                {activeLesson.resources.map((resource) => (
                  <div
                    key={resource.id}
                    className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-200 mb-2"
                  >
                    {/* File Info */}
                    <div className="flex items-center gap-3">
                      <span className="text-yellow-600 text-xl">📄</span>
                      <span className="font-medium">{resource.title}</span>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      {/* View Button */}
                      <button
                        type="button"
                        onClick={() => handleViewLessonResource(resource)}
                        aria-label={`View ${resource.title}`}
                        title="View"
                        className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-500 text-white hover:bg-blue-600"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      {/* Download Button */}
                      <button
                        type="button"
                        onClick={() => handleDownloadLessonResource(resource)}
                        disabled={downloadingResourceId === resource.id}
                        aria-label={`Download ${resource.title}`}
                        title="Download"
                        className="flex items-center justify-center w-8 h-8 rounded-full bg-green-500 text-white hover:bg-green-600 disabled:opacity-60"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
        </div>

        {/* RIGHT SIDE SIDEBAR */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 h-fit max-h-[85vh] overflow-y-auto">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-lg font-semibold">কোর্স সিলেবাস</h3>
            <span className="text-sm text-gray-500">
              {progress.percentage}% সম্পন্ন
            </span>
          </div>

          <CourseCertificateCTA
            accessToken={accessToken}
            courseCertificate={courseCertificate}
          />

          {/* CHAPTERS + LESSONS */}
          <div className="space-y-4">
            {chapters.map((chapter) => (
              <div key={chapter.id} className="border-b pb-3">
                <div className="font-semibold text-gray-900 mb-2">
                  {chapter.title}
                </div>
                <div className="space-y-2 pl-2 border-l-2 border-gray-200">
                  {chapter.lessons.map((lesson) => (
                    <div
                      key={lesson.id}
                      onClick={() => openLesson(lesson)}
                      className={`flex items-center gap-2 p-2 rounded cursor-pointer transition ${
                        activeLesson?.id === lesson.id
                          ? "bg-blue-50 text-blue-600"
                          : "hover:bg-gray-100 text-gray-700"
                      }`}
                    >
                      <span>{lesson.completed ? "✔️" : "▶️"}</span>
                      <span className="text-sm font-medium flex-1">
                        {lesson.title}
                      </span>
                      {lesson.duration && lesson.duration !== "00:00" ? (
                        <span className="text-xs text-gray-400 shrink-0">
                          {lesson.duration}
                        </span>
                      ) : null}
                    </div>
                  ))}
                  {chapter.quizzes.map((quiz) => {
                    const status = quizSubmissionStatuses[quiz.id];
                    const isCompleted = completedQuizIds.has(quiz.id);

                    return (
                      <Link
                        key={`quiz-${quiz.id}`}
                        href={`/user/dashboard/quizzes/${courseDetails.slug}/${quiz.id}?returnTo=course`}
                        className={`flex items-center gap-2 p-2 rounded transition hover:bg-purple-50 ${
                          isCompleted ? "text-green-700" : "text-purple-700"
                        }`}
                      >
                        <span>{isCompleted ? "✔️" : "📝"}</span>
                        <span className="min-w-0 flex-1 text-sm font-medium">
                          {quiz.title}
                        </span>
                        {status && (
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${getQuizStatusClasses(status)}`}
                          >
                            {getQuizStatusLabel(status)}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                  {chapter.assignments.map((assignment) => {
                    const status =
                      assignmentSubmissionStatuses[assignment.id] ??
                      "not_submitted";
                    return (
                      <Link
                        key={`assignment-${assignment.id}`}
                        href={`/user/dashboard/assignments/${courseDetails.slug}/${assignment.id}`}
                        className="flex items-center gap-2 p-2 rounded transition hover:bg-amber-50 text-amber-800"
                      >
                        <ClipboardList className="w-4 h-4 shrink-0" />
                        <span className="min-w-0 flex-1 text-sm font-medium">
                          {assignment.title}
                        </span>
                        {status !== "not_submitted" && (
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${getAssignmentStatusClasses(status)}`}
                          >
                            {getAssignmentStatusLabel(status)}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <CourseReviewPrompt
        courseSlug={courseSlug}
        courseTitle={courseDetails.title}
        accessToken={accessToken}
        progressPercent={progress.percentage}
      />
    </div>
  );
}
