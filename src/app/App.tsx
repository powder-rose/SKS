import { type PageRoute, notFound, pages } from './routes';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { RequestProvider } from '../components/request/RequestProvider';
import { HomePage } from '../pages/HomePage';
import { ProductsPage } from '../pages/ProductsPage';
import { AboutPage } from '../pages/AboutPage';
import { ContactsPage } from '../pages/ContactsPage';
import { LegalPage } from '../pages/LegalPage';
import { NotFoundPage } from '../pages/NotFoundPage';

function PageContent({ route }: { route: PageRoute }) {
  switch (route.path) {
    case pages.home.path:
      return <HomePage />;
    case pages.products.path:
      return <ProductsPage />;
    case pages.about.path:
      return <AboutPage />;
    case pages.contacts.path:
      return <ContactsPage />;
    case pages.privacy.path:
      return <LegalPage document="privacy" />;
    case pages.consent.path:
      return <LegalPage document="consent" />;
    default:
      return <NotFoundPage />;
  }
}

export function App({ route }: { route: PageRoute }) {
  const homeHref = route === notFound ? pages.home.path : route === pages.home ? './' : '../';

  return (
    <RequestProvider>
      <a className="skip-link" href="#main-content">
        Перейти к содержанию
      </a>
      <Header path={route.path} homeHref={homeHref} />
      <main id="main-content">
        <PageContent route={route} />
      </main>
      <Footer homeHref={homeHref} />
    </RequestProvider>
  );
}
