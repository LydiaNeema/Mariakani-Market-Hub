// Temporary list of towns. In Stage 0 this moves into the database,
// so adding a town becomes an admin task instead of a code change.
export const TOWNS = [
  { slug: "mariakani", name: "Mariakani", active: true },
  { slug: "mazeras", name: "Mazeras", active: false },
  { slug: "mombasa", name: "Mombasa", active: false },
  { slug: "kilifi", name: "Kilifi", active: false },
];

export const DEFAULT_TOWN = "mariakani";