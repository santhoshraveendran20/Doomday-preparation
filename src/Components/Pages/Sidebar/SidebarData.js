import { LayoutDashboard, ListTree, ListChecks, Users, Skull, Trophy } from "lucide-react";

export const SidebarData = [
  {
    navItem: "Mission Briefing",
    id: "dashboard",
    icon: LayoutDashboard,
    link: "/",
    caption: "Overview & countdown",
  },
  {
    navItem: "Watch Syllabus",
    id: "syllabus",
    icon: ListTree,
    link: "/syllabus",
    caption: "Tree, flow & checklist",
  },
  {
    navItem: "Complete Watchlist",
    id: "watchlist",
    icon: ListChecks,
    link: "/watchlist",
    caption: "Every Marvel title, ticked off",
  },
  {
    navItem: "Hero Roster",
    id: "heroes",
    icon: Users,
    link: "/heroes",
    caption: "Who's in Doomsday",
  },
  {
    navItem: "Avengers: Doomsday",
    id: "doomsday",
    icon: Skull,
    link: "/doomsday",
    caption: "The final exam",
  },
  {
    navItem: "Leaderboard",
    id: "leaderboard",
    icon: Trophy,
    link: "/leaderboard",
    caption: "Who's watched the most",
  },
];
