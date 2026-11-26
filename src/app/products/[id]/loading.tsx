export default function Loading() {
  return (
    <main className="flex w-full flex-1 items-center justify-center bg-white py-20">
      <div
        role="status"
        aria-label="Loading product details"
        className="h-12 w-12 animate-spin rounded-full border-4 border-[#16a34a]/20 border-t-[#16a34a]"
      />
    </main>
  );
}
