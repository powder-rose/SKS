import { useEffect, useState } from 'react';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { RequestButton } from '../components/request/RequestButton';
import { Callout } from '../components/ui/Callout';
import { products, type Product } from '../content/products';
import styles from './InnerPages.module.css';

function ProductNavigation() {
  const [activeAnchor, setActiveAnchor] = useState(products[0]?.anchor ?? '');

  useEffect(() => {
    function syncHash() {
      const hash = window.location.hash.slice(1);
      if (products.some((product) => product.anchor === hash)) setActiveAnchor(hash);
    }
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  return (
    <nav aria-label="Направления продукции" className={styles.productNav}>
      {products.map((product) => (
        <a
          href={`#${product.anchor}`}
          key={product.id}
          aria-current={activeAnchor === product.anchor ? 'location' : undefined}
        >
          {product.shortTitle}
        </a>
      ))}
    </nav>
  );
}

function ProductSection({ product, reverse }: { product: Product; reverse: boolean }) {
  return (
    <section
      id={product.anchor}
      className={`${styles.productSection} ${reverse ? styles.reversed : ''}`}
    >
      <img src={product.image} alt={product.alt} width="1254" height="1254" loading="lazy" />
      <div className={styles.productCopy}>
        <p className="eyebrow">{product.number} / Продукция</p>
        <h2>{product.title}</h2>
        <p className={styles.productDescription}>{product.description}</p>
        <p className={styles.productHint}>Уточнить наличие и условия поставки</p>
        <RequestButton
          mode={product.id === 'drawings' ? 'drawing' : 'quote'}
          direction={product.id}
        >
          {product.id === 'drawings' ? 'Отправить чертёж' : 'Запросить КП'}
        </RequestButton>
      </div>
    </section>
  );
}

export function ProductsPage() {
  return (
    <div className={`container ${styles.page}`}>
      <Breadcrumbs label="Продукция" />
      <div className={styles.pageIntro}>
        <h1>Продукция</h1>
        <p className={styles.productIntro}>
          Четыре направления для вашего проекта.
          <br />
          Комплектность и условия поставки обсуждаем по запросу.
        </p>
        <p className={styles.productIntroMobile}>
          Выберите направление
          <br />
          для вашего проекта.
        </p>
      </div>
      <ProductNavigation />
      <div className={styles.productSections}>
        {products.map((product, index) => (
          <ProductSection key={product.id} product={product} reverse={index % 2 === 1} />
        ))}
      </div>
      <Callout
        title="Нужны позиции из нескольких направлений?"
        description="Отправьте один запрос со спецификацией."
        action={<RequestButton mode="quote">Запросить предложение</RequestButton>}
      />
    </div>
  );
}
