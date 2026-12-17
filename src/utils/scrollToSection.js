const NAV_SCROLL_OFFSET = 84; // 64px fixed navbar + 20px breathing room

/**
 * Smoothly scrolls to a section's heading (`h2`) when present so the title sits
 * right below the fixed navbar without extra top-padding gap.
 */
export function scrollToSection(id) {
  if (id === "hero") {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  const section = document.getElementById(id);
  if (!section) return;

  const heading = section.querySelector("h2");
  const target = heading || section;
  const top = target.getBoundingClientRect().top + window.scrollY - NAV_SCROLL_OFFSET;

  window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
}
