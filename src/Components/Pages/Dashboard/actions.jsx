import { useQuery } from "@tanstack/react-query";
import { movies, syllabusTree, heroes, doomsday } from "../../common/mockdata";

/*
 * Hard-coded data from common/mockdata.js, resolved like an API response.
 * Replace the body with request({ url: "/dashboard", method: "GET" }) when a
 * backend exists.
 */
const fetchDashboard = async () => {
  const moviesById = {};
  movies.forEach((movie) => {
    moviesById[movie.id] = movie;
  });

  const phases = syllabusTree.flatMap((saga) =>
    saga.children.map((phase) => ({ ...phase, sagaTitle: saga.title })),
  );

  return {
    movies: [...movies].sort((first, second) => first.order - second.order),
    moviesById,
    phases,
    heroes,
    doomsday,
  };
};

export const useDashboard = () => {
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: fetchDashboard,
    staleTime: 10 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};
