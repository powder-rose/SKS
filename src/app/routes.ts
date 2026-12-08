export interface PageRoute {
  path: string;
  title: string;
  description: string;
  label: string;
  indexable: boolean;
}

export const pages = {
  home: {
    path: '/',
    title: 'Трубопроводная продукция для промышленных проектов — СКС',
    description:
      'ООО «СКС»: соединительные детали трубопроводов, трубы, фланцы и детали по чертежам. Запросите коммерческое предложение по спецификации.',
    label: 'Главная',
    indexable: true,
  },
  products: {
    path: '/produktsiya/',
    title: 'Соединительные детали, трубы и фланцы — продукция СКС',
    description:
      'Четыре направления продукции ООО «СКС»: соединительные детали трубопроводов, трубы, фланцы и детали по технической документации заказчика.',
    label: 'Продукция',
    indexable: true,
  },
  about: {
    path: '/o-kompanii/',
    title: 'О компании «Спецкомплектсервис» — СКС',
    description:
      'ООО «СКС» работает с запросами на трубопроводную продукцию и детали по чертежам заказчика. Направления и порядок взаимодействия.',
    label: 'О компании',
    indexable: true,
  },
  contacts: {
    path: '/kontakty/',
    title: 'Контакты ООО «СКС» — телефон, почта и реквизиты',
    description:
      'Телефон, электронная почта и реквизиты ООО «СКС». Отправьте запрос на поставку трубопроводной продукции, приложите спецификацию или закажите звонок.',
    label: 'Контакты',
    indexable: true,
  },
  privacy: {
    path: '/politika-obrabotki-personalnyh-dannyh/',
    title: 'Политика обработки персональных данных — СКС',
    description: 'Как ООО «СКС» обрабатывает персональные данные, полученные через формы сайта.',
    label: 'Политика обработки персональных данных',
    indexable: false,
  },
  consent: {
    path: '/soglasie-na-obrabotku-personalnyh-dannyh/',
    title: 'Согласие на обработку персональных данных — СКС',
    description:
      'Условия согласия на обработку персональных данных при отправке заявки в ООО «СКС».',
    label: 'Согласие на обработку данных',
    indexable: false,
  },
} satisfies Record<string, PageRoute>;

export const notFound: PageRoute = {
  path: '/404/',
  title: 'Страница не найдена — СКС',
  description: 'Запрашиваемая страница не найдена.',
  label: 'Страница не найдена',
  indexable: false,
};

export const routes: readonly PageRoute[] = Object.values(pages);

export function pageIndexPath(page: PageRoute): string {
  return `${page.path}index.html`;
}

export function resolvePage(path: string): PageRoute {
  return (
    routes.find(
      (route) =>
        path === route.path || path === route.path.slice(0, -1) || path === pageIndexPath(route),
    ) ?? notFound
  );
}
