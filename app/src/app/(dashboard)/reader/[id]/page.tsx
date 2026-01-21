import { Suspense } from "react";
import ReaderContent from "./ReaderContent";

// Loading fallback
function ReaderLoading() {
  return (
    <div className="min-h-screen bg-[#2a1810] flex items-center justify-center">
      <div className="text-[#c9a227] text-xl font-serif">Opening book...</div>
    </div>
  );
}

// Server component wrapper
export default function ReaderPage() {
  return (
    <Suspense fallback={<ReaderLoading />}>
      <ReaderContent />
    </Suspense>
  );
}
