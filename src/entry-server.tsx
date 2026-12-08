import { renderToString } from 'react-dom/server';
import { App } from './app/App';
import { routes, notFound, type PageRoute } from './app/routes';

export { routes, notFound };

export function render(route: PageRoute): string {
  return renderToString(<App route={route} />);
}
