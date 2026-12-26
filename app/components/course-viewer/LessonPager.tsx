"use client";

type Props = {
  hasPrev: boolean;
  hasNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  onBack?: () => void;
};

export default function LessonPager({
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  onBack,
}: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          className="rounded-full border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-800 hover:bg-gray-50"
        >
          সিলেবাসে ফিরুন
        </button>
      ) : null}
      <button
        type="button"
        onClick={onPrev}
        disabled={!hasPrev}
        className="rounded-full border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-800 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        আগের ক্লাস
      </button>
      <button
        type="button"
        onClick={onNext}
        disabled={!hasNext}
        className="rounded-full bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
      >
        পরের ক্লাস
      </button>
    </div>
  );
}
