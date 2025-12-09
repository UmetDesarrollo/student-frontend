import { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, GraduationCap, Calendar, Edit3, Save, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

// Tipos
interface StudentProfile {
  id: string;
  full_name: string;
  student_id: string;
  email: string;
  phone?: string;
  address?: string;
  program_name: string;
  program_type: 'pregrado' | 'postgrado' | 'maestria' | 'doctorado';
  enrollment_date: string;
  semester: number;
  status: 'active' | 'inactive' | 'graduated' | 'suspended';
}

interface FormData {
  phone: string;
  address: string;
}

function Perfil() {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [formData, setFormData] = useState<FormData>({
    phone: '',
    address: '',
  });
  const [loading, setLoading] = useState(true);

  // Cargar datos del perfil
  useEffect(() => {
    // TODO: Reemplazar con llamada real al backend
    const mockStudent: StudentProfile = {
      id: user?.id || '1',
      full_name: user?.nombre && user?.apellidos
        ? `${user.nombre} ${user.apellidos}`
        : 'Juan Carlos Pérez García',
      student_id: user?.codigo || '2020-123456',
      email: user?.email || 'juan.perez@universidad.edu',
      phone: '+51 987 654 321',
      address: 'Av. Principal 123, Lima, Perú',
      program_name: 'Ingeniería de Sistemas e Informática',
      program_type: 'pregrado',
      enrollment_date: '2020-03-15T00:00:00Z',
      semester: 8,
      status: 'active',
    };

    setTimeout(() => {
      setStudent(mockStudent);
      setFormData({
        phone: mockStudent.phone || '',
        address: mockStudent.address || '',
      });
      setLoading(false);
    }, 500);
  }, [user]);

  const handleSave = async () => {
    // TODO: Reemplazar con llamada real al backend
    console.log('Guardando cambios:', formData);

    if (student) {
      setStudent({
        ...student,
        phone: formData.phone,
        address: formData.address,
      });
    }

    setIsEditing(false);
  };

  const handleCancel = () => {
    // Restaurar datos originales
    if (student) {
      setFormData({
        phone: student.phone || '',
        address: student.address || '',
      });
    }
    setIsEditing(false);
  };

  const getProgramColor = () => {
    if (!student) return 'blue';

    switch (student.program_type) {
      case 'pregrado':
        return 'blue';
      case 'postgrado':
        return 'purple';
      case 'maestria':
        return 'indigo';
      case 'doctorado':
        return 'violet';
      default:
        return 'blue';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Cargando perfil...</div>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">No se pudo cargar el perfil</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Mi Perfil</h1>
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
          >
            <Edit3 className="w-4 h-4" />
            <span>Editar</span>
          </button>
        ) : (
          <div className="flex space-x-2">
            <button
              onClick={handleSave}
              className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200"
            >
              <Save className="w-4 h-4" />
              <span>Guardar</span>
            </button>
            <button
              onClick={handleCancel}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors duration-200"
            >
              <X className="w-4 h-4" />
              <span>Cancelar</span>
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="text-center">
              <div className={`w-24 h-24 mx-auto bg-${getProgramColor()}-100 rounded-full flex items-center justify-center mb-4`}>
                <User className={`w-12 h-12 text-${getProgramColor()}-600`} />
              </div>
              <h2 className="text-xl font-bold text-gray-900">{student.full_name}</h2>
              <p className="text-gray-600">{student.student_id}</p>
              <div className={`inline-block px-3 py-1 bg-${getProgramColor()}-100 text-${getProgramColor()}-800 rounded-full text-sm font-medium mt-2 capitalize`}>
                {student.program_type}
              </div>
            </div>
          </div>
        </div>

        {/* Information Details */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Información Personal</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <Mail className="w-5 h-5 text-gray-400 mt-1" />
                  <div>
                    <label className="text-sm font-medium text-gray-700">Correo Electrónico</label>
                    <p className="text-gray-900">{student.email}</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Phone className="w-5 h-5 text-gray-400 mt-1" />
                  <div className="w-full">
                    <label className="text-sm font-medium text-gray-700">Teléfono</label>
                    {isEditing ? (
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Número de teléfono"
                      />
                    ) : (
                      <p className="text-gray-900">{student.phone || 'No registrado'}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <MapPin className="w-5 h-5 text-gray-400 mt-1" />
                  <div className="w-full">
                    <label className="text-sm font-medium text-gray-700">Dirección</label>
                    {isEditing ? (
                      <textarea
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        rows={2}
                        className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Dirección de residencia"
                      />
                    ) : (
                      <p className="text-gray-900">{student.address || 'No registrada'}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <GraduationCap className="w-5 h-5 text-gray-400 mt-1" />
                  <div>
                    <label className="text-sm font-medium text-gray-700">Programa Académico</label>
                    <p className="text-gray-900">{student.program_name}</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Calendar className="w-5 h-5 text-gray-400 mt-1" />
                  <div>
                    <label className="text-sm font-medium text-gray-700">Fecha de Ingreso</label>
                    <p className="text-gray-900">
                      {student.enrollment_date ?
                        new Date(student.enrollment_date).toLocaleDateString('es-ES', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        }) : 'No disponible'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Calendar className="w-5 h-5 text-gray-400 mt-1" />
                  <div>
                    <label className="text-sm font-medium text-gray-700">Semestre Actual</label>
                    <p className="text-gray-900">{student.semester}° Semestre</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Academic Status */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Estado Académico</h3>
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Estado del Estudiante</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                student.status === 'active' ? 'bg-green-100 text-green-800' :
                student.status === 'graduated' ? 'bg-blue-100 text-blue-800' :
                'bg-gray-100 text-gray-800'
              } capitalize`}>
                {student.status === 'active' ? 'Activo' :
                 student.status === 'graduated' ? 'Graduado' :
                 student.status === 'inactive' ? 'Inactivo' : 'Suspendido'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Perfil;
