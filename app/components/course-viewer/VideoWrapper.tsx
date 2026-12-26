"use client";

import { useEffect, useState } from "react";
import DesktopCourseViewer from "./DesktopCourseViewer";
import MobileCourseViewer from "./MobileCourseViewer";
import {
  CourseDetails,
  AssignmentSubmissionStatusMap,
  QuizSubmissionStatusMap,
} from "./types";

interface VideoWrapperProps {
  courseDetails: CourseDetails;
  userCompletedLessonIds: Set<number>;
  courseSlug: string;
  accessToken: string;
  studentId: string;
  apiProgressPercent?: number | null;
  assignmentSubmissionStatuses?: AssignmentSubmissionStatusMap;
  quizSubmissionStatuses?: QuizSubmissionStatusMap;
  completedQuizIds?: number[];
  courseCertificate?: Certificate | null;
  requestedLessonId?: number | null;
  resumeRequested?: boolean;
}

export default function VideoWrapper({
  courseDetails,
  userCompletedLessonIds,
  courseSlug,
  accessToken,
  studentId,
  apiProgressPercent,
  assignmentSubmissionStatuses,
  quizSubmissionStatuses,
  completedQuizIds,
  courseCertificate,
  requestedLessonId = null,
  resumeRequested = false,
}: VideoWrapperProps) {
  // Wait until the viewport is known so desktop does not mount then destroy
  // the mobile player (that remount is a common mid-start black screen).
  const [isMobile, setIsMobile] = useState<boolean | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const viewerProps = {
    courseDetails,
    userCompletedLessonIds,
    courseSlug,
    accessToken,
    studentId,
    apiProgressPercent,
    assignmentSubmissionStatuses,
    quizSubmissionStatuses,
    completedQuizIds,
    courseCertificate,
    requestedLessonId,
    resumeRequested,
  };

  if (isMobile == null) {
    return <div className="w-full aspect-video bg-black" />;
  }

  return isMobile ? (
    <MobileCourseViewer {...viewerProps} />
  ) : (
    <DesktopCourseViewer {...viewerProps} />
  );
}
