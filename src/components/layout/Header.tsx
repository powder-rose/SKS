import { useRef } from 'react';
import { pages } from '../../app/routes';
import { company } from '../../content/company';
import { ActionButton } from '../ui/Button';
import { Arrow } from '../ui/Arrow';
import { useRequestDialog } from '../request/request-context';
import { Logo } from './Logo';
import styles from './Layout.module.css';

const navigation = [pages.products, pages.about, pages.contacts];

export function Header({ path, homeHref }: { path: string; homeHref: string }) {
  const menuRef = useRef<HTMLDialogElement>(null);
  const { open } = useRequestDialog();

  return (
    <header className={styles.header}>
      <div className={`container ${styles.headerInner}`}>
        <Logo href={homeHref} />
        <nav className={styles.desktopNav} aria-label="Основная навигация">
          {navigation.map((item) => (
            <a
              key={item.path}
              href={item.path}
              aria-current={path === item.path ? 'page' : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <ActionButton className={styles.headerAction} onClick={() => open('quote')}>
          Запросить КП
        </ActionButton>
        <a className={styles.mobileProductLink} href={pages.products.path}>
          Продукция
        </a>
        <button
          type="button"
          className={styles.menuToggle}
          aria-label="Открыть меню"
          onClick={() => menuRef.current?.showModal()}
        >
          <span />
          <span />
        </button>
      </div>
      <dialog className={styles.mobileMenu} ref={menuRef} aria-label="Меню сайта">
        <div className={styles.mobileMenuInner}>
          <div className={styles.menuHeader}>
            <Logo href={homeHref} />
            <button
              className={styles.closeMenu}
              type="button"
              aria-label="Закрыть меню"
              onClick={() => menuRef.current?.close()}
            >
              ×
            </button>
          </div>
          <nav aria-label="Мобильная навигация" className={styles.menuLinks}>
            {navigation.map((item) => (
              <a
                key={item.path}
                href={item.path}
                aria-current={path === item.path ? 'page' : undefined}
              >
                {item.label}
                <Arrow />
              </a>
            ))}
          </nav>
          <div className={styles.menuActions}>
            <ActionButton
              fullWidth
              onClick={() => {
                menuRef.current?.close();
                open('quote');
              }}
            >
              Запросить КП
            </ActionButton>
            <ActionButton
              variant="secondary"
              arrow={false}
              fullWidth
              onClick={() => {
                menuRef.current?.close();
                open('callback');
              }}
            >
              Заказать звонок
            </ActionButton>
          </div>
          <div className={styles.menuFooter}>
            <p>{company.legalName}</p>
            <a href={pages.privacy.path}>{pages.privacy.label}</a>
          </div>
        </div>
      </dialog>
    </header>
  );
}
