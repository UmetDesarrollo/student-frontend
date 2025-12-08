import { useState } from 'react';
import { Search } from 'lucide-react';

// Tipos
interface Course {
  id: string;
  code: string;
  name: string;
  credits: number;
  department: string;
}

interface NewEnrollmentViewProps {
  onBack: () => void;
  onSave: (courseId: string, semester: string, year: number) => void;
}

function NewEnrollmentView({ onBack, onSave }: NewEnrollmentViewProps) {
  const [selectedCourse, setSelectedCourse] = useState('');
  const [semester, setSemester] = useState('2024-2');
  const [year, setYear] = useState(2024);
  const [searchTerm, setSearchTerm] = useState('');
  const [availableCourses] = useState<Course[]>([
    { id: '1', code: 'CS301', name: 'Algoritmos Avanzados', credits: 4, department: 'Ciencias de la Computación' },
    { id: '2', code: 'CS302', name: 'Sistemas Operativos', credits: 4, department: 'Ciencias de la Computación' },
    { id: '3', code: 'DB401', name: 'Bases de Datos Avanzadas', credits: 4, department: 'Ciencias de la Computación' },
    { id: '4', code: 'WEB501', name: 'Desarrollo de Aplicaciones Web', credits: 3, department: 'Ingeniería de Software' },
    { id: '5', code: 'MATH301', name: 'Álgebra Lineal', credits: 5, department: 'Matemáticas' },
  ]);

  const filteredCourses = availableCourses.filter(
    (course) =>
      course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedCourse) {
      onSave(selectedCourse, semester, year);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Nueva Inscripción</h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Búsqueda de materia */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Buscar Materia
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por nombre o código..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Lista de materias disponibles */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Seleccionar Materia *
            </label>
            <div className="border border-gray-300 rounded-lg max-h-64 overflow-y-auto">
              {filteredCourses.length === 0 ? (
                <div className="p-4 text-center text-gray-500">
                  No se encontraron materias
                </div>
              ) : (
                filteredCourses.map((course) => (
                  <label
                    key={course.id}
                    className={`flex items-start p-4 cursor-pointer hover:bg-gray-50 border-b border-gray-200 last:border-b-0 ${
                      selectedCourse === course.id ? 'bg-blue-50' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="course"
                      value={course.id}
                      checked={selectedCourse === course.id}
                      onChange={(e) => setSelectedCourse(e.target.value)}
                      className="mt-1 mr-3"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <div className="font-medium text-gray-900">{course.name}</div>
                        <div className="text-sm text-gray-500">{course.credits} créditos</div>
                      </div>
                      <div className="text-sm text-gray-500 mt-1">
                        {course.code} - {course.department}
                      </div>
                    </div>
                  </label>
                ))
              )}
            </div>
          </div>

          {/* Período académico */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Semestre *
              </label>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="2024-1">2024-1</option>
                <option value="2024-2">2024-2</option>
                <option value="2025-1">2025-1</option>
                <option value="2025-2">2025-2</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Año *
              </label>
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value))}
                required
                min="2024"
                max="2030"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Botones */}
          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onBack}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!selectedCourse}
              className="px-6 py-2 bg-[#22BCB9] text-white rounded-lg hover:bg-[#1da8a5] transition-colors duration-200 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Inscribir
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default NewEnrollmentView;
