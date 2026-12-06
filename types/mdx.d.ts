declare module "*.mdx" {
  import type { ComponentType } from "react";

  export const frontmatter: {
    title: string;
    publishedAt: string;
    cover?: string;
  };

  const MDXContent: ComponentType;
  export default MDXContent;
}
