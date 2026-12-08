import { products, productPath, type Product } from '../../content/products';
import { Arrow } from '../../components/ui/Arrow';
import styles from './Home.module.css';

function ProductCard({ product }: { product: Product }) {
  return (
    <a href={productPath(product)} className={styles.productCard}>
      <img src={product.image} alt={product.alt} width="1254" height="1254" loading="lazy" />
      <div className={styles.cardContent}>
        <span className={styles.cardNumber}>{product.number}</span>
        <h3>{product.title}</h3>
        <p>{product.summary}</p>
        <span className={styles.cardLink}>
          Подробнее <Arrow />
        </span>
      </div>
    </a>
  );
}

export function ProductPreview() {
  return (
    <section className="section">
      <div className="container">
        <div className={styles.previewHeading}>
          <div>
            <p className="eyebrow">Продукция</p>
            <h2>
              Четыре направления.
              <br />
              Один запрос.
            </h2>
          </div>
          <p className={styles.previewIntro}>
            Выберите направление и передайте требования.
            <br />
            Состав и условия поставки уточняются по запросу.
          </p>
        </div>
        <div className={styles.productGrid}>
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
