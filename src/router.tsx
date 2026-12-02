import { createBrowserRouter } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { ProtectedRoute, RequireRole } from '@/features/auth'
import { ConfiguracionPage } from '@/pages/ConfiguracionPage'
import { InicioPage } from '@/pages/InicioPage'
import {LoginPage} from '@/pages/LoginPage';
import {NotFoundPage} from '@/pages/NotFoundPage';
import {PerfilPage} from '@/pages/PerfilPage';
import {TruckloadPage} from '@/pages/TruckloadPage';
import { CompanyPage } from './pages/CompanyPage'
import { CompaniesPage } from './pages/CompaniesPage'
import { Navigate } from 'react-router'
import { AccountLayout } from '@/components/layout/AccountLayout'
import { CompanyDetailPage } from '@/pages/CompanyDetailPage'
import { WaybillDetailPage } from './pages/WaybillDetailPage'
import { LoadDetailPage } from '@/pages/LoadDetailPage'
import { LoadPage } from '@/pages/LoadPage'
import { AdminRoute } from '@/features/auth'
import { HistoryPage } from '@/pages/HistoryPage'
import { NewLoadPage } from '@/pages/NewLoadPage'

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <InicioPage /> },
          { path: 'Cargas', element: <TruckloadPage /> },
          { path: 'Empresas', element: <CompaniesPage /> },
          { path: 'empresas/:companyId', element: <CompanyDetailPage /> },
          {
            // El viaje: LoadPage pide el MIC una vez y muestra las ventanas; adentro, el MIC o una CRT.
            path: 'loads/:loadId',
            element: <LoadPage />,
            children: [
              { index: true, element: <LoadDetailPage /> },
              { path: 'crt/:waybillNumber', element: <WaybillDetailPage /> },
            ],
          },
          {
            path: 'Cuenta',
            element: <AccountLayout />,
            children: [
              { index: true, element: <Navigate to="perfil" replace /> },
              { path: 'empresa', element: <CompanyPage /> },
              { path: 'perfil', element: <PerfilPage /> },
              { path: 'configuracion', element: <ConfiguracionPage /> },
            ],
          },
          { path: 'loads/new', element: <NewLoadPage /> },
          {
            // Ruta sin path que sólo deja pasar al admin.
            element: <AdminRoute />,
            children: [{ path: 'loads/history', element: <HistoryPage /> }],
          },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])