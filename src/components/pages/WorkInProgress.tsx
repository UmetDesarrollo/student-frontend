interface WorkInProgressProps {
  title: string;
  icon: string;
  description?: string;
}

function WorkInProgress({ title, icon, description }: WorkInProgressProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <span className="text-8xl mb-6">{icon}</span>
      <h2 className="text-3xl font-bold text-gray-800 mb-4">{title}</h2>
      <div className="bg-brand-50 border border-brand-200 rounded-lg p-6 max-w-md">
        <p className="text-lg text-brand-800 font-semibold mb-2">
          🚧 En desarrollo
        </p>
        <p className="text-gray-600">
          {description || 'Esta sección se encuentra en construcción. Pronto estará disponible.'}
        </p>
      </div>
    </div>
  );
}

export default WorkInProgress;
