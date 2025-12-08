import WorkInProgress from './WorkInProgress';

function Tareas() {
  return (
    <div className="p-6">
      <WorkInProgress
        title="Tareas"
        icon="✍️"
        description="Gestiona tus tareas pendientes, entrega trabajos y consulta retroalimentación de tus profesores."
      />
    </div>
  );
}

export default Tareas;
