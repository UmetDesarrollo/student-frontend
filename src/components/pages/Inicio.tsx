import { useState } from 'react';
import { alumnosService } from '../../services/api';

interface User {
  id: string;
  email: string;
  roles?: string[];
}

interface InicioProps {
  user: User;
}

function Inicio({ user }: InicioProps) {
  const [loading, setLoading] = useState(false);
  const [alumnoData, setAlumnoData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGetMyData = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await alumnosService.getMe();
      setAlumnoData(data);
      console.log('Mis datos del alumno-service:', data);
    } catch (err) {
      if (err instanceof Error) {
        if (err.message === 'NO_AUTH') {
          setError('Sesión expirada. Por favor, inicia sesión nuevamente.');
        } else {
          setError(err.message);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-l-brand-500 border-t border-r border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Cursos Activos</p>
              <p className="text-3xl font-bold text-brand-600 mt-1">5</p>
            </div>
            <span className="text-4xl">📚</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-l-brand-400 border-t border-r border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Tareas Pendientes</p>
              <p className="text-3xl font-bold text-brand-600 mt-1">3</p>
            </div>
            <span className="text-4xl">✍️</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-l-brand-300 border-t border-r border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Promedio General</p>
              <p className="text-3xl font-bold text-brand-600 mt-1">8.5</p>
            </div>
            <span className="text-4xl">📊</span>
          </div>
        </div>
      </div>

      {/* User Information Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Información del Usuario</h3>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="font-medium text-gray-700">Email:</span>
            <span className="text-gray-600">{user.email}</span>
          </div>
          {user.roles && user.roles.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="font-medium text-gray-700">Roles:</span>
              <span className="text-gray-600">{user.roles.join(', ')}</span>
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Acciones Rápidas</h3>
        <button
          onClick={handleGetMyData}
          disabled={loading}
          className="w-full md:w-auto px-6 py-3 bg-brand-500 hover:bg-brand-600 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors"
        >
          {loading ? 'Cargando...' : 'Obtener mis datos de Alumno-Service'}
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Alumno Data */}
      {alumnoData && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Datos del Alumno-Service:</h3>
          <pre className="bg-gray-50 p-4 rounded-lg overflow-auto text-sm border border-gray-200">
            {JSON.stringify(alumnoData, null, 2)}
          </pre>
        </div>
      )}

      {/* Info Note */}
      <div className="mt-6 bg-brand-50 border border-brand-200 rounded-lg p-4">
        <p className="text-sm text-brand-800">
          <strong>Nota:</strong> Las cookies httpOnly están funcionando correctamente.
          El token se envía automáticamente con cada petición.
        </p>
      </div>
    </div>
  );
}

export default Inicio;
