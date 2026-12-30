import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { rootRoute } from '@/routes';
import '@/styles/tailwind.css';

const container = document.getElementById('root') as HTMLElement;
const router = createBrowserRouter([rootRoute]);

createRoot(container).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
