import type { DirectionId } from '../../shared/request';

export interface Product {
  id: DirectionId;
  number: string;
  anchor: string;
  shortTitle: string;
  title: string;
  summary: string;
  description: string;
  image: string;
  alt: string;
}

export const products: readonly Product[] = [
  {
    id: 'fittings',
    number: '01',
    anchor: 'soedinitelnye-detali',
    shortTitle: 'Соединительные детали',
    title: 'Соединительные детали трубопроводов',
    summary: 'Для соединения участков трубопроводов.',
    description:
      'Соединительные детали для трубопроводных систем. Состав продукции и необходимые исполнения уточняются по вашему запросу.',
    image: '/images/fittings.webp',
    alt: 'Стальной отвод и переход трубопровода',
  },
  {
    id: 'pipes',
    number: '02',
    anchor: 'truby',
    shortTitle: 'Трубы',
    title: 'Трубная продукция',
    summary: 'Трубы под требования вашего проекта.',
    description:
      'Трубная продукция под требования проекта. Передайте спецификацию и количество, чтобы обсудить возможность и условия поставки.',
    image: '/images/pipes.webp',
    alt: 'Стальные трубы на нейтральном фоне',
  },
  {
    id: 'flanges',
    number: '03',
    anchor: 'flantsy',
    shortTitle: 'Фланцы',
    title: 'Фланцевая продукция',
    summary: 'Для фланцевых соединений.',
    description:
      'Фланцевая продукция для соединения участков трубопровода. Укажите требования к исполнению в запросе или приложите спецификацию.',
    image: '/images/flanges.webp',
    alt: 'Два металлических фланца',
  },
  {
    id: 'drawings',
    number: '04',
    anchor: 'detali-po-chertezham',
    shortTitle: 'По чертежам',
    title: 'Детали по чертежам заказчика',
    summary: 'По вашей технической документации.',
    description:
      'Отправьте чертёж или комплект технических документов. Укажите количество и опишите задачу для рассмотрения запроса.',
    image: '/images/drawings.webp',
    alt: 'Металлические детали по индивидуальным чертежам',
  },
];

export function productPath(product: Product): string {
  return `/produktsiya/#${product.anchor}`;
}
