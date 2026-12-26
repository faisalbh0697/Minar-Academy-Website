export type ContinueLesson = {
  id: number;
  completed: boolean;
};

/** First unfinished class after the last one opened. Falls back to the first class. */
export function findContinueLesson<T extends ContinueLesson>(
  lessons: T[],
  lastLessonId?: number | null
): T | null {
  if (!lessons.length) return null;

  if (lastLessonId) {
    const last = lessons.find((lesson) => lesson.id === lastLessonId);
    if (last && !last.completed) return last;

    const lastIndex = lessons.findIndex((lesson) => lesson.id === lastLessonId);
    if (lastIndex >= 0) {
      const after = lessons
        .slice(lastIndex + 1)
        .find((lesson) => !lesson.completed);
      if (after) return after;
    }
  }

  return lessons.find((lesson) => !lesson.completed) ?? lessons[0];
}

export function lessonNeighbors<T extends { id: number }>(
  lessons: T[],
  lessonId: number
): { prev: T | null; next: T | null; index: number } {
  const index = lessons.findIndex((lesson) => lesson.id === lessonId);
  if (index < 0) return { prev: null, next: null, index: -1 };
  return {
    index,
    prev: index > 0 ? lessons[index - 1] : null,
    next: index < lessons.length - 1 ? lessons[index + 1] : null,
  };
}

export function courseLessonHref(
  courseSlug: string,
  lessonId?: number | null
): string {
  if (!lessonId) return `/user/course/${courseSlug}`;
  return `/user/course/${courseSlug}?lesson=${lessonId}`;
}

export function courseResumeHref(courseSlug: string): string {
  return `/user/course/${courseSlug}?resume=1`;
}
