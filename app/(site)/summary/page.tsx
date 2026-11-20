import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "rawnak",
  description: "What rawnak is up to these days.",
  alternates: { canonical: "/summary" },
};

export default function SummaryPage() {
  return (
    <section aria-labelledby="summary-title" className="space-y-6">
      <h1 id="summary-title" className="sr-only">
        summary
      </h1>
      <p className="body-text">
        Hi, I&apos;m Rawnak. I study CompSci at UNSW, work as a software
        engineer at{" "}
        <a
          href="https://sideway.ai"
          target="_blank"
          rel="noopener noreferrer"
          className="article-link"
        >
          sideway.ai
        </a>
        , and build vehicle analytics tools for{" "}
        <a
          href="https://www.redbackracing.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="article-link"
        >
          Redback Racing
        </a>
        .
      </p>
      <p className="body-text">
        I love working on performance and optimisation problems. I like to think
        I have a knack for UX too, and I enjoy making components that get a
        little &ldquo;whoa&rdquo; out of people.
      </p>
      <p className="body-text">
        I&apos;m currently building up my maths and foundations for LLMs.
        I&apos;m interested in working in fields related to inference, AI
        safety, or even a new form of ML. On the hardware side, I&apos;m taking
        courses to learn more about FPGAs, circuits and PCBs, and teaching
        myself CUDA. While my interests sound very diverse, I think with the
        lowered barrier to entry, being able to do it all is definitely more
        fun.
      </p>
      <p className="body-text">
        We kind of peaked with our telemetry software at Redback this year, and
        with my added knowledge of hardware, I would love to contribute to
        building the car, anything from designing a PCB to a custom ECU
        (kidding.....). This would essentially enable me to work on a hardware
        project, plus give me a deeper understanding of the software&apos;s use
        cases and maybe open up new possibilities for work.
      </p>
      <p className="body-text">
        Outside of that, I mostly play FPS games. I used to play professionally
        for a tier-3 Counter-Strike team, and I still play FACEIT and Valorant
        pretty much daily. I also like reading, watching tons of anime and
        movies, and listening to music. I love discussing the things I
        read/watch/listen to, and writing about them too.
      </p>
    </section>
  );
}
