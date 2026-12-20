import { useEffect } from "react";

const setMeta = (selector, attr, value) => {
  const el = document.head.querySelector(selector);
  if (!el) return () => {};
  const prev = el.getAttribute(attr);
  el.setAttribute(attr, value);
  return () => el.setAttribute(attr, prev);
};

// Per-page title, description, canonical and robots for the SPA. Restores the previous values on unmount.
export const useSeo = ({ title, description, path, noindex }) => {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = title;
    const origin = window.location.origin;
    const undo = [
      description && setMeta('meta[name="description"]', "content", description),
      description && setMeta('meta[property="og:description"]', "content", description),
      setMeta('meta[property="og:title"]', "content", title),
      path != null && setMeta('link[rel="canonical"]', "href", `${origin}${path}`),
      path != null && setMeta('meta[property="og:url"]', "content", `${origin}${path}`),
    ].filter(Boolean);
    let robots;
    if (noindex) {
      robots = document.createElement("meta");
      robots.name = "robots";
      robots.content = "noindex";
      document.head.appendChild(robots);
    }
    return () => {
      document.title = prevTitle;
      undo.forEach((u) => u());
      robots?.remove();
    };
  }, [title, description, path, noindex]);
};

export const supportEmail = import.meta.env.VITE_SUPPORT_EMAIL || "support@residebase.com";
