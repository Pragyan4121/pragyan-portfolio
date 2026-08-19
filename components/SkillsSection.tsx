"use client";

import { motion } from "framer-motion";

type Skill = {
  id: number;
  name: string;
  sortOrder: number;
};

export type PublicSkillGroup = {
  id: number;
  title: string;
  sortOrder: number;
  skills: Skill[];
};

export default function SkillsSection({
  groups,
}: {
  groups: PublicSkillGroup[];
}) {
  return (
    <section
      id="skills"
      className="relative z-10 border-t border-white/5 px-6 py-28 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-cyan-300/70">
              Skills & Tools
            </p>

            <h2 className="mt-5 max-w-3xl text-4xl font-semibold tracking-[-0.045em] sm:text-5xl lg:text-6xl">
              The technologies and tools
              <span className="block bg-gradient-to-r from-blue-300 via-cyan-200 to-violet-300 bg-clip-text text-transparent">
                behind my work.
              </span>
            </h2>
          </div>

          <p className="max-w-md leading-7 text-white/45">
            A practical mix of development, databases, AI-assisted workflows,
            design and digital marketing tools.
          </p>
        </div>

        {groups.length === 0 ? (
          <div className="rounded-[30px] border border-dashed border-white/10 px-6 py-20 text-center text-white/35">
            Skills are being prepared.
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {groups.map((group, groupIndex) => (
              <motion.div
                key={group.id}
                initial={{
                  opacity: 0,
                  y: 18,
                }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                }}
                viewport={{
                  once: true,
                  amount: 0.2,
                }}
                transition={{
                  duration: 0.45,
                  delay: groupIndex * 0.05,
                }}
                className="rounded-[28px] border border-white/10 bg-white/[0.025] p-6 transition hover:border-cyan-300/15 hover:bg-white/[0.035]"
              >
                <p className="text-xs uppercase tracking-[0.2em] text-cyan-200/50">
                  {String(groupIndex + 1).padStart(2, "0")}
                </p>

                <h3 className="mt-3 text-xl font-semibold">{group.title}</h3>

                {group.skills.length > 0 ? (
                  <div className="mt-6 flex flex-wrap gap-2">
                    {group.skills.map((skill) => (
                      <span
                        key={skill.id}
                        className="rounded-full border border-white/10 bg-white/[0.025] px-3 py-1.5 text-sm text-white/45 transition hover:border-cyan-300/20 hover:text-white/70"
                      >
                        {skill.name}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-6 text-sm text-white/25">
                    Skills coming soon.
                  </p>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
