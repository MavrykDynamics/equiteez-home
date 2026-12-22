import { useId } from "react";

import { CustomLink } from "~/a11y/CustomLink";
import { keepLastWordsTogether } from "~/lib/utils/text";

type Member = {
  /** File stem in public/images/v3: `<photo>-96.webp` and `-192.webp`. */
  photo: string;
  name: string;
  role: string;
  linkedIn?: string;
};

/** The CEO's team list, in his order and words. */
const TEAM: readonly Member[] = [
  {
    photo: "team-alex",
    name: "Alex Davis",
    role: "Founder & CEO",
    linkedIn: "https://www.linkedin.com/in/alex-davis-mavryk/",
  },
  {
    photo: "team-marcus",
    name: "Marcus Morley",
    role: "Co-Founder & CSO, Institutional RWAs",
    linkedIn: "https://www.linkedin.com/in/marcuswmorley/",
  },
  {
    photo: "team-sam",
    name: "Sam Morrow",
    role: "Co-Founder & COO",
    linkedIn: "https://www.linkedin.com/in/morrow-sam/",
  },
  {
    photo: "team-tim",
    name: "Timothy Ong",
    role: "Co-Founder, Smart Contract Lead",
    linkedIn: "https://www.linkedin.com/in/timothy-ong-ty/",
  },
  {
    photo: "team-tristan",
    name: "Tristan Allaire",
    role: "Co-Founder, Lead Protocol Engineer",
    linkedIn: "https://www.linkedin.com/in/tristan-allaire-1239b3105/",
  },
  {
    photo: "team-prithviraj",
    name: "Prithviraj Bisht",
    role: "Data Scientist & Business Development",
    linkedIn: "https://www.linkedin.com/in/prithviraj-bisht/",
  },
  {
    photo: "team-muskan",
    name: "Muskan Chhajer",
    role: "Writer & Editor, FinTech & DeFi",
    linkedIn: "https://www.linkedin.com/in/muskan-chhajer-09564340/",
  },
  {
    photo: "team-mariia",
    name: "Mariia Borodina",
    role: "Product Designer, UI/UX",
    linkedIn: "https://www.linkedin.com/in/mariia-borodina-5472a221b/",
  },
  { photo: "team-eugene", name: "Eugene Voronov", role: "Full-Stack Engineer" },
];

/** "The team": a card per person with photo, role and LinkedIn. */
export function AboutTeam() {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="ateam" id="team">
      <div className="w in">
        <span className="tag">The team</span>
        <h2 id={headingId}>The people behind Equiteez</h2>
        <ul>
          {TEAM.map((member) => (
            <li key={member.name}>
              <img
                alt=""
                decoding="async"
                height={96}
                loading="lazy"
                src={`/images/v3/${member.photo}-96.webp`}
                srcSet={`/images/v3/${member.photo}-96.webp 1x, /images/v3/${member.photo}-192.webp 2x`}
                width={96}
              />
              <div>
                <h3>{member.name}</h3>
                <p>{keepLastWordsTogether(member.role)}</p>
              </div>
              {member.linkedIn ? (
                <CustomLink
                  aria-label={`${member.name} on LinkedIn`}
                  className="li"
                  to={member.linkedIn}
                >
                  LinkedIn
                </CustomLink>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
