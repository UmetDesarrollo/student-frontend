import { Outlet, Link, useLocation, useParams } from 'react-router-dom';
import { BookOpen, ChevronRight } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { programsApi } from '../../../services/programsApi';
import type { ReactNode } from 'react';

type BreadcrumbItem = {
  label: string;
  path: string;
  icon?: ReactNode;
};


function MisCursosLayout() {
  const location = useLocation();
  const { programId } = useParams();

  // Obtener el nombre del programa si estamos en la página de detalle
  const { data: programs } = useQuery({
    queryKey: ['programs'],
    queryFn: programsApi.getAll,
    enabled: !!programId, // Solo ejecutar si hay programId
  });

  const currentProgram = programId ? programs?.find(p => p.id === programId) : null;

  // Determinar los segmentos del breadcrumb basados en la ruta
  const getBreadcrumbs = (): BreadcrumbItem[] => {
    const path = location.pathname;
    const breadcrumbs: BreadcrumbItem[] = [
      {
        label: 'Inscripciones',
        path: '/mis-cursos',
        icon: <BookOpen className="w-4 h-4" />,
      },
    ];

    if (path.includes('/oferta')) {
      breadcrumbs.push({
        label: 'Oferta Académica',
        path: '/mis-cursos/oferta',
      });
    }

    if (programId && currentProgram) {
      breadcrumbs.push({
        label: currentProgram.name,
        path: `/mis-cursos/oferta/${programId}`,
      });
    }

    return breadcrumbs;
  };

  const breadcrumbs = getBreadcrumbs();

  return (
    <div className="p-6 space-y-6">
      {/* Breadcrumbs */}
      <nav className="flex items-center space-x-2 text-sm flex-wrap">
        {breadcrumbs.map((crumb, index) => {
          const isLast = index === breadcrumbs.length - 1;

          return (
            <div key={crumb.path} className="flex items-center space-x-2">
              {index > 0 && <ChevronRight className="w-4 h-4 text-gray-400" />}

              {isLast ? (
                <span className="flex items-center space-x-1 text-gray-900 font-medium">
                  {crumb.icon}
                  <span className="truncate max-w-[200px]">{crumb.label}</span>
                </span>
              ) : (
                <Link
                  to={crumb.path}
                  className="flex items-center space-x-1 text-gray-500 hover:text-gray-700 transition-colors"
                >
                  {crumb.icon}
                  <span>{crumb.label}</span>
                </Link>
              )}
            </div>
          );
        })}
      </nav>

      {/* Contenido de la ruta hija */}
      <Outlet />
    </div>
  );
}

export default MisCursosLayout;
