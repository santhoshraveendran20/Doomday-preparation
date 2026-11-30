import { useQuery } from "@tanstack/react-query";
import { doomsday, heroes, movies, TEAMS } from "../../common/mockdata";

/*
 * Hard-coded mission file from common/mockdata.js, resolved like an API
 * response. Replace the body with request({ url: "/doomsday" }) later.
 */
const fetchDoomsday = async () => {
  const ordered = [...movies].sort((first, second) => first.order - second.order);

  return {
    film: doomsday,
    heroes,
    teams: TEAMS,
    essentials: ordered.filter((movie) => movie.priority === "essential"),
  };
};

export const useDoomsday = () => {
  return useQuery({
    queryKey: ["doomsday"],
    queryFn: fetchDoomsday,
    staleTime: 10 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};
