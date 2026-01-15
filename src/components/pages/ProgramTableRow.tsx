import { MapPin, Clock, ChevronRight } from 'lucide-react';
import type { ProgramWithCampus } from '../../types/inscripciones';

interface ProgramTableRowProps {
  program: ProgramWithCampus;
  onClick: () => void;
}

export default function ProgramTableRow({ program, onClick }: ProgramTableRowProps) {
  const formattedPrice = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
  }).format(program.price);

  const installmentPrice = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
  }).format(program.price / program.installments);

  return (
    <div
      onClick={onClick}
      className="bg-white border-b border-gray-200 hover:bg-blue-50 transition-colors cursor-pointer group"
    >
      <div className="px-6 py-4 flex items-center gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-1">
            <h3 className="font-semibold text-gray-900 text-base truncate">
              {program.name}
            </h3>
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${
              program.program_type === 'Pregrado'
                ? 'bg-blue-100 text-blue-700'
                : program.program_type === 'Postgrado'
                ? 'bg-purple-100 text-purple-700'
                : 'bg-green-100 text-green-700'
            }`}>
              {program.program_type}
            </span>
          </div>
          <p className="text-sm text-gray-600 line-clamp-1 mb-2">
            {program.description}
          </p>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              <span>{program.campus?.name}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              <span>{program.duration}</span>
            </div>
            <span className="px-2 py-0.5 bg-gray-100 rounded text-xs">
              {program.modality}
            </span>
          </div>
        </div>

        <div className="text-right min-w-[140px]">
          <p className="text-xs text-gray-500 mb-0.5">Total</p>
          <p className="font-bold text-gray-900 text-lg">{formattedPrice}</p>
          <p className="text-xs text-gray-600">
            {installmentPrice} x {program.installments}
          </p>
        </div>

        <div className="pl-4">
          <button className="flex items-center gap-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors group-hover:shadow-md">
            <span>Ver</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
