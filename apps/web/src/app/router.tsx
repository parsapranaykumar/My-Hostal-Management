import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { WelcomePage } from '@/pages/WelcomePage';

export const appRouter = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <NotFoundPage />,
    children: [
      { path: '/', element: <WelcomePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
