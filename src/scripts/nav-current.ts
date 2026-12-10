// Header nav: mark the link of the section currently in view (DESIGN.md §5,
// §10). Watches the sections the nav links point to; a section that does not
// exist yet (or on another page) is skipped. Marks with `data-current` and
// `aria-current="true"`, so the colour comes from the theme classes.

export function watchCurrentSection(nav: HTMLElement): void {
  const links = [...nav.querySelectorAll<HTMLAnchorElement>('a[data-section]')];
  const sections = links
    .map((link) => document.getElementById(link.dataset.section ?? ''))
    .filter((section): section is HTMLElement => section !== null);
  if (sections.length === 0 || !('IntersectionObserver' in window)) return;

  const mark = (id: string) => {
    for (const link of links) {
      const current = link.dataset.section === id;
      link.toggleAttribute('data-current', current);
      if (current) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  };

  // A section counts as "in view" when it crosses the band just above the
  // middle of the screen (the reference page's margins).
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) if (entry.isIntersecting) mark(entry.target.id);
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  for (const section of sections) observer.observe(section);
}
