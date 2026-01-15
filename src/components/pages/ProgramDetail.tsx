import { ArrowLeft, MapPin, Clock, DollarSign, GraduationCap, Monitor, Calendar, Building2 } from 'lucide-react';
import type { ProgramWithCampus } from '../../types/inscripciones';

interface ProgramDetailProps {
  program: ProgramWithCampus;
  onBack: () => void;
  onEnroll: (program: ProgramWithCampus) => void;
}

function ProgramDetail({ program, onBack, onEnroll }: ProgramDetailProps) {
  const getModalityColor = (modality: string) => {
    switch (modality) {
      case 'Presencial':
        return 'bg-green-100 text-green-800';
      case 'En línea':
        return 'bg-blue-100 text-blue-800';
      case 'Semipresencial':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getProgramTypeColor = (type: string) => {
    switch (type) {
      case 'Pregrado':
        return 'bg-indigo-100 text-indigo-800';
      case 'Postgrado':
        return 'bg-amber-100 text-amber-800';
      case 'Profesionalización':
        return 'bg-teal-100 text-teal-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header con imagen */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="relative h-48 bg-gradient-to-r from-blue-600 to-blue-800">
          <div className="absolute inset-0 bg-black/20"></div>
          <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
            <div className="flex items-center gap-2 mb-2">
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getProgramTypeColor(program.program_type)} bg-opacity-90`}>
                {program.program_type}
              </span>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getModalityColor(program.modality)} bg-opacity-90`}>
                {program.modality}
              </span>
            </div>
            <h1 className="text-3xl font-bold">{program.name}</h1>
          </div>
        </div>

        {/* Contenido */}
        <div className="p-6">
          {/* Descripción */}
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Descripción del Programa</h2>
            <p className="text-gray-600 leading-relaxed">{program.description}</p>
          </div>

          {/* Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Clock className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Duración</p>
                <p className="font-medium text-gray-900">{program.duration}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
              <div className="p-2 bg-green-100 rounded-lg">
                <DollarSign className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Inversión</p>
                <p className="font-medium text-gray-900">${program.price.toLocaleString()}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Calendar className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Cuotas disponibles</p>
                <p className="font-medium text-gray-900">{program.installments} cuotas</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
              <div className="p-2 bg-indigo-100 rounded-lg">
                <Monitor className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Modalidad</p>
                <p className="font-medium text-gray-900">{program.modality}</p>
              </div>
            </div>
          </div>

          {/* Campus Info */}
          {program.campus && (
            <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Building2 className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{program.campus.name}</h3>
                  <div className="flex items-center gap-1 text-gray-600 mt-1">
                    <MapPin className="w-4 h-4" />
                    <span>{program.campus.address}, {program.campus.city}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Acciones */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-200">
            <button
              onClick={onBack}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Volver a programas</span>
            </button>

            <button
              onClick={() => onEnroll(program)}
              className="flex items-center gap-2 px-6 py-3 bg-[#22BCB9] text-white font-medium rounded-lg hover:bg-[#1da8a5] transition-colors"
            >
              <GraduationCap className="w-5 h-5" />
              <span>Inscribirme en este programa</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProgramDetail;
