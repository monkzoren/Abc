// Navigation between screens.
//
// Each screen has a plain hash name, for example #balloons or #parents.
// The home screen is #home (or no hash). Plain names work on all hosts,
// also on hosts that do not keep paths or queries in the hash.
// Extra values (for example a letter) go through memory, not through the URL.

let pending = {};

/** Go to a screen. params is optional, for example { letter: 'B' }. */
export function go(name, params = {}) {
  pending = params;
  if (location.hash === `#${name}`) dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = name;
}

/** Give the values for the new screen one time, then forget them. */
export function takeParams() {
  const p = pending;
  pending = {};
  return p;
}
