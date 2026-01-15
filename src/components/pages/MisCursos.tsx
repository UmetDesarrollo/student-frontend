import { useState, useEffect, useMemo } from 'react';
import { BookOpen, Search, Filter, Plus, CheckCircle, Clock, Award, XCircle, AlertCircle, ChevronRight } from 'lucide-react';
import NewEnrollmentView from './NewEnrollmentView';
import ProgramDetail from './ProgramDetail';
import type { ProgramWithCampus } from '../../types/inscripciones';

// Tipos
interface Enrollment {
  id: string;
  course_code: string;
  course_name: string;
  semester: string;
  year: number;
  credits: number;
  status: 'enrolled' | 'completed' | 'failed' | 'withdrawn';
  grade?: number;
}

function MisCursos() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showNewEnrollment, setShowNewEnrollment] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState<ProgramWithCampus | null>(null);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);

  // Cargar inscripciones (mock data por ahora)
  useEffect(() => {
    // TODO: Reemplazar con llamada real al backend
    const mockEnrollments: Enrollment[] = [
      {
        id: '1',
        course_code: 'CS101',
        course_name: 'Introducción a la Programación',
        semester: '2024-1',
        year: 2024,
        credits: 4,
        status: 'completed',
        grade: 18.5,
      },
      {
        id: '2',
        course_code: 'MATH201',
        course_name: 'Cálculo Diferencial',
        semester: '2024-1',
        year: 2024,
        credits: 5,
        status: 'completed',
        grade: 16.0,
      },
      {
        id: '3',
        course_code: 'CS202',
        course_name: 'Estructura de Datos',
        semester: '2024-2',
        year: 2024,
        credits: 4,
        status: 'enrolled',
      },
      {
        id: '4',
        course_code: 'DB301',
        course_name: 'Bases de Datos',
        semester: '2024-2',
        year: 2024,
        credits: 4,
        status: 'enrolled',
      },
      {
        id: '5',
        course_code: 'WEB401',
        course_name: 'Desarrollo Web',
        semester: '2024-2',
        year: 2024,
        credits: 3,
        status: 'enrolled',
      },
    ];

    setTimeout(() => {
      setEnrollments(mockEnrollments);
      setLoading(false);
    }, 500);
  }, []);

  // Filtrar inscripciones
  const filteredEnrollments = useMemo(() => {
    return enrollments.filter((enrollment) => {
      const matchesSearch =
        enrollment.course_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        enrollment.course_code.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === 'all' || enrollment.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [enrollments, searchTerm, statusFilter]);

  // Funciones helper para estilos
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'enrolled':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      case 'withdrawn':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'enrolled':
        return 'Inscrita';
      case 'completed':
        return 'Completada';
      case 'failed':
        return 'Reprobada';
      case 'withdrawn':
        return 'Retirada';
      default:
        return status;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'enrolled':
        return <Clock className="w-4 h-4 text-blue-600" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-600" />;
      case 'withdrawn':
        return <AlertCircle className="w-4 h-4 text-gray-600" />;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Cargando inscripciones...</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Breadcrumbs */}
      <div className="flex items-center space-x-2 text-sm flex-wrap">
        <button
          onClick={() => {
            setShowNewEnrollment(false);
            setSelectedProgram(null);
          }}
          className={`flex items-center space-x-1 ${
            !showNewEnrollment && !selectedProgram ? 'text-gray-900 font-medium' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Inscripciones</span>
        </button>

        {showNewEnrollment && (
          <>
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <button
              onClick={() => setSelectedProgram(null)}
              className={`${
                !selectedProgram ? 'text-gray-900 font-medium' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Oferta Académica
            </button>
          </>
        )}

        {selectedProgram && (
          <>
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <span className="text-gray-900 font-medium truncate max-w-[200px]">
              {selectedProgram.name}
            </span>
          </>
        )}
      </div>

      {/* Contenido condicional */}
      {selectedProgram ? (
        <ProgramDetail
          program={selectedProgram}
          onBack={() => setSelectedProgram(null)}
          onEnroll={(program) => {
            // TODO: Implementar lógica de inscripción
            console.log('Inscribirse en:', program);
            alert(`Inscripción al programa "${program.name}" - Funcionalidad en desarrollo`);
          }}
        />
      ) : showNewEnrollment ? (
        <NewEnrollmentView
          onSelectProgram={(program: ProgramWithCampus) => setSelectedProgram(program)}
        />
      ) : (
        <>
          {/* Header con botón */}
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">Mis Inscripciones</h1>
            <button
              onClick={() => setShowNewEnrollment(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-[#22BCB9] text-white rounded-lg hover:bg-[#1da8a5] transition-colors duration-200"
            >
              <Plus className="w-4 h-4" />
              <span>Nueva Inscripción</span>
            </button>
          </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por nombre o código de materia..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none bg-white"
            >
              <option value="all">Todos los estados</option>
              <option value="enrolled">Inscrita</option>
              <option value="completed">Completada</option>
              <option value="failed">Reprobada</option>
              <option value="withdrawn">Retirada</option>
            </select>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <BookOpen className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Total Materias</p>
              <p className="text-xl font-bold text-gray-900">{enrollments.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Completadas</p>
              <p className="text-xl font-bold text-gray-900">
                {enrollments.filter(e => e.status === 'completed').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Clock className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">En Curso</p>
              <p className="text-xl font-bold text-gray-900">
                {enrollments.filter(e => e.status === 'enrolled').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Award className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Créditos Total</p>
              <p className="text-xl font-bold text-gray-900">
                {enrollments.reduce((total, e) => total + e.credits, 0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Enrollments List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Historial de Inscripciones</h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Materia
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Período
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Créditos
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Nota
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredEnrollments.map((enrollment) => (
                <tr key={enrollment.id} className="hover:bg-gray-50 transition-colors duration-200">
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{enrollment.course_name}</div>
                      <div className="text-sm text-gray-500">{enrollment.course_code}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {enrollment.semester} - {enrollment.year}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {enrollment.credits}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(enrollment.status)}
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(enrollment.status)}`}>
                        {getStatusText(enrollment.status)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {enrollment.grade ? enrollment.grade.toFixed(1) : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredEnrollments.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No se encontraron inscripciones</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm ? 'Intenta con otros términos de búsqueda.' : 'Aún no tienes materias inscritas.'}
            </p>
          </div>
        )}
      </div>
        </>
      )}
    </div>
  );
}

export default MisCursos;
