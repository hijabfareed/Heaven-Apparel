// ---------------------------------------------------------------------------
// ContentContext.jsx
// Gives every component the text and images of its section of the website.
//   const hero = useContent('hero');        -> { slides: [...], buttonLabel: '...' }
//   const { list, bySlug } = useCollections();
// The values are the ORIGINAL ones from data/contentDefaults.js with whatever an
// admin has changed (saved on the server) laid on top, field by field. The page
// shows the defaults straight away and the admin's changes as soon as they have
// loaded, and the website still works if the server cannot be reached.
// `reload()` is called by the admin editor after saving or resetting a section.
// ---------------------------------------------------------------------------
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchContent } from '../services/contentService.js';
import { contentDefaults } from '../data/contentDefaults.js';

const ContentContext = createContext({ overrides: {}, updatedAt: {}, loaded: false, reload: async () => {} });

export function ContentProvider({ children }) {
  // useState: what admins have changed, when, and whether the first answer has arrived
  const [state, setState] = useState({ overrides: {}, updatedAt: {}, loaded: false });

  // useCallback: stable "load" function (also exposed as `reload`)
  const reload = useCallback(async () => {
    try {
      const { content, updatedAt } = await fetchContent();
      setState({ overrides: content || {}, updatedAt: updatedAt || {}, loaded: true });
    } catch {
      // keep what we have: the built-in defaults are always enough to show the site
      setState((s) => ({ ...s, loaded: true }));
    }
  }, []);

  // useEffect: load once when the app starts
  useEffect(() => {
    reload();
  }, [reload]);

  const value = useMemo(() => ({ ...state, reload }), [state, reload]);
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

// The saved changes themselves (used by the admin pages)
export const useContentState = () => useContext(ContentContext);

// One section: defaults first, then each field the admin has changed replaces the default
export const useContent = (key) => {
  const { overrides } = useContext(ContentContext);
  return useMemo(() => ({ ...contentDefaults[key], ...(overrides[key] || {}) }), [overrides, key]);
};

// The three seasonal collections, as a list and as a lookup by slug
export const useCollections = () => {
  const { items } = useContent('collections');
  return useMemo(() => ({ list: items, bySlug: Object.fromEntries(items.map((c) => [c.slug, c])) }), [items]);
};
