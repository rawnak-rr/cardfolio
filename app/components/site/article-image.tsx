import type { ComponentPropsWithoutRef, ReactNode } from 'react';

type ArticleImageProps = ComponentPropsWithoutRef<'img'> & { alt: string };

function joinClassNames(...classNames: Array<string | undefined>) {
  return classNames.filter(Boolean).join(' ');
}

function FramedImage({ alt, className, ...props }: ArticleImageProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      decoding="async"
      loading="lazy"
      {...props}
      alt={alt}
      className={joinClassNames(
        'block h-auto max-h-[78dvh] w-full border border-rule bg-surface object-contain',
        className,
      )}
    />
  );
}

export function ArticleImage({ className, ...props }: ArticleImageProps) {
  return <FramedImage {...props} className={joinClassNames('my-12', className)} />;
}

export function ArticleFigure({ caption, ...props }: ArticleImageProps & { caption?: ReactNode }) {
  return (
    <figure className="mx-0 my-12">
      <FramedImage {...props} />
      {caption ? <figcaption className="mt-3 text-[0.7rem] text-muted">{caption}</figcaption> : null}
    </figure>
  );
}
