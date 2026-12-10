// Section links (#services, #contact…) work as they are on the home page.
// On other pages (/privacy, the 404 page) they must point back to the home
// page first: "/#services".
export function sectionHref(href: string, pathname: string): string {
  const onHome = pathname === '/' || pathname === '/index.html';
  return href.startsWith('#') && !onHome ? `/${href}` : href;
}
