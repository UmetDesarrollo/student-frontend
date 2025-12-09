import { useState, useEffect, useMemo } from 'react';
import { Award, CheckCircle, Clock, BarChart3, Search, Filter, Calendar, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

// Tipos
interface Enrollment {
  id: string;
  student_id: string;
  course_code: string;
  course_name: string;
  credits: number;
  semester: string;
  year: number;
  status: 'enrolled' | 'completed' | 'failed' | 'withdrawn';
  grade?: number;
  created_at: string;
}

function Calificaciones() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('all');
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);

  // Cargar inscripciones (mock data por ahora)
  useEffect(() => {
    // TODO: Reemplazar con llamada real al backend
    const mockEnrollments: Enrollment[] = [
      {
        id: '1',
        student_id: user?.id || '1',
        course_code: 'ISI501',
        course_name: 'Arquitectura de Software',
        credits: 4,
        semester: '2024-II',
        year: 2024,
        status: 'completed',
        grade: 18.5,
        created_at: '2024-08-15T00:00:00Z',
      },
      {
        id: '2',
        student_id: user?.id || '1',
        course_code: 'ISI502',
        course_name: 'Bases de Datos Avanzadas',
        credits: 3,
        semester: '2024-II',
        year: 2024,
        status: 'completed',
        grade: 16.0,
        created_at: '2024-08-15T00:00:00Z',
      },
      {
        id: '3',
        student_id: user?.id || '1',
        course_code: 'ISI503',
        course_name: 'Ingeniería de Software',
        credits: 4,
        semester: '2024-I',
        year: 2024,
        status: 'completed',
        grade: 19.0,
        created_at: '2024-02-15T00:00:00Z',
      },
      {
        id: '4',
        student_id: user?.id || '1',
        course_code: 'ISI401',
        course_name: 'Algoritmos y Estructuras de Datos',
        credits: 4,
        semester: '2024-I',
        year: 2024,
        status: 'completed',
        grade: 17.5,
        created_at: '2024-02-15T00:00:00Z',
      },
      {
        id: '5',
        student_id: user?.id || '1',
        course_code: 'ISI504',
        course_name: 'Desarrollo Web Avanzado',
        credits: 3,
        semester: '2024-II',
        year: 2024,
        status: 'enrolled',
        grade: undefined,
        created_at: '2024-08-15T00:00:00Z',
      },
      {
        id: '6',
        student_id: user?.id || '1',
        course_code: 'ISI402',
        course_name: 'Redes de Computadores',
        credits: 3,
        semester: '2023-II',
        year: 2023,
        status: 'completed',
        grade: 15.5,
        created_at: '2023-08-15T00:00:00Z',
      },
    ];

    setTimeout(() => {
      setEnrollments(mockEnrollments);
      setLoading(false);
    }, 500);
  }, [user]);

  // Calcular estadísticas
  const completedEnrollments = useMemo(() => {
    return enrollments.filter(e => e.status === 'completed' && e.grade !== undefined);
  }, [enrollments]);

  const currentEnrollments = useMemo(() => {
    return enrollments.filter(e => e.status === 'enrolled');
  }, [enrollments]);

  const totalCredits = useMemo(() => {
    return completedEnrollments.reduce((sum, e) => sum + e.credits, 0);
  }, [completedEnrollments]);

  const gpa = useMemo(() => {
    if (completedEnrollments.length === 0) return 0;
    const totalWeightedGrade = completedEnrollments.reduce((sum, e) => {
      return sum + (e.grade || 0) * e.credits;
    }, 0);
    return totalWeightedGrade / totalCredits;
  }, [completedEnrollments, totalCredits]);

  // Obtener lista de semestres únicos
  const semesters = useMemo(() => {
    const uniqueSemesters = Array.from(new Set(enrollments.map(e => e.semester)));
    return uniqueSemesters.sort().reverse();
  }, [enrollments]);

  // Filtrar inscripciones
  const filteredEnrollments = useMemo(() => {
    return enrollments.filter((enrollment) => {
      const matchesSearch =
        enrollment.course_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        enrollment.course_code.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesSemester =
        semesterFilter === 'all' || enrollment.semester === semesterFilter;

      return matchesSearch && matchesSemester;
    });
  }, [enrollments, searchTerm, semesterFilter]);

  // Funciones helper
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'enrolled':
        return <Clock className="w-4 h-4 text-blue-600" />;
      default:
        return null;
    }
  };

  const getGradeColor = (grade: number) => {
    if (grade >= 17) return 'bg-green-100 text-green-800';
    if (grade >= 14) return 'bg-blue-100 text-blue-800';
    if (grade >= 11) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getGradeIcon = (grade: number) => {
    if (grade >= 17) return <TrendingUp className="w-4 h-4" />;
    if (grade >= 14) return <Minus className="w-4 h-4" />;
    return <TrendingDown className="w-4 h-4" />;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Cargando calificaciones...</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Calificaciones</h1>
        <div className="flex items-center space-x-2">
          <div className="px-4 py-2 bg-[#22BCB9] text-white rounded-lg">
            <span className="text-sm font-medium">Promedio General: {gpa.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-[#22BCB9] bg-opacity-10 rounded-full">
              <Award className="w-6 h-6 text-[#22BCB9]" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Promedio General</p>
              <p className="text-2xl font-bold text-gray-900">{gpa.toFixed(2)}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-green-100 rounded-full">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Materias Aprobadas</p>
              <p className="text-2xl font-bold text-gray-900">{completedEnrollments.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-blue-100 rounded-full">
              <Clock className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">En Curso</p>
              <p className="text-2xl font-bold text-gray-900">{currentEnrollments.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-purple-100 rounded-full">
              <BarChart3 className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Créditos Aprobados</p>
              <p className="text-2xl font-bold text-gray-900">{totalCredits}</p>
            </div>
          </div>
        </div>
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
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#22BCB9] focus:border-[#22BCB9]"
              />
            </div>
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <select
              value={semesterFilter}
              onChange={(e) => setSemesterFilter(e.target.value)}
              className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#22BCB9] focus:border-[#22BCB9] appearance-none bg-white"
            >
              <option value="all">Todos los semestres</option>
              {semesters.map(semester => (
                <option key={semester} value={semester}>{semester}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Grades Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Historial Académico</h3>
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
                  Calificación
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
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-900">{enrollment.semester}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {enrollment.credits}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(enrollment.status)}
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                        enrollment.status === 'completed' ? 'bg-green-100 text-green-800' :
                        enrollment.status === 'enrolled' ? 'bg-blue-100 text-blue-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {enrollment.status === 'completed' ? 'Completada' :
                         enrollment.status === 'enrolled' ? 'En Curso' : 'Reprobada'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {enrollment.grade ? (
                      <div className="flex items-center space-x-2">
                        <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-sm font-medium ${getGradeColor(enrollment.grade)}`}>
                          {getGradeIcon(enrollment.grade)}
                          <span>{enrollment.grade.toFixed(1)}</span>
                        </div>
                      </div>
                    ) : (
                      <span className="text-sm text-gray-500">Pendiente</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredEnrollments.length === 0 && (
          <div className="text-center py-12">
            <Award className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No se encontraron calificaciones</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm ? 'Intenta con otros términos de búsqueda.' : 'Aún no tienes calificaciones registradas.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Calificaciones;
