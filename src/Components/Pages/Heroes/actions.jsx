import { useQuery } from "@tanstack/react-query";
import { heroes, movies, TEAMS } from "../../common/mockdata";

/*
 * Hard-coded roster from common/mockdata.js, resolved like an API response.
 * Replace the body with request({ url: "/heroes", method: "GET" }) later.
 */
const fetchHeroes = async () => {
  const moviesById = {};
  movies.forEach((movie) => {
    moviesById[movie.id] = movie;
  });

  return {
    heroes,
    teams: TEAMS,
    moviesById,
  };
};

export const useHeroes = () => {
  return useQuery({
    queryKey: ["heroes"],
    queryFn: fetchHeroes,
    staleTime: 10 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};
