import { useQuery } from "@tanstack/react-query";
import { movies, syllabusTree, heroes, doomsday } from "../../common/mockdata";

/*
 * All data is hard coded in common/mockdata.js. The fetcher resolves it the
 * way an API call would, so moving to a backend later means swapping this
 * function body for request({ url: "/syllabus", method: "GET" }) and nothing else.
 */
const fetchSyllabus = async () => {
  const moviesById = {};
  movies.forEach((movie) => {
    moviesById[movie.id] = movie;
  });

  const phasesById = {};
  syllabusTree.forEach((saga) => {
    saga.children.forEach((phase) => {
      phasesById[phase.id] = { ...phase, sagaTitle: saga.title };
    });
  });

  const ordered = [...movies].sort((first, second) => first.order - second.order);

  return {
    tree: syllabusTree,
    movies: ordered,
    moviesById,
    phasesById,
    heroes,
    doomsday,
  };
};

export const useSyllabus = () => {
  return useQuery({
    queryKey: ["syllabus"],
    queryFn: fetchSyllabus,
    staleTime: 10 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};
