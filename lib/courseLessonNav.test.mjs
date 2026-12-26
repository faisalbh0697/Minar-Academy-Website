import assert from "node:assert/strict";
import { findContinueLesson, lessonNeighbors, courseLessonHref } from "./courseLessonNav.ts";

const lessons = [
  { id: 1, completed: true },
  { id: 2, completed: true },
  { id: 3, completed: false },
  { id: 4, completed: false },
];

assert.equal(findContinueLesson(lessons)?.id, 3);
assert.equal(findContinueLesson(lessons, 2)?.id, 3);
assert.equal(findContinueLesson(lessons, 3)?.id, 3);
assert.equal(findContinueLesson(lessons, 4)?.id, 4);
assert.equal(findContinueLesson([]) , null);

const neighbors = lessonNeighbors(lessons, 3);
assert.equal(neighbors.prev?.id, 2);
assert.equal(neighbors.next?.id, 4);

assert.equal(courseLessonHref("spoken", 12), "/user/course/spoken?lesson=12");
assert.equal(courseLessonHref("spoken", null), "/user/course/spoken");

console.log("courseLessonNav ok");
