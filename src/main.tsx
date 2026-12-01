import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import {RouterProvider} from 'react-router';
import { TooltipProvider } from '@/components/ui/tooltip'
import './index.css'
import { AuthProvider } from './features/auth';
import {router} from './router';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
     <AuthProvider>
       <TooltipProvider delay={300}>
        <RouterProvider router={router} />
      </TooltipProvider>
    </AuthProvider>
  </StrictMode>,
)
