import { Skeleton } from "@/components/ui/skeleton";

// Mirrors the page: step header, then the vehicle type cards.
export default function Loading() {
  return (
    <>
      <div className="px-4 md:px-8 pt-6 pb-2 bg-[#f0f6f9]">
        <Skeleton className="h-44 rounded-xl bg-[#d7e8ee] md:h-40" />
      </div>
      <div className="bg-[#f0f6f9] flex-1 px-4 md:px-8 py-8">
        <Skeleton className="mb-4 h-4 w-40 bg-[#d7e8ee]" />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-xl border border-[#d7e8ee] bg-white"
            >
              <Skeleton className="h-52 rounded-none bg-[#e3eef2]" />
              <div className="p-5">
                <div className="space-y-2">
                  <Skeleton className="h-5 w-32 bg-[#e3eef2]" />
                  <Skeleton className="h-3.5 w-full bg-[#eef4f6]" />
                  <Skeleton className="h-3.5 w-2/3 bg-[#eef4f6]" />
                </div>
                <Skeleton className="mt-5 h-9 w-full bg-[#eef4f6]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
