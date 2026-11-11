import type { ReactNode } from "react";

export function PageHeader({
  meta,
  title,
}: {
  meta?: ReactNode;
  title: string;
}) {
  return (
    <>
      {meta ? <p className="mb-3 text-[0.7rem] text-muted">{meta}</p> : null}
      <h1 className="text-[1.75rem] font-normal  text-ink sm:text-[2rem]">
        {title}
      </h1>
    </>
  );
}
