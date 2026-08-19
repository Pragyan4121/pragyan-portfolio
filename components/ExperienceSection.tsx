"use client";

import { motion } from "framer-motion";

type Highlight = {
  id: number;
  text: string;
  sortOrder: number;
};

export type PublicExperience = {
  id: number;
  period: string | null;
  role: string;
  company: string;
  description: string | null;
  sortOrder: number;
  highlights: Highlight[];
};

export default function ExperienceSection({
  experiences,
}: {
  experiences: PublicExperience[];
}) {
  return (
    <section
      id="experience"
      className="relative z-10 border-t border-white/5 px-6 py-28 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-12 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-cyan-300/70">
              Experience
            </p>

            <h2 className="mt-5 text-4xl font-semibold tracking-[-0.045em] sm:text-5xl lg:text-6xl">
              A journey across
              <span className="block bg-gradient-to-r from-blue-300 via-cyan-200 to-violet-300 bg-clip-text text-transparent">
                communication, business & technology.
              </span>
            </h2>

            <p className="mt-7 max-w-xl text-base leading-8 text-white/45">
              My professional background combines communication, digital
              marketing, entrepreneurship and technology.
            </p>
          </div>

          <div className="relative">
            <div className="absolute left-[23px] top-6 hidden h-[calc(100%-48px)] w-px bg-white/10 sm:block" />

            <div className="space-y-6">
              {experiences.length === 0 ? (
                <div className="rounded-[28px] border border-dashed border-white/10 px-6 py-16 text-center text-white/35">
                  Experience details are being prepared.
                </div>
              ) : (
                experiences.map((experience, index) => (
                  <motion.div
                    key={experience.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.5,
                      delay: index * 0.08,
                    }}
                    className="relative sm:pl-16"
                  >
                    <div className="absolute left-0 top-7 z-10 hidden h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-[#0A1626] text-cyan-200 sm:flex">
                      {String(index + 1).padStart(2, "0")}
                    </div>

                    <div className="rounded-[28px] border border-white/10 bg-white/[0.025] p-6 transition duration-300 hover:border-cyan-300/20 hover:bg-white/[0.04] sm:p-8">
                      <div>
                        {experience.period && (
                          <p className="text-sm text-cyan-200/60">
                            {experience.period}
                          </p>
                        )}

                        <h3 className="mt-2 text-2xl font-semibold tracking-[-0.03em]">
                          {experience.role}
                        </h3>

                        <p className="mt-1 text-white/45">
                          {experience.company}
                        </p>
                      </div>

                      {experience.description && (
                        <p className="mt-6 max-w-2xl leading-8 text-white/50">
                          {experience.description}
                        </p>
                      )}

                      {experience.highlights.length > 0 && (
                        <div className="mt-6 grid gap-2 sm:grid-cols-2">
                          {experience.highlights.map((highlight) => (
                            <div
                              key={highlight.id}
                              className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3"
                            >
                              <div className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300/70" />

                              <p className="text-sm leading-6 text-white/45">
                                {highlight.text}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
