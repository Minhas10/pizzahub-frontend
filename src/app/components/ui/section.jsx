import clsx from "clsx";

export default function Section({
  children,
  className = "",
  containerClassName = "",
  id,
}) {
  return (
    <section id={id} className={clsx("w-full py-16 md:py-24", className)}>
      <div
        className={clsx(
          "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8",
          containerClassName
        )}
      >
        {children}
      </div>
    </section>
  );
}
