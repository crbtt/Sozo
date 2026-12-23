// Typed access to src/data/team.json, the one list of everyone on the team.
import data from '../data/team.json';

export interface TeamMember {
  name: string;
  credentials: string;
  /** File name in src/assets/team/. */
  photo: string;
  background: string;
  /** The photo is 5:4 rather than square. */
  widePhoto?: boolean;
  slug?: string;
  bio?: {
    heading: string;
    role: string;
    paragraphs: string[];
    quote?: string;
    lists: { title: string; items: string[] }[];
    bookTitle?: string;
    bookText: string;
    callLabel?: string;
  };
}

/** First on the homepage. */
export const founders: TeamMember[] = data.founders;
/** After them on the homepage. */
export const team: TeamMember[] = data.team;
export const everyone: TeamMember[] = [...founders, ...team];
