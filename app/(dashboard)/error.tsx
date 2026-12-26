"use client";

export default function DashboardError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-lg border border-dashed border-amber-300 bg-white p-8 text-center">
      <p className="font-medium text-gray-800">ডেটা এখন লোড হয়নি</p>
      <p className="mt-2 text-sm text-gray-500">
        নেটওয়ার্ক বা সেশন আটকে থাকতে পারে। খালি তালিকা মানে এনরোলমেন্ট নেই নয়।
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-4 rounded-full bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
      >
        আবার চেষ্টা করুন
      </button>
    </div>
  );
}
