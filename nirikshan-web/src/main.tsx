import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@/shared/styles/base.css';
import { AppShell } from '@/app/AppShell';

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <AppShell />
  </StrictMode>,
);
