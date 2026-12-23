import { useState } from "react";
import { Link } from "react-router";
import { Menu, X } from "lucide-react";
import { homeFor } from "../lib/roles";
import logo from "../assets/logo.png";
import logoWhite from "../assets/logo-white.png";

const navLinks = [["What you get", "/#journey"], ["Who it's for", "/#roles"], ["How it works", "/#how"], ["FAQ", "/#faq"]];
const year = new Date().getFullYear();

export const SiteHeader = ({ user }) => {
  const [open, setOpen] = useState(false);
  const cta = user
    ? <Link to={homeFor(user.role)} className="rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-white">Open dashboard</Link>
    : <Link to="/signup" className="rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-accent">Get started</Link>;
  return (
    <header className="sticky top-0 z-30 border-b border-neutral-200/70 bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link to="/" aria-label="Residebase home"><img src={logo} alt="Residebase" className="h-9 w-auto" /></Link>
        <nav className="hidden items-center gap-9 text-sm text-neutral-600 desktop:flex">
          {navLinks.map(([l, h]) => <a key={h} href={h} className="transition hover:text-brand">{l}</a>)}
        </nav>
        <div className="hidden items-center gap-5 desktop:flex">
          {!user && <Link to="/login" className="text-sm font-medium">Log in</Link>}
          {cta}
        </div>
        <button type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)} className="grid size-10 place-items-center desktop:hidden">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {open && (
        <div className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-y border-neutral-200 bg-white px-5 pb-5 shadow-lg desktop:hidden">
          <nav className="flex flex-col py-2 text-sm">
            {navLinks.map(([l, h]) => <a key={h} href={h} onClick={() => setOpen(false)} className="py-3">{l}</a>)}
          </nav>
          <div className="flex items-center gap-4">
            {!user && <Link to="/login" className="flex-1 rounded-full border border-neutral-300 py-3 text-center text-sm font-medium">Log in</Link>}
            <div className="flex-1 [&>a]:block [&>a]:py-3 [&>a]:text-center">{cta}</div>
          </div>
        </div>
      )}
    </header>
  );
};

export const SiteFooter = ({ user }) => (
  <footer className="border-t border-white/10 bg-brand text-brand-ink">
    <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 tablet:grid-cols-[1.4fr_1fr_1fr]">
      <div>
        <img src={logoWhite} alt="Residebase" className="h-10 w-auto" />
        <p className="mt-4 max-w-xs text-sm leading-relaxed opacity-80">Verified people, escrow and every document in one place.</p>
      </div>
      <nav aria-label="Explore" className="flex flex-col gap-2.5 text-sm">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-white">Explore</p>
        {navLinks.map(([l, h]) => <a key={h} href={h} className="hover:text-white">{l}</a>)}
      </nav>
      <nav aria-label="Company" className="flex flex-col gap-2.5 text-sm">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-white">Account and legal</p>
        {!user && <><Link to="/login" className="hover:text-white">Log in</Link><Link to="/signup" className="hover:text-white">Sign up</Link></>}
        <Link to="/privacy" className="hover:text-white">Privacy policy</Link>
        <Link to="/terms" className="hover:text-white">Terms of service</Link>
      </nav>
    </div>
    <div className="border-t border-white/15">
      <p className="mx-auto max-w-6xl px-5 py-5 text-xs opacity-70">&copy; {year} Residebase. All rights reserved.</p>
    </div>
  </footer>
);
