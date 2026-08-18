import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { StoreProvider } from './store/store';
import { AppLayout } from './components/layout/AppLayout';
import { ProductsPage } from './pages/ProductsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ArborescencePage } from './pages/ArborescencePage';
import { CollectionsPage } from './pages/CollectionsPage';
import { ArticlesPage } from './pages/ArticlesPage';
import { GenerationsPage } from './pages/GenerationsPage';

const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/produits" replace /> },
      { path: 'arborescence', element: <ArborescencePage /> },
      { path: 'collections', element: <CollectionsPage /> },
      { path: 'produits', element: <ProductsPage /> },
      { path: 'produits/:id', element: <ProductDetailPage /> },
      { path: 'articles', element: <ArticlesPage /> },
      { path: 'generations', element: <GenerationsPage /> },
      { path: '*', element: <Navigate to="/produits" replace /> },
    ],
  },
]);

export default function App() {
  return (
    <StoreProvider>
      <RouterProvider router={router} />
    </StoreProvider>
  );
}
