// hooks/useDocumentTitle.js
// PURPOSE: set the browser tab title for each page, e.g. "Masaya | Heaven Apparel".
// DATA FLOW: every page calls useDocumentTitle('Page name') -> document.title changes.
import { useEffect } from 'react'
import { site } from '../data/site'

export default function useDocumentTitle(title) {
  // Changing document.title touches the browser outside React, so it is a side
  // effect and belongs in useEffect. It re-runs only when "title" changes.
  useEffect(() => {
    document.title = title ? `${title} | ${site.brand}` : `${site.brand} | ${site.tagline}`
  }, [title])
}
