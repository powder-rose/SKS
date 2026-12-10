import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { RequestButton } from '../components/request/RequestButton';
import { Callout } from '../components/ui/Callout';
import { products, productPath } from '../content/products';
import { CompanyContactDetails } from './CompanyContactDetails';
import styles from './InnerPages.module.css';

const work = [
  {
    title: 'Требования к продукции',
    description: 'Принимаем спецификации, чертежи и описание задачи.',
  },
  {
    title: 'Согласование условий',
    description: 'Обсуждаем комплектность и условия по вашему запросу.',
  },
  {
    title: 'Обратная связь',
    description: 'Связываемся по контактам, которые вы оставили в заявке.',
  },
];

export function AboutPage() {
  return (
    <>
      <div className="container">
        <Breadcrumbs label="О компании" />
        <section className={styles.aboutHero}>
          <div>
            <h1>О компании</h1>
            <h2>
              Трубопроводная продукция.
              <br />
              Внимание к вашей задаче.
            </h2>
            <p>
              ООО «СКС» работает с запросами на трубопроводную продукцию и детали по чертежам
              заказчика.
            </p>
            <CompanyContactDetails />
          </div>
          <img
            src="/images/flanges.webp"
            alt="Металлическая фланцевая продукция"
            width="1254"
            height="1254"
          />
        </section>
      </div>
      <section className="section section--stone">
        <div className="container">
          <h2 className={styles.subheading}>Наши направления</h2>
          <ul className={styles.aboutDirections}>
            {products.map((product) => (
              <li key={product.id}>
                <a href={productPath(product)}>
                  <span>{product.number}</span>
                  {product.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <h2 className={styles.subheading}>Как строится работа</h2>
          <div className={styles.aboutWork}>
            {work.map((item) => (
              <div key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            ))}
          </div>
          <Callout
            title="Обсудим вашу задачу?"
            description="Передайте требования — начнём с вашего запроса."
            action={<RequestButton mode="quote">Обсудить поставку</RequestButton>}
          />
        </div>
      </section>
    </>
  );
}
