import { Routes, Route } from 'react-router-dom';
import {
  MisCursosLayout,
  MisCursosHome,
  OfertaAcademica,
  ProgramaDetalle,
} from './mis-cursos';

/**
 * Router de rutas anidadas para el módulo Mis Cursos
 *
 * Rutas:
 * - /mis-cursos              → MisCursosHome (lista de inscripciones)
 * - /mis-cursos/oferta       → OfertaAcademica (catálogo de programas)
 * - /mis-cursos/oferta/:id   → ProgramaDetalle (detalle del programa)
 */
function MisCursos() {
  return (
    <Routes>
      <Route element={<MisCursosLayout />}>
        <Route index element={<MisCursosHome />} />
        <Route path="oferta" element={<OfertaAcademica />} />
        <Route path="oferta/:programId" element={<ProgramaDetalle />} />
      </Route>
    </Routes>
  );
}

export default MisCursos;
