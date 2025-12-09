import { useState, useEffect, useMemo } from 'react';
import {
  BookOpen,
  Clock,
  CheckCircle,
  AlertTriangle,
  ExternalLink,
  Video,
  Search,
  Filter,
  Calendar,
  FileText,
  XCircle,
} from 'lucide-react';
import { format, isToday, isTomorrow, differenceInHours, isPast } from 'date-fns';
import { es } from 'date-fns/locale';

// Tipos
interface Assignment {
  id: string;
  title: string;
  course_name: string;
  course_code: string;
  description: string;
  due_date: string;
  submitted_date?: string;
  status: 'pending' | 'submitted' | 'graded' | 'overdue';
  grade?: number;
  max_grade?: number;
  feedback?: string;
  moodle_url: string;
}

interface TeamsClass {
  id: string;
  course_name: string;
  course_code: string;
  title: string;
  date_time: string;
  duration_minutes: number;
  teams_url: string;
  type: 'class' | 'meeting';
}

function Tareas() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [courseFilter, setCourseFilter] = useState('all');
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [teamsClasses, setTeamsClasses] = useState<TeamsClass[]>([]);
  const [loading, setLoading] = useState(true);

  // Cargar datos mock
  useEffect(() => {
    // TODO: Reemplazar con integración real a Moodle API
    const mockAssignments: Assignment[] = [
      {
        id: '1',
        title: 'Diseño de Arquitectura Microservicios',
        course_name: 'Arquitectura de Software',
        course_code: 'ISI501',
        description: 'Diseñar una arquitectura de microservicios para un sistema de e-commerce',
        due_date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(), // En 2 días
        status: 'pending',
        moodle_url: 'https://moodle.example.edu/mod/assign/view.php?id=1',
      },
      {
        id: '2',
        title: 'Implementación de API REST',
        course_name: 'Desarrollo Web Avanzado',
        course_code: 'ISI504',
        description: 'Desarrollar una API REST con autenticación JWT',
        due_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(), // En 5 días
        status: 'pending',
        moodle_url: 'https://moodle.example.edu/mod/assign/view.php?id=2',
      },
      {
        id: '3',
        title: 'Normalización de Base de Datos',
        course_name: 'Bases de Datos Avanzadas',
        course_code: 'ISI502',
        description: 'Normalizar un modelo de base de datos hasta 3FN',
        due_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // Hace 2 días (vencida)
        status: 'overdue',
        moodle_url: 'https://moodle.example.edu/mod/assign/view.php?id=3',
      },
      {
        id: '4',
        title: 'Diagrama de Clases UML',
        course_name: 'Arquitectura de Software',
        course_code: 'ISI501',
        description: 'Crear diagrama de clases para sistema de gestión académica',
        due_date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        submitted_date: new Date(Date.now() - 11 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'graded',
        grade: 18,
        max_grade: 20,
        feedback: 'Excelente trabajo. Diagrama claro y bien estructurado.',
        moodle_url: 'https://moodle.example.edu/mod/assign/view.php?id=4',
      },
      {
        id: '5',
        title: 'Consultas SQL Avanzadas',
        course_name: 'Bases de Datos Avanzadas',
        course_code: 'ISI502',
        description: 'Resolver 10 consultas SQL con subconsultas y joins',
        due_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        submitted_date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'submitted',
        moodle_url: 'https://moodle.example.edu/mod/assign/view.php?id=5',
      },
      {
        id: '6',
        title: 'Componentes React con TypeScript',
        course_name: 'Desarrollo Web Avanzado',
        course_code: 'ISI504',
        description: 'Crear componentes reutilizables con TypeScript y Props',
        due_date: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(), // Mañana (urgente)
        status: 'pending',
        moodle_url: 'https://moodle.example.edu/mod/assign/view.php?id=6',
      },
    ];

    // TODO: Reemplazar con integración real a Microsoft Teams/Graph API
    const mockTeamsClasses: TeamsClass[] = [
      {
        id: 't1',
        course_name: 'Arquitectura de Software',
        course_code: 'ISI501',
        title: 'Patrones de Diseño - Parte 2',
        date_time: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), // En 2 horas
        duration_minutes: 120,
        teams_url: 'https://teams.microsoft.com/l/meetup-join/example1',
        type: 'class',
      },
      {
        id: 't2',
        course_name: 'Bases de Datos Avanzadas',
        course_code: 'ISI502',
        title: 'Tutoría - Consultas Complejas',
        date_time: new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString(), // En 5 horas
        duration_minutes: 60,
        teams_url: 'https://teams.microsoft.com/l/meetup-join/example2',
        type: 'meeting',
      },
      {
        id: 't3',
        course_name: 'Desarrollo Web Avanzado',
        course_code: 'ISI504',
        title: 'Clase Virtual - React Hooks',
        date_time: new Date(Date.now() + 26 * 60 * 60 * 1000).toISOString(), // Mañana
        duration_minutes: 120,
        teams_url: 'https://teams.microsoft.com/l/meetup-join/example3',
        type: 'class',
      },
    ];

    setTimeout(() => {
      setAssignments(mockAssignments);
      setTeamsClasses(mockTeamsClasses);
      setLoading(false);
    }, 500);
  }, []);

  // Obtener lista de cursos únicos para el filtro
  const courses = useMemo(() => {
    const uniqueCourses = Array.from(
      new Set(assignments.map((a) => `${a.course_code}|${a.course_name}`))
    );
    return uniqueCourses.map((c) => {
      const [code, name] = c.split('|');
      return { code, name };
    });
  }, [assignments]);

  // Calcular estadísticas
  const stats = useMemo(() => {
    const pending = assignments.filter((a) => a.status === 'pending').length;
    const overdue = assignments.filter((a) => a.status === 'overdue').length;
    const urgent = assignments.filter((a) => {
      if (a.status !== 'pending') return false;
      const hoursUntilDue = differenceInHours(new Date(a.due_date), new Date());
      return hoursUntilDue <= 48;
    }).length;

    return { pending, overdue, urgent };
  }, [assignments]);

  // Filtrar tareas
  const filteredAssignments = useMemo(() => {
    return assignments.filter((assignment) => {
      const matchesSearch =
        assignment.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        assignment.course_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        assignment.description.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === 'all' || assignment.status === statusFilter;

      const matchesCourse =
        courseFilter === 'all' || assignment.course_code === courseFilter;

      return matchesSearch && matchesStatus && matchesCourse;
    });
  }, [assignments, searchTerm, statusFilter, courseFilter]);

  // Próximas clases de Teams (próximas 24 horas)
  const upcomingTeamsClasses = useMemo(() => {
    return teamsClasses
      .filter((tc) => {
        const classTime = new Date(tc.date_time);
        const hoursUntil = differenceInHours(classTime, new Date());
        return hoursUntil >= 0 && hoursUntil <= 24;
      })
      .sort((a, b) => new Date(a.date_time).getTime() - new Date(b.date_time).getTime());
  }, [teamsClasses]);

  // Funciones helper
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'graded':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'submitted':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'pending':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'overdue':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'graded':
        return 'Calificada';
      case 'submitted':
        return 'Entregada';
      case 'pending':
        return 'Pendiente';
      case 'overdue':
        return 'Vencida';
      default:
        return status;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'graded':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'submitted':
        return <Clock className="w-4 h-4 text-blue-600" />;
      case 'pending':
        return <FileText className="w-4 h-4 text-yellow-600" />;
      case 'overdue':
        return <AlertTriangle className="w-4 h-4 text-red-600" />;
      default:
        return null;
    }
  };

  const getPriorityBadge = (assignment: Assignment) => {
    if (assignment.status !== 'pending') return null;

    const hoursUntilDue = differenceInHours(new Date(assignment.due_date), new Date());

    if (hoursUntilDue <= 24) {
      return (
        <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-700 rounded-full">
          Urgente
        </span>
      );
    } else if (hoursUntilDue <= 48) {
      return (
        <span className="px-2 py-1 text-xs font-medium bg-orange-100 text-orange-700 rounded-full">
          Próximo a vencer
        </span>
      );
    }
    return null;
  };

  const formatDueDate = (dateString: string) => {
    const date = new Date(dateString);
    if (isToday(date)) return 'Hoy';
    if (isTomorrow(date)) return 'Mañana';
    return format(date, "d 'de' MMMM, yyyy", { locale: es });
  };

  const formatTeamsTime = (dateString: string) => {
    const date = new Date(dateString);
    const hoursUntil = differenceInHours(date, new Date());

    if (hoursUntil < 1) {
      return 'Ahora';
    } else if (hoursUntil < 24) {
      return `En ${hoursUntil} hora${hoursUntil > 1 ? 's' : ''}`;
    } else {
      return format(date, "d 'de' MMMM, HH:mm", { locale: es });
    }
  };

  const handleOpenMoodle = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleJoinTeams = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Cargando tareas...</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Tareas y Clases Virtuales</h1>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-yellow-100 rounded-full">
              <FileText className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Tareas Pendientes</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-red-100 rounded-full">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Urgentes</p>
              <p className="text-2xl font-bold text-red-600">{stats.urgent}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-orange-100 rounded-full">
              <XCircle className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Vencidas</p>
              <p className="text-2xl font-bold text-orange-600">{stats.overdue}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Próximas Clases de Teams */}
      {upcomingTeamsClasses.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Video className="w-5 h-5 text-[#22BCB9]" />
            <h3 className="text-lg font-semibold text-gray-900">Próximas Clases Virtuales</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {upcomingTeamsClasses.map((teamsClass) => (
              <div
                key={teamsClass.id}
                className="border border-gray-200 bg-gradient-to-br from-blue-50 to-purple-50 p-4 rounded-lg"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-semibold text-gray-900 text-sm">{teamsClass.title}</h4>
                    <p className="text-xs text-gray-600 mt-1">{teamsClass.course_name}</p>
                  </div>
                  <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                    {teamsClass.type === 'class' ? 'Clase' : 'Reunión'}
                  </span>
                </div>
                <div className="space-y-2 text-sm text-gray-600 mb-3">
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4" />
                    <span>{formatTeamsTime(teamsClass.date_time)}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4" />
                    <span>{teamsClass.duration_minutes} minutos</span>
                  </div>
                </div>
                <button
                  onClick={() => handleJoinTeams(teamsClass.teams_url)}
                  className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-[#464EB8] text-white rounded-lg hover:bg-[#3d45a3] transition-colors duration-200"
                >
                  <Video className="w-4 h-4" />
                  <span>Unirse a Teams</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar tareas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          <div className="flex gap-4">
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none bg-white"
              >
                <option value="all">Todos los cursos</option>
                {courses.map((course) => (
                  <option key={course.code} value={course.code}>
                    {course.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none bg-white"
              >
                <option value="all">Todos los estados</option>
                <option value="pending">Pendiente</option>
                <option value="submitted">Entregada</option>
                <option value="graded">Calificada</option>
                <option value="overdue">Vencida</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Assignments List */}
      <div className="space-y-4">
        {filteredAssignments.map((assignment) => (
          <div
            key={assignment.id}
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200"
          >
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h3 className="text-lg font-semibold text-gray-900">{assignment.title}</h3>
                      {getPriorityBadge(assignment)}
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <BookOpen className="w-4 h-4" />
                      <span className="font-medium">{assignment.course_name}</span>
                      <span className="text-gray-400">•</span>
                      <span className="text-gray-500">{assignment.course_code}</span>
                    </div>
                  </div>
                </div>

                <p className="text-sm text-gray-600 mb-3">{assignment.description}</p>

                <div className="flex flex-wrap items-center gap-4 text-sm">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className={`font-medium ${isPast(new Date(assignment.due_date)) && assignment.status === 'pending' ? 'text-red-600' : 'text-gray-700'}`}>
                      Entrega: {formatDueDate(assignment.due_date)}
                    </span>
                  </div>

                  <div className="flex items-center space-x-2">
                    {getStatusIcon(assignment.status)}
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(assignment.status)}`}>
                      {getStatusText(assignment.status)}
                    </span>
                  </div>

                  {assignment.status === 'graded' && assignment.grade !== undefined && (
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-green-600">
                        Nota: {assignment.grade}/{assignment.max_grade}
                      </span>
                    </div>
                  )}
                </div>

                {assignment.feedback && (
                  <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm text-green-800">
                      <span className="font-medium">Retroalimentación:</span> {assignment.feedback}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex lg:flex-col gap-2">
                <button
                  onClick={() => handleOpenMoodle(assignment.moodle_url)}
                  className="flex items-center justify-center space-x-2 px-4 py-2 bg-[#FF6F00] text-white rounded-lg hover:bg-[#E65100] transition-colors duration-200 whitespace-nowrap"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Ir a Moodle</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredAssignments.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <FileText className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No se encontraron tareas</h3>
          <p className="mt-1 text-sm text-gray-500">
            {searchTerm || statusFilter !== 'all' || courseFilter !== 'all'
              ? 'Intenta ajustar los filtros de búsqueda.'
              : 'No tienes tareas registradas en este momento.'}
          </p>
        </div>
      )}

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <ExternalLink className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="font-medium text-blue-900">Acceso a Plataformas Externas</h4>
            <p className="text-sm text-blue-700 mt-1">
              Las tareas se entregan en <span className="font-medium">Moodle</span> y las clases
              virtuales se realizan por <span className="font-medium">Microsoft Teams</span>. Usa
              los botones para acceder directamente a cada plataforma.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Tareas;
