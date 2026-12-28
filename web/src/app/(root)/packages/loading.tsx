import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main className="min-h-screen bg-[#F7F5EF] pb-20 pt-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <Skeleton className="h-4 w-36 bg-[#E9DFD1]" />
        <Skeleton className="mt-5 h-12 w-72 bg-[#E9DFD1]" />
        <Skeleton className="mt-3 h-5 w-full max-w-xl bg-[#E9DFD1]" />
        <Skeleton className="mt-8 h-32 w-full rounded-2xl bg-[#E9DFD1]" />

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7]"
            >
              <Skeleton className="aspect-[4/3] w-full rounded-none bg-[#E9DFD1]" />
              <div className="space-y-3 p-5">
                <Skeleton className="h-5 w-2/3 bg-[#E9DFD1]" />
                <Skeleton className="h-4 w-full bg-[#E9DFD1]" />
                <Skeleton className="h-4 w-4/5 bg-[#E9DFD1]" />
                <Skeleton className="h-11 w-full rounded-xl bg-[#E9DFD1]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}