import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { company } from '../content/company';
import { legalDocuments } from '../content/legal';
import styles from './InnerPages.module.css';

export function LegalPage({ document }: { document: keyof typeof legalDocuments }) {
  const content = legalDocuments[document];

  return (
    <div className={`container ${styles.page}`}>
      <Breadcrumbs label={content.title} />
      <article className={styles.legal}>
        <h1>{content.title}</h1>
        <p>{content.intro}</p>
        {content.sections.map((section) => (
          <section key={section.title} className={styles.legalSection}>
            <h2>{section.title}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>
        ))}
        <p>
          Электронная почта оператора <a href={`mailto:${company.email}`}>{company.email}</a>
        </p>
      </article>
    </div>
  );
}
