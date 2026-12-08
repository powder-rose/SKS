import { pages } from '../../app/routes';
import { company } from '../../content/company';
import { products, productPath } from '../../content/products';
import { useRequestDialog } from '../request/request-context';
import { Logo } from './Logo';
import styles from './Layout.module.css';

export function Footer({ homeHref }: { homeHref: string }) {
  const { open } = useRequestDialog();

  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.footerMain}>
          <div className={styles.footerBrand}>
            <Logo href={homeHref} />
            <p>{company.fullLegalName}</p>
          </div>
          <nav className={styles.footerNav} aria-label="Навигация в подвале">
            <div>
              <a className={styles.footerHeading} href={pages.products.path}>
                Продукция
              </a>
              <ul className={styles.footerSubnav}>
                {products
                  .filter((product) => product.id !== 'flanges')
                  .map((product) => (
                    <li key={product.id}>
                      <a href={productPath(product)}>
                        {product.id === 'pipes'
                          ? 'Трубы и фланцы'
                          : product.id === 'drawings'
                            ? 'Детали по чертежам'
                            : product.shortTitle}
                      </a>
                    </li>
                  ))}
              </ul>
            </div>
            <div>
              <a className={styles.footerHeading} href={pages.about.path}>
                О компании
              </a>
            </div>
            <div>
              <a className={styles.footerHeading} href={pages.contacts.path}>
                Контакты
              </a>
              <button
                type="button"
                className={styles.footerCallback}
                onClick={() => open('callback')}
              >
                Заказать звонок
              </button>
            </div>
          </nav>
        </div>
        <div className={styles.footerBottom}>
          <span>© ООО «СКС», 2026</span>
          <a href={pages.privacy.path}>{pages.privacy.label}</a>
          <a href={pages.consent.path}>{pages.consent.label}</a>
        </div>
      </div>
    </footer>
  );
}
