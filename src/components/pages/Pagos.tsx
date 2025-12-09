import { useState, useEffect, useMemo } from 'react';
import {
  CreditCard,
  Search,
  Filter,
  CheckCircle,
  Clock,
  AlertTriangle,
  Download,
  FileText,
  XCircle,
  Calendar,
  DollarSign
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

// Tipos
interface Payment {
  id: string;
  invoice_number: string;
  concept: string;
  description?: string;
  amount: number;
  due_date: string;
  payment_date?: string;
  status: 'pending' | 'paid' | 'overdue' | 'cancelled';
  category: 'matricula' | 'pension' | 'certificado' | 'mora' | 'otro';
  semester?: string;
}

function Pagos() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  // Cargar pagos y prefacturas (mock data)
  useEffect(() => {
    // TODO: Reemplazar con llamada real al backend
    const mockPayments: Payment[] = [
      {
        id: '1',
        invoice_number: 'FAC-2024-001',
        concept: 'Matrícula 2024-II',
        description: 'Pago de matrícula semestre 2024-II',
        amount: 1500000,
        due_date: '2024-08-15',
        payment_date: '2024-08-10',
        status: 'paid',
        category: 'matricula',
        semester: '2024-II',
      },
      {
        id: '2',
        invoice_number: 'FAC-2024-002',
        concept: 'Pensión Septiembre 2024',
        description: 'Pago mensual de pensión',
        amount: 800000,
        due_date: '2024-09-05',
        payment_date: '2024-09-03',
        status: 'paid',
        category: 'pension',
        semester: '2024-II',
      },
      {
        id: '3',
        invoice_number: 'FAC-2024-003',
        concept: 'Pensión Octubre 2024',
        description: 'Pago mensual de pensión',
        amount: 800000,
        due_date: '2024-10-05',
        payment_date: '2024-10-04',
        status: 'paid',
        category: 'pension',
        semester: '2024-II',
      },
      {
        id: '4',
        invoice_number: 'PRE-2024-004',
        concept: 'Pensión Noviembre 2024',
        description: 'Pago mensual de pensión',
        amount: 800000,
        due_date: '2024-11-05',
        status: 'overdue',
        category: 'pension',
        semester: '2024-II',
      },
      {
        id: '5',
        invoice_number: 'PRE-2024-005',
        concept: 'Pensión Diciembre 2024',
        description: 'Pago mensual de pensión',
        amount: 800000,
        due_date: '2024-12-05',
        status: 'pending',
        category: 'pension',
        semester: '2024-II',
      },
      {
        id: '6',
        invoice_number: 'PRE-2024-006',
        concept: 'Mora - Pensión Noviembre',
        description: 'Interés por pago tardío',
        amount: 50000,
        due_date: '2024-11-15',
        status: 'pending',
        category: 'mora',
      },
      {
        id: '7',
        invoice_number: 'FAC-2024-007',
        concept: 'Certificado de Estudios',
        description: 'Emisión de certificado oficial',
        amount: 35000,
        due_date: '2024-11-20',
        payment_date: '2024-11-18',
        status: 'paid',
        category: 'certificado',
      },
    ];

    setTimeout(() => {
      setPayments(mockPayments);
      setLoading(false);
    }, 500);
  }, [user]);

  // Calcular totales
  const totalPending = useMemo(() => {
    return payments
      .filter(p => p.status === 'pending' || p.status === 'overdue')
      .reduce((sum, p) => sum + p.amount, 0);
  }, [payments]);

  const totalPaid = useMemo(() => {
    return payments
      .filter(p => p.status === 'paid')
      .reduce((sum, p) => sum + p.amount, 0);
  }, [payments]);

  // Filtrar pagos
  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      const matchesSearch =
        payment.concept.toLowerCase().includes(searchTerm.toLowerCase()) ||
        payment.invoice_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (payment.description?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);

      const matchesStatus =
        statusFilter === 'all' || payment.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [payments, searchTerm, statusFilter]);

  // Funciones helper
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'pending':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'overdue':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'cancelled':
        return 'bg-gray-50 text-gray-700 border-gray-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'paid':
        return 'Pagado';
      case 'pending':
        return 'Pendiente';
      case 'overdue':
        return 'Vencido';
      case 'cancelled':
        return 'Cancelado';
      default:
        return status;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-blue-600" />;
      case 'overdue':
        return <AlertTriangle className="w-4 h-4 text-red-600" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4 text-gray-600" />;
      default:
        return null;
    }
  };

  const handleDownload = (payment: Payment) => {
    console.log('Descargando factura:', payment.invoice_number);
    // TODO: Implementar descarga real
    alert(`Descargando factura: ${payment.invoice_number}`);
  };

  const handlePay = (payment: Payment) => {
    console.log('Procesando pago:', payment.id);
    // TODO: Implementar pasarela de pago
    alert(`Redirigiendo a pasarela de pago para: ${payment.concept}\nMonto: $${payment.amount.toLocaleString('es-CO')}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Cargando pagos...</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Pagos y Facturas</h1>
        <button
          onClick={() => handlePay(filteredPayments.find(p => p.status === 'pending' || p.status === 'overdue') || payments[0])}
          className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200"
        >
          <CreditCard className="w-4 h-4" />
          <span>Realizar Pago</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-red-100 rounded-full">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Pagos Pendientes</p>
              <p className="text-2xl font-bold text-red-600">
                ${totalPending.toLocaleString('es-CO')}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-green-100 rounded-full">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Total Pagado</p>
              <p className="text-2xl font-bold text-green-600">
                ${totalPaid.toLocaleString('es-CO')}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-blue-100 rounded-full">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Total Facturas</p>
              <p className="text-2xl font-bold text-gray-900">{payments.length}</p>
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
                placeholder="Buscar por concepto o número de factura..."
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
              <option value="pending">Pendiente</option>
              <option value="paid">Pagado</option>
              <option value="overdue">Vencido</option>
              <option value="cancelled">Cancelado</option>
            </select>
          </div>
        </div>
      </div>

      {/* Payments List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Historial de Pagos</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Concepto
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Monto
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Vencimiento
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredPayments.map((payment) => (
                <tr key={payment.id} className="hover:bg-gray-50 transition-colors duration-200">
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{payment.concept}</div>
                      <div className="text-sm text-gray-500">{payment.invoice_number}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      ${payment.amount.toLocaleString('es-CO')}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2 text-sm text-gray-900">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span>{new Date(payment.due_date).toLocaleDateString('es-ES')}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(payment.status)}
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(payment.status)}`}>
                        {getStatusText(payment.status)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      {payment.status === 'paid' ? (
                        <button
                          onClick={() => handleDownload(payment)}
                          className="flex items-center space-x-1 text-blue-600 hover:text-blue-900 transition-colors duration-200"
                        >
                          <Download className="w-4 h-4" />
                          <span>Descargar</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => handlePay(payment)}
                          className="flex items-center space-x-1 px-3 py-1 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors duration-200"
                        >
                          <DollarSign className="w-4 h-4" />
                          <span>Pagar</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredPayments.length === 0 && (
          <div className="text-center py-12">
            <CreditCard className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No se encontraron pagos</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm ? 'Intenta con otros términos de búsqueda.' : 'No tienes registros de pagos.'}
            </p>
          </div>
        )}
      </div>

      {/* Info Box */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="font-medium text-yellow-900">Información Importante</h4>
            <p className="text-sm text-yellow-700 mt-1">
              Los pagos realizados después de la fecha de vencimiento generan intereses moratorios.
              Mantén tus pagos al día para evitar cargos adicionales.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Pagos;
