// ---------------------------------------------------------------------------
// CategoriesContext.jsx
// Loads the shop categories from the API once and shares them, so the menu and
// the footer "Shop" list always match what the admin created. Until the API
// answers (or if it fails) the static list in data/site.js is used.
// `reload()` re-fetches; the admin pages call it after adding, editing or
// deleting a category so the menu updates immediately.
// ---------------------------------------------------------------------------
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchCategories } from '../services/productService.js';
import { navLinks as staticLinks } from '../data/site.js';
import { useContent } from './ContentContext.jsx';

const CategoriesContext = createContext(null);

export function CategoriesProvider({ children }) {
  // menu thumbnails and quick links are editable in Admin > Site content
  const menu = useContent('menu');
  // useState: the categories from the API
  const [categories, setCategories] = useState([]);

  // useCallback: stable "load" function (also exposed as `reload`)
  const reload = useCallback(async () => {
    try {
      setCategories(await fetchCategories());
    } catch {
      // keep what we have; the static links are the fallback
    }
  }, []);

  // useEffect: load once when the app starts
  useEffect(() => {
    reload();
  }, [reload]);

  // useMemo: menu links built from the categories. Top-level categories come in order; each one is
  // followed by its quick links (shawls...) and its sub-categories, which have their own quick links.
  // `level` (0, 1 or 2) says how far a link is indented; `child` marks levels 1 and 2; `extra` marks
  // quick links that are not categories; `image` is the menu thumbnail.
  const links = useMemo(() => {
    if (!categories.length) return staticLinks;
    const menuImages = Object.fromEntries(menu.thumbnails.map((t) => [t.slug, t.image]));
    const toLink = (c, level) => ({
      label: c.name,
      to: `/category/${c.slug}`,
      highlight: c.filter === 'sale',
      level,
      child: level > 0,
      image: menuImages[c.slug] || c.image,
      fallbackImage: c.image, // used if the menu photo is missing or broken
    });
    // filter + map: the quick links that sit under one category
    const extrasFor = (slug, level) =>
      menu.quickLinks.filter((e) => e.under === slug).map((e) => ({ label: e.label, to: e.to, image: e.image, level, child: true, extra: true }));
    const list = [];
    // filter + forEach: walk the top-level categories, then add the ones that belong to each
    categories
      .filter((c) => !c.parent)
      .forEach((c) => {
        list.push(toLink(c, 0), ...extrasFor(c.slug, 1));
        categories.filter((k) => k.parent?.slug === c.slug).forEach((k) => list.push(toLink(k, 1), ...extrasFor(k.slug, 2)));
      });
    return list;
  }, [categories, menu]);

  const value = useMemo(() => ({ categories, links, reload }), [categories, links, reload]);
  return <CategoriesContext.Provider value={value}>{children}</CategoriesContext.Provider>;
}

export const useCategories = () => useContext(CategoriesContext);
