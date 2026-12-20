import { useAuth } from "../lib/auth";
import { useSeo } from "../lib/seo";
import { SiteHeader, SiteFooter } from "./SiteChrome";

// sections: [[heading, [block, ...]]] where a block is a paragraph string or an array of list items.
const LegalLayout = ({ title, description, path, updated, intro, sections }) => {
  const { user } = useAuth();
  useSeo({ title: `${title} | Residebase`, description, path });
  return (
    <div className="theme-tenant min-h-screen bg-white font-inter text-neutral-900">
      <SiteHeader user={user} />
      <main className="mx-auto max-w-3xl px-5 py-14 desktop:py-20">
        <p className="text-sm font-medium text-brand">Last updated {updated}</p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight">{title}</h1>
        <p className="mt-5 leading-relaxed text-neutral-600">{intro}</p>
        <nav aria-label="On this page" className="mt-8 rounded-2xl bg-cream p-5 text-sm">
          <ol className="grid gap-x-8 gap-y-1.5 tablet:grid-cols-2">
            {sections.map(([h], i) => <li key={h}><a href={`#s${i + 1}`} className="text-brand hover:underline">{i + 1}. {h}</a></li>)}
          </ol>
        </nav>
        {sections.map(([h, blocks], i) => (
          <section key={h} id={`s${i + 1}`} className="scroll-mt-24 pt-10">
            <h2 className="text-xl font-bold">{i + 1}. {h}</h2>
            <div className="mt-3 space-y-3 leading-relaxed text-neutral-700">
              {blocks.map((b, j) => Array.isArray(b)
                ? <ul key={j} className="list-disc space-y-1.5 pl-5">{b.map((li) => <li key={li}>{li}</li>)}</ul>
                : <p key={j}>{b}</p>)}
            </div>
          </section>
        ))}
      </main>
      <SiteFooter user={user} />
    </div>
  );
};

export default LegalLayout;
