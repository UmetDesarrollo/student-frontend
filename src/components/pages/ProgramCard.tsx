import { MapPin, Clock, GraduationCap } from 'lucide-react';
import type { ProgramWithCampus } from '../../types/inscripciones';


interface ProgramCardProps {
  program: ProgramWithCampus;
  onClick: () => void;
}

export default function ProgramCard({ program, onClick }: ProgramCardProps) {
  const formattedPrice = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
  }).format(program.price);

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer overflow-hidden border border-gray-100 hover:border-blue-200"
    >
      <div className="h-32 bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center">
        <GraduationCap className="w-12 h-12 text-white opacity-80" />
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-base font-semibold text-gray-900 flex-1 leading-tight">
            {program.name}
          </h3>
          <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${
            program.program_type === 'Pregrado'
              ? 'bg-blue-100 text-blue-700'
              : program.program_type === 'Postgrado'
              ? 'bg-purple-100 text-purple-700'
              : 'bg-green-100 text-green-700'
          }`}>
            {program.program_type}
          </span>
        </div>

        <p className="text-gray-600 text-sm mb-3 line-clamp-2">
          {program.description}
        </p>

        <div className="space-y-1.5 mb-3">
          <div className="flex items-center text-xs text-gray-600">
            <MapPin className="w-3.5 h-3.5 mr-1.5 text-gray-400" />
            <span>{program.campus?.name || 'Campus no disponible'} - {program.modality}</span>
          </div>
          <div className="flex items-center text-xs text-gray-600">
            <Clock className="w-3.5 h-3.5 mr-1.5 text-gray-400" />
            <span>Duración: {program.duration}</span>
          </div>
        </div>

        <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500">Inversión desde</p>
            <p className="text-lg font-bold text-gray-900">{formattedPrice}</p>
          </div>
          <button className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 transition-colors">
            Ver detalles
          </button>
        </div>
      </div>
    </div>
  );
}
