import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { alumnosService } from '../services/api';
import type { Carrera } from '../types/carrera';

interface CarreraContextType {
  carreras: Carrera[];
  carreraActual: Carrera | null;
  loading: boolean;
  error: string | null;
  cambiarCarrera: (carreraId: number) => void;
}

const CarreraContext = createContext<CarreraContextType | undefined>(undefined);

interface CarreraProviderProps {
  children: ReactNode;
}

export function CarreraProvider({ children }: CarreraProviderProps) {
  const [carreras, setCarreras] = useState<Carrera[]>([]);
  const [carreraActual, setCarreraActual] = useState<Carrera | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Cargar carreras al montar el componente
  useEffect(() => {
    cargarCarreras();
  }, []);

  const cargarCarreras = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await alumnosService.getCarreras();
      setCarreras(data.carreras);

      // Intentar recuperar la carrera guardada en localStorage
      const carreraGuardadaId = localStorage.getItem('carreraActualId');
      if (carreraGuardadaId && data.carreras.length > 0) {
        const carreraGuardada = data.carreras.find(
          (c) => c.id === parseInt(carreraGuardadaId)
        );
        setCarreraActual(carreraGuardada || data.carreras[0]);
      } else if (data.carreras.length > 0) {
        // Si no hay carrera guardada, usar la primera
        setCarreraActual(data.carreras[0]);
      }
    } catch (err) {
      console.error('Error al cargar carreras:', err);
      setError('No se pudieron cargar las carreras');
    } finally {
      setLoading(false);
    }
  };

  const cambiarCarrera = (carreraId: number) => {
    const carrera = carreras.find((c) => c.id === carreraId);
    if (carrera) {
      setCarreraActual(carrera);
      localStorage.setItem('carreraActualId', carreraId.toString());
    }
  };

  const value = {
    carreras,
    carreraActual,
    loading,
    error,
    cambiarCarrera,
  };

  return (
    <CarreraContext.Provider value={value}>{children}</CarreraContext.Provider>
  );
}

export function useCarrera() {
  const context = useContext(CarreraContext);
  if (context === undefined) {
    throw new Error('useCarrera debe usarse dentro de un CarreraProvider');
  }
  return context;
}
