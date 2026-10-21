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

const CategoriesContext = createContext(null);

export function CategoriesProvider({ children }) {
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

  // useMemo: menu links built from the categories. Top-level categories come in order and each
  // one is followed by its sub-categories (flagged `child`, shown indented in the menu).
  const links = useMemo(() => {
    if (!categories.length) return staticLinks;
    const toLink = (c) => ({ label: c.name, to: `/category/${c.slug}`, highlight: c.filter === 'sale' });
    const list = [];
    // filter + forEach: walk the top-level categories, then add the ones that belong to each
    categories
      .filter((c) => !c.parent)
      .forEach((c) => {
        list.push(toLink(c));
        categories.filter((k) => k.parent?.slug === c.slug).forEach((k) => list.push({ ...toLink(k), child: true }));
      });
    return list;
  }, [categories]);

  const value = useMemo(() => ({ categories, links, reload }), [categories, links, reload]);
  return <CategoriesContext.Provider value={value}>{children}</CategoriesContext.Provider>;
}

export const useCategories = () => useContext(CategoriesContext);
