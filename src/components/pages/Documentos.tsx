import { useState, useEffect, useMemo } from 'react';
import {
  Award,
  CreditCard,
  FileText,
  Download,
  Search,
  Filter,
  Calendar,
  CheckCircle,
  Clock,
  AlertCircle,
  XCircle,
} from 'lucide-react';

// Tipos
interface Document {
  id: string;
  name: string;
  type: string;
  category: 'certificado' | 'constancia' | 'boleta' | 'comprobante';
  description: string;
  date: string;
  status: 'disponible' | 'solicitado' | 'procesando' | 'rechazado';
  file_url?: string;
}

function Documentos() {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);

  // Cargar documentos (mock data)
  useEffect(() => {
    // TODO: Reemplazar con llamada real al backend
    const mockDocuments: Document[] = [
      {
        id: '1',
        name: 'Certificado de Estudios 2024-I',
        type: 'PDF',
        category: 'certificado',
        description: 'Certificado oficial de estudios del semestre 2024-I',
        date: '2024-07-15',
        status: 'disponible',
        file_url: 'https://example.com/docs/cert-2024-1.pdf',
      },
      {
        id: '2',
        name: 'Constancia de Matrícula 2024-II',
        type: 'PDF',
        category: 'constancia',
        description: 'Constancia oficial de matrícula vigente',
        date: '2024-08-20',
        status: 'disponible',
        file_url: 'https://example.com/docs/const-matricula.pdf',
      },
      {
        id: '3',
        name: 'Boleta de Notas 2024-I',
        type: 'PDF',
        category: 'boleta',
        description: 'Boleta de calificaciones finales del semestre anterior',
        date: '2024-07-30',
        status: 'disponible',
        file_url: 'https://example.com/docs/boleta-2024-1.pdf',
      },
      {
        id: '4',
        name: 'Comprobante de Pago - Matrícula',
        type: 'PDF',
        category: 'comprobante',
        description: 'Comprobante de pago de matrícula 2024-II',
        date: '2024-08-10',
        status: 'disponible',
        file_url: 'https://example.com/docs/comp-matricula.pdf',
      },
      {
        id: '5',
        name: 'Certificado de Inglés',
        type: 'PDF',
        category: 'certificado',
        description: 'Certificado de nivel de inglés',
        date: '2024-09-01',
        status: 'solicitado',
      },
      {
        id: '6',
        name: 'Constancia de No Adeudo',
        type: 'PDF',
        category: 'constancia',
        description: 'Constancia de no tener deudas pendientes',
        date: '2024-10-05',
        status: 'procesando',
      },
    ];

    setTimeout(() => {
      setDocuments(mockDocuments);
      setLoading(false);
    }, 500);
  }, []);

  // Calcular estadísticas
  const stats = useMemo(() => {
    const disponibles = documents.filter((d) => d.status === 'disponible').length;
    const solicitados = documents.filter((d) => d.status === 'solicitado').length;
    const procesando = documents.filter((d) => d.status === 'procesando').length;

    return { disponibles, solicitados, procesando };
  }, [documents]);

  // Filtrar documentos
  const filteredDocuments = useMemo(() => {
    return documents.filter((document) => {
      const matchesSearch =
        document.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        document.description.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory =
        categoryFilter === 'all' || document.category === categoryFilter;

      const matchesStatus =
        statusFilter === 'all' || document.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [documents, searchTerm, categoryFilter, statusFilter]);

  // Funciones helper
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'disponible':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'solicitado':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'procesando':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'rechazado':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'disponible':
        return 'Disponible';
      case 'solicitado':
        return 'Solicitado';
      case 'procesando':
        return 'Procesando';
      case 'rechazado':
        return 'Rechazado';
      default:
        return status;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'disponible':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'solicitado':
        return <Clock className="w-4 h-4 text-blue-600" />;
      case 'procesando':
        return <AlertCircle className="w-4 h-4 text-yellow-600" />;
      case 'rechazado':
        return <XCircle className="w-4 h-4 text-red-600" />;
      default:
        return null;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'certificado':
        return Award;
      case 'constancia':
        return FileText;
      case 'boleta':
        return Calendar;
      case 'comprobante':
        return CreditCard;
      default:
        return FileText;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'certificado':
        return 'bg-blue-100';
      case 'constancia':
        return 'bg-green-100';
      case 'boleta':
        return 'bg-purple-100';
      case 'comprobante':
        return 'bg-orange-100';
      default:
        return 'bg-gray-100';
    }
  };

  const handleDownload = (document: Document) => {
    if (document.file_url) {
      console.log('Descargando documento:', document.name);
      // TODO: Implementar descarga real
      alert(`Descargando: ${document.name}`);
      // window.open(document.file_url, '_blank');
    }
  };

  const handleRequestDocument = () => {
    console.log('Solicitando nuevo documento');
    // TODO: Implementar modal o formulario de solicitud
    alert('Función de solicitud de documento en desarrollo');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Cargando documentos...</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Documentos y Certificados</h1>
        <button
          onClick={handleRequestDocument}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
        >
          <FileText className="w-4 h-4" />
          <span>Solicitar Documento</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-green-100 rounded-full">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Disponibles</p>
              <p className="text-2xl font-bold text-green-600">{stats.disponibles}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-blue-100 rounded-full">
              <Clock className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Solicitados</p>
              <p className="text-2xl font-bold text-blue-600">{stats.solicitados}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-yellow-100 rounded-full">
              <AlertCircle className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">En Proceso</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.procesando}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Document Categories */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Award className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Certificados</h3>
              <p className="text-xs text-gray-500">Académicos</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <FileText className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Constancias</h3>
              <p className="text-xs text-gray-500">Oficiales</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Calendar className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Boletas</h3>
              <p className="text-xs text-gray-500">Notas</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-orange-100 rounded-lg">
              <CreditCard className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Comprobantes</h3>
              <p className="text-xs text-gray-500">Pagos</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar documentos..."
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
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none bg-white"
              >
                <option value="all">Todas las categorías</option>
                <option value="certificado">Certificados</option>
                <option value="constancia">Constancias</option>
                <option value="boleta">Boletas</option>
                <option value="comprobante">Comprobantes</option>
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
                <option value="disponible">Disponible</option>
                <option value="solicitado">Solicitado</option>
                <option value="procesando">Procesando</option>
                <option value="rechazado">Rechazado</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Documents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDocuments.map((document) => {
          const CategoryIcon = getCategoryIcon(document.category);

          return (
            <div
              key={document.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow duration-200"
            >
              <div className="flex items-start space-x-3">
                <div className={`p-2 ${getCategoryColor(document.category)} rounded-lg flex-shrink-0`}>
                  <CategoryIcon className="w-5 h-5 text-gray-700" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold text-gray-900 truncate">
                    {document.name}
                  </h4>
                  <p className="text-xs text-gray-500 mt-1">{document.type}</p>
                </div>
              </div>

              <p className="text-sm text-gray-600 mt-3 line-clamp-2">
                {document.description}
              </p>

              <div className="flex items-center justify-between mt-4">
                <div className="flex items-center space-x-2">
                  {getStatusIcon(document.status)}
                  <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(document.status)}`}>
                    {getStatusText(document.status)}
                  </span>
                </div>

                {document.status === 'disponible' && (
                  <button
                    onClick={() => handleDownload(document)}
                    className="flex items-center space-x-1 text-blue-600 hover:text-blue-800 transition-colors duration-200"
                  >
                    <Download className="w-4 h-4" />
                    <span className="text-xs font-medium">Descargar</span>
                  </button>
                )}
              </div>

              <div className="flex items-center space-x-2 mt-3 pt-3 border-t border-gray-100">
                <Calendar className="w-3 h-3 text-gray-400" />
                <p className="text-xs text-gray-500">
                  {new Date(document.date).toLocaleDateString('es-ES', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {filteredDocuments.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <FileText className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No se encontraron documentos</h3>
          <p className="mt-1 text-sm text-gray-500">
            {searchTerm || categoryFilter !== 'all' || statusFilter !== 'all'
              ? 'Intenta ajustar los filtros de búsqueda.'
              : 'No tienes documentos registrados en este momento.'}
          </p>
        </div>
      )}

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="font-medium text-blue-900">Información sobre Documentos</h4>
            <p className="text-sm text-blue-700 mt-1">
              Los documentos solicitados pueden tardar de 3 a 5 días hábiles en ser procesados.
              Una vez disponibles, podrás descargarlos desde esta sección.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Documentos;
