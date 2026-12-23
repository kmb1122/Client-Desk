interface PageContainerProps {
  // narrow suits reading and single lists, wide suits grids and side-by-side content
  size?: "narrow" | "wide";
  children: React.ReactNode;
}

export function PageContainer({ size = "narrow", children }: PageContainerProps) {
  return (
    <main
      className={`mx-auto flex w-full flex-1 flex-col gap-8 px-4 py-8 sm:px-6 sm:py-10 ${
        size === "wide" ? "max-w-6xl" : "max-w-3xl"
      }`}
    >
      {children}
    </main>
  );
}
