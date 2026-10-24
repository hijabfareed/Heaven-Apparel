// ---------------------------------------------------------------------------
// AdminContent.jsx  (route: /admin/content)
// The list of every section of the website whose words and photos an admin can
// change, grouped by where it appears (home page, header/footer/menu,
// information pages). Each card says whether it is still the original or has
// been changed, and opens the editor (AdminContentEdit.jsx).
// ---------------------------------------------------------------------------
import { Link } from 'react-router-dom';
import { contentGroups, contentSchema } from '../../data/contentSchema.js';
import { useContentState } from '../../context/ContentContext.jsx';
import { formatDate } from '../../utils/format.js';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';

export default function AdminContent() {
  const { overrides, updatedAt, loaded } = useContentState();

  return (
    <div>
      <h1 className="text-2xl uppercase tracking-luxe sm:text-3xl">Site content</h1>
      <p className="mt-1 max-w-2xl text-sm text-ink-soft">
        Change the words and photos of any section of the website. Pick a section, edit it and save: the change appears on the site straight away.
        "Reset" brings a section back to its original content. Product photos and category photos are changed under Products and Categories.
      </p>

      {/* contentGroups.map: one block per place on the website */}
      {contentGroups.map((group) => (
        <section key={group.id} className="mt-10">
          <h2 className="text-lg uppercase tracking-luxe">{group.title}</h2>
          <p className="mt-1 text-sm text-ink-muted">{group.intro}</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {/* group.sections.map: one card per editable section */}
            {group.sections.map((key) => {
              const schema = contentSchema[key];
              const changed = Boolean(overrides[key]);
              return (
                <Card key={key} className="flex flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-serif text-lg leading-tight">{schema.title}</h3>
                    {loaded && (changed ? <Badge tone="gold">Changed</Badge> : <Badge>Original</Badge>)}
                  </div>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-soft">{schema.help}</p>
                  {changed && updatedAt[key] && <p className="mt-2 text-xs text-ink-muted">Last changed {formatDate(updatedAt[key])}</p>}
                  <div className="mt-4 flex items-center gap-4">
                    <Button to={`/admin/content/${key}`} size="sm">Edit</Button>
                    <Link to={schema.path} target="_blank" className="text-xs uppercase tracking-widest text-ink-soft underline hover:text-gold">View page</Link>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
