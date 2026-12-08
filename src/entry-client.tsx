import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './app/App';
import { resolvePage } from './app/routes';
import './styles/global.css';

const root = document.getElementById('root');
if (!root) throw new Error('Application root is missing');

const route = resolvePage(root.dataset.pagePath ?? window.location.pathname);
const app = <App route={route} />;

if (import.meta.env.DEV) {
  document.title = route.title;
  createRoot(root).render(app);
} else {
  hydrateRoot(root, app);
}
