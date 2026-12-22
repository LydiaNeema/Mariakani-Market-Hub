// Temporary list of towns for the Navbar selector. The database is the
// source of truth: the server only accepts towns that are active there.
export const TOWNS = [
  { slug: "mariakani", name: "Mariakani", active: true },
  { slug: "mazeras", name: "Mazeras", active: false },
  { slug: "mombasa", name: "Mombasa", active: false },
  { slug: "kilifi", name: "Kilifi", active: false },
];

export const DEFAULT_TOWN = "mariakani";

// Name of the cookie that remembers the visitor's chosen town.
export const TOWN_COOKIE = "town";