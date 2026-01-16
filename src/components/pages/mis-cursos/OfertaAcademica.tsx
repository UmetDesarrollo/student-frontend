import { useMemo, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, Filter, LayoutGrid, List, X } from 'lucide-react';
import { programsApi } from '../../../services/programsApi';
import ProgramTableRow from '../ProgramTableRow';
import ProgramCard from '../ProgramCard';

type ViewMode = 'grid' | 'list';

const STORAGE_KEY = 'oferta-academica-filters';

interface StoredFilters {
  q?: string;
  type?: string;
  modality?: string;
  city?: string;
  view?: string;
  filters?: string;
}

function OfertaAcademica() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Restaurar filtros desde localStorage si la URL no tiene params
  useEffect(() => {
    if (searchParams.toString() === '') {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          const savedFilters: StoredFilters = JSON.parse(stored);
          const newParams = new URLSearchParams();
          Object.entries(savedFilters).forEach(([key, value]) => {
            if (value) newParams.set(key, value);
          });
          if (newParams.toString()) {
            setSearchParams(newParams, { replace: true });
          }
        } catch (e) {
          console.error('Error parsing stored filters:', e);
        }
      }
    }
  }, []);

  // Guardar filtros en localStorage cuando cambian
  useEffect(() => {
    const currentFilters: StoredFilters = {
      q: searchParams.get('q') || undefined,
      type: searchParams.get('type') || undefined,
      modality: searchParams.get('modality') || undefined,
      city: searchParams.get('city') || undefined,
      view: searchParams.get('view') || undefined,
      filters: searchParams.get('filters') || undefined,
    };
    // Solo guardar si hay al menos un filtro
    const hasFilters = Object.values(currentFilters).some(Boolean);
    if (hasFilters) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(currentFilters));
    }
  }, [searchParams]);

  // Función para obtener valor desde URL o localStorage (síncrono, evita flash)
  const getStoredValue = (key: string): string | null => {
    const urlValue = searchParams.get(key);
    if (urlValue) return urlValue;

    // Si no está en URL, intentar leer de localStorage
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const savedFilters: StoredFilters = JSON.parse(stored);
        return savedFilters[key as keyof StoredFilters] || null;
      } catch {
        return null;
      }
    }
    return null;
  };

  // Leer filtros desde URL o localStorage (sin flash)
  const filters = {
    query: getStoredValue('q') || '',
    programType: getStoredValue('type') || '',
    modality: getStoredValue('modality') || '',
    city: getStoredValue('city') || '',
  };
  const viewMode = (getStoredValue('view') as ViewMode) || 'grid';
  const showFilters = getStoredValue('filters') === 'true';

  const { data: programs = [], isLoading, isError } = useQuery({
    queryKey: ['programs'],
    queryFn: programsApi.getAll,
  });

  const cities = useMemo(() => {
    return [...new Set(programs.map((p) => p.campus?.city).filter(Boolean))].sort() as string[];
  }, [programs]);

  const filteredPrograms = useMemo(() => {
    return programs.filter((program) => {
      const matchesQuery = filters.query
        ? program.name.toLowerCase().includes(filters.query.toLowerCase()) ||
          program.description.toLowerCase().includes(filters.query.toLowerCase()) ||
          program.keywords.toLowerCase().includes(filters.query.toLowerCase())
        : true;

      const matchesType = filters.programType
        ? program.program_type === filters.programType
        : true;

      const matchesModality = filters.modality
        ? program.modality === filters.modality
        : true;

      const matchesCity = filters.city
        ? program.campus?.city === filters.city
        : true;

      return matchesQuery && matchesType && matchesModality && matchesCity;
    });
  }, [programs, filters]);

  const activeFiltersCount = [
    filters.programType,
    filters.modality,
    filters.city,
  ].filter(Boolean).length;

  // Funciones para actualizar URL
  const updateSearchParams = (updates: Record<string, string | null>) => {
    const newParams = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === '') {
        newParams.delete(key);
      } else {
        newParams.set(key, value);
      }
    });
    setSearchParams(newParams);
  };

  const setFilter = (key: string, value: string) => {
    updateSearchParams({ [key]: value });
  };

  const setViewMode = (mode: ViewMode) => {
    updateSearchParams({ view: mode });
  };

  const toggleShowFilters = () => {
    updateSearchParams({ filters: showFilters ? null : 'true' });
  };

  const clearFilters = () => {
    localStorage.removeItem(STORAGE_KEY);
    updateSearchParams({
      q: null,
      type: null,
      modality: null,
      city: null,
    });
  };

  const handleSelectProgram = (programId: string) => {
    navigate(`/mis-cursos/oferta/${programId}`);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <p className="text-red-600 text-lg">Error al cargar los programas</p>
          <p className="text-gray-500 mt-2">Por favor, intenta nuevamente más tarde</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Oferta Académica
          </h1>
          <p className="text-gray-600">
            Explora nuestros programas y encuentra el que se ajusta a tus intereses
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-4 mb-6 border border-gray-200">
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por nombre o palabras clave..."
                value={filters.query}
                onChange={(e) => setFilter('q', e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              />
            </div>
            <button
              onClick={toggleShowFilters}
              className={`flex items-center gap-2 px-4 py-3 rounded-lg border transition-colors ${
                showFilters || activeFiltersCount > 0
                  ? 'bg-blue-50 border-blue-300 text-blue-700'
                  : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Filter className="w-5 h-5" />
              <span className="font-medium">Filtros</span>
              {activeFiltersCount > 0 && (
                <span className="bg-blue-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {activeFiltersCount}
                </span>
              )}
            </button>
          </div>

          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tipo de Oferta
                  </label>
                  <select
                    value={filters.programType}
                    onChange={(e) => setFilter('type', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  >
                    <option value="">Todos</option>
                    <option value="Pregrado">Pregrado</option>
                    <option value="Postgrado">Postgrado</option>
                    <option value="Profesionalización">Profesionalización</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Modalidad
                  </label>
                  <select
                    value={filters.modality}
                    onChange={(e) => setFilter('modality', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  >
                    <option value="">Todas</option>
                    <option value="Presencial">Presencial</option>
                    <option value="En línea">En línea</option>
                    <option value="Semipresencial">Semipresencial</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ciudad / Sede
                  </label>
                  <select
                    value={filters.city}
                    onChange={(e) => setFilter('city', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  >
                    <option value="">Todas</option>
                    {cities.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {activeFiltersCount > 0 && (
                <button
                  onClick={clearFilters}
                  className="mt-4 flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
                >
                  <X className="w-4 h-4" />
                  Limpiar filtros
                </button>
              )}
            </div>
          )}
        </div>

        <div className="mb-4 flex items-center justify-between">
          <p className="text-gray-600">
            <span className="font-semibold text-gray-900">
              {filteredPrograms.length}
            </span>{' '}
            {filteredPrograms.length === 1 ? 'programa encontrado' : 'programas encontrados'}
          </p>

          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`flex items-center gap-2 px-3 py-2 rounded-md transition-colors ${
                viewMode === 'grid'
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              <span className="text-sm font-medium">Tarjetas</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-2 px-3 py-2 rounded-md transition-colors ${
                viewMode === 'list'
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <List className="w-4 h-4" />
              <span className="text-sm font-medium">Lista</span>
            </button>
          </div>
        </div>

        {filteredPrograms.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">
              No se encontraron programas con los criterios seleccionados
            </p>
            <button
              onClick={clearFilters}
              className="mt-4 text-blue-600 hover:text-blue-700 font-medium"
            >
              Limpiar filtros y ver todos
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPrograms.map((program) => (
              <ProgramCard
                key={program.id}
                program={program}
                onClick={() => handleSelectProgram(program.id)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            {filteredPrograms.map((program) => (
              <ProgramTableRow
                key={program.id}
                program={program}
                onClick={() => handleSelectProgram(program.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default OfertaAcademica;
