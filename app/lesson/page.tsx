import type { Metadata } from "next";

import { LessonApp } from "@/components/lesson/lesson-app";

export const metadata: Metadata = {
  title: "Lesson: How a Request Travels",
  description: "An interactive, step-by-step lesson that follows one page load across the network and shows where the time goes.",
};

export default function LessonPage() {
  return (
    <div className="lesson-wrap">
      <LessonApp />
    </div>
  );
}
