export type Project = {
  slug: string;
  name: string;
  tagline: string;
  stack: string[];
  links: { label: string; href: string }[];
  about: string[];
};

export const projects: Project[] = [
  {
    slug: "metis",
    name: "metis",
    tagline: "A local-first knowledge system for LLMs",
    stack: ["TypeScript", "MCP", "evals"],
    links: [
      {
        label: "github.com/rawnak-rr/metis",
        href: "https://github.com/rawnak-rr/metis",
      },
    ],
    about: [
      "metis is a notebook your LLM keeps for you. You give it your notes, papers and slides, and it reads them and writes a wiki as plain Markdown files you can open in any editor/notes app like Obsidian. The main use case is how a question gets answered by your agent. When you ask something, it can only respond from the available documents, which makes it a very secure and grounded research tool. It also stops your agent from hallucinating, guessing, summarising i.e doing anything beyond factual work.",
      "Under the hood it's a form of RAG served over MCP. Every file you add is stored as a read-only copy with a SHA-256 checksum, split into chunks and indexed with BM25 keyword search. A question first gets routed to the matching concept page, and metis only pulls raw excerpts when the assistant needs evidence. Each excerpt is re-checked against its source checksum before it is returned. When the assistant writes to the wiki, metis rejects any factual line without a citation to its source.",
      "LLMs forget everything between sessions, and in a long one you end up pasting whole documents back in until the context window runs out. metis keeps the knowledge in your own folder across sessions and only spends tokens on what the question needs. I built Metis to study and research across large collections of documents and papers. It proved especially useful while I was developing a trading algorithm, with countless documents ingested into the metis kernel. It delivered answers with source citations while using roughly half the tokens of a standard agent (tested with evals).",
    ],
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
