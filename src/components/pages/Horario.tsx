import { useState, useEffect, useMemo } from 'react';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import type { View } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay, addDays, addWeeks, isSameDay, isAfter, isBefore, startOfDay } from 'date-fns';
import { es } from 'date-fns/locale';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { Clock, MapPin, User as UserIcon, Calendar as CalendarIcon, Bell } from 'lucide-react';
// import { useAuth } from '../../hooks/useAuth';

// Configurar localización en español
const locales = {
  'es': es,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

// Tipos
interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  type: 'class' | 'event' | 'exam';
  location?: string;
  professor?: string;
  description?: string;
  color?: string;
}

interface ClassSchedule {
  id: string;
  course_name: string;
  course_code: string;
  professor: string;
  location: string;
  day: number; // 0=Domingo, 1=Lunes, ..., 6=Sábado
  start_time: string; // "08:00"
  end_time: string; // "10:00"
  color: string;
}

function Horario() {
  // const { user } = useAuth();
  const [view, setView] = useState<View>('week');
  const [date, setDate] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);

  // Horario de clases recurrentes (mock data)
  const classSchedule: ClassSchedule[] = [
    {
      id: '1',
      course_name: 'Arquitectura de Software',
      course_code: 'ISI501',
      professor: 'Dr. Juan Pérez',
      location: 'Aula 301',
      day: 1, // Lunes
      start_time: '08:00',
      end_time: '10:00',
      color: '#3B82F6', // blue
    },
    {
      id: '2',
      course_name: 'Arquitectura de Software',
      course_code: 'ISI501',
      professor: 'Dr. Juan Pérez',
      location: 'Aula 301',
      day: 3, // Miércoles
      start_time: '08:00',
      end_time: '10:00',
      color: '#3B82F6',
    },
    {
      id: '3',
      course_name: 'Bases de Datos Avanzadas',
      course_code: 'ISI502',
      professor: 'Dra. María García',
      location: 'Lab 201',
      day: 2, // Martes
      start_time: '10:00',
      end_time: '12:00',
      color: '#10B981', // green
    },
    {
      id: '4',
      course_name: 'Bases de Datos Avanzadas',
      course_code: 'ISI502',
      professor: 'Dra. María García',
      location: 'Lab 201',
      day: 4, // Jueves
      start_time: '10:00',
      end_time: '12:00',
      color: '#10B981',
    },
    {
      id: '5',
      course_name: 'Desarrollo Web Avanzado',
      course_code: 'ISI504',
      professor: 'Ing. Carlos López',
      location: 'Lab 305',
      day: 1, // Lunes
      start_time: '14:00',
      end_time: '16:00',
      color: '#8B5CF6', // purple
    },
    {
      id: '6',
      course_name: 'Desarrollo Web Avanzado',
      course_code: 'ISI504',
      professor: 'Ing. Carlos López',
      location: 'Lab 305',
      day: 5, // Viernes
      start_time: '14:00',
      end_time: '16:00',
      color: '#8B5CF6',
    },
  ];

  // Eventos especiales (mock data)
  const specialEvents: Omit<CalendarEvent, 'start' | 'end'>[] = [
    {
      id: 'e1',
      title: 'Examen Parcial - Arquitectura de Software',
      type: 'exam',
      location: 'Aula 301',
      professor: 'Dr. Juan Pérez',
      description: 'Examen parcial del primer bimestre',
      color: '#EF4444', // red
    },
    {
      id: 'e2',
      title: 'Seminario de Inteligencia Artificial',
      type: 'event',
      location: 'Auditorio Principal',
      description: 'Conferencia sobre las últimas tendencias en IA',
      color: '#F59E0B', // amber
    },
    {
      id: 'e3',
      title: 'Entrega de Proyecto Final - Bases de Datos',
      type: 'event',
      location: 'Virtual',
      professor: 'Dra. María García',
      description: 'Fecha límite para entregar el proyecto final',
      color: '#F59E0B',
    },
  ];

  // Generar eventos del calendario
  useEffect(() => {
    const generatedEvents: CalendarEvent[] = [];
    const today = startOfDay(new Date());
    const weeksToGenerate = 8; // Generar 8 semanas de clases

    // Generar clases recurrentes
    for (let week = 0; week < weeksToGenerate; week++) {
      classSchedule.forEach((classItem) => {
        const classDate = addWeeks(addDays(startOfWeek(today, { weekStartsOn: 0 }), classItem.day), week);

        const [startHour, startMinute] = classItem.start_time.split(':').map(Number);
        const [endHour, endMinute] = classItem.end_time.split(':').map(Number);

        const startDateTime = new Date(classDate);
        startDateTime.setHours(startHour, startMinute, 0);

        const endDateTime = new Date(classDate);
        endDateTime.setHours(endHour, endMinute, 0);

        generatedEvents.push({
          id: `${classItem.id}-week${week}`,
          title: classItem.course_name,
          start: startDateTime,
          end: endDateTime,
          type: 'class',
          location: classItem.location,
          professor: classItem.professor,
          color: classItem.color,
        });
      });
    }

    // Agregar eventos especiales
    // Examen en 3 días
    const examDate = addDays(today, 3);
    examDate.setHours(8, 0, 0);
    const examEndDate = new Date(examDate);
    examEndDate.setHours(10, 0, 0);
    generatedEvents.push({
      ...specialEvents[0],
      start: examDate,
      end: examEndDate,
    } as CalendarEvent);

    // Seminario en 5 días
    const seminarDate = addDays(today, 5);
    seminarDate.setHours(16, 0, 0);
    const seminarEndDate = new Date(seminarDate);
    seminarEndDate.setHours(18, 0, 0);
    generatedEvents.push({
      ...specialEvents[1],
      start: seminarDate,
      end: seminarEndDate,
    } as CalendarEvent);

    // Entrega de proyecto en 10 días
    const projectDate = addDays(today, 10);
    projectDate.setHours(23, 59, 0);
    generatedEvents.push({
      ...specialEvents[2],
      start: projectDate,
      end: projectDate,
    } as CalendarEvent);

    setEvents(generatedEvents);
  }, []);

  // Obtener próximos eventos (próximos 7 días)
  const upcomingEvents = useMemo(() => {
    const today = startOfDay(new Date());
    const nextWeek = addDays(today, 7);

    return events
      .filter((event) => {
        const eventDate = startOfDay(event.start);
        return (
          event.type !== 'class' &&
          (isSameDay(eventDate, today) || (isAfter(eventDate, today) && isBefore(eventDate, nextWeek)))
        );
      })
      .sort((a, b) => a.start.getTime() - b.start.getTime())
      .slice(0, 5);
  }, [events]);

  // Estilo personalizado para eventos
  const eventStyleGetter = (event: CalendarEvent) => {
    const style: React.CSSProperties = {
      backgroundColor: event.color || '#3B82F6',
      borderRadius: '4px',
      opacity: 0.9,
      color: 'white',
      border: '0px',
      display: 'block',
      fontSize: '0.85rem',
      padding: '2px 5px',
    };
    return { style };
  };

  // Componente personalizado para el evento
  const EventComponent = ({ event }: { event: CalendarEvent }) => (
    <div className="text-xs">
      <div className="font-medium truncate">{event.title}</div>
      {event.location && (
        <div className="truncate opacity-90">{event.location}</div>
      )}
    </div>
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Horario de Clases</h1>
      </div>

      {/* Próximos Eventos */}
      {upcomingEvents.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Bell className="w-5 h-5 text-[#22BCB9]" />
            <h3 className="text-lg font-semibold text-gray-900">Próximos Eventos</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {upcomingEvents.map((event) => (
              <div
                key={event.id}
                className="border-l-4 bg-gray-50 p-4 rounded-r-lg"
                style={{ borderLeftColor: event.color }}
              >
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-gray-900 text-sm">{event.title}</h4>
                  <span
                    className="px-2 py-1 rounded-full text-xs font-medium text-white"
                    style={{ backgroundColor: event.color }}
                  >
                    {event.type === 'exam' ? 'Examen' : 'Evento'}
                  </span>
                </div>
                <div className="space-y-1 text-sm text-gray-600">
                  <div className="flex items-center space-x-2">
                    <CalendarIcon className="w-4 h-4" />
                    <span>
                      {format(event.start, "d 'de' MMMM, yyyy", { locale: es })}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4" />
                    <span>{format(event.start, 'HH:mm', { locale: es })}</span>
                  </div>
                  {event.location && (
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-4 h-4" />
                      <span>{event.location}</span>
                    </div>
                  )}
                  {event.professor && (
                    <div className="flex items-center space-x-2">
                      <UserIcon className="w-4 h-4" />
                      <span>{event.professor}</span>
                    </div>
                  )}
                </div>
                {event.description && (
                  <p className="mt-2 text-xs text-gray-500">{event.description}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Calendario */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-blue-500 rounded"></div>
              <span className="text-sm text-gray-600">Clases</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-red-500 rounded"></div>
              <span className="text-sm text-gray-600">Exámenes</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-amber-500 rounded"></div>
              <span className="text-sm text-gray-600">Eventos</span>
            </div>
          </div>
        </div>

        <div style={{ height: '700px' }}>
          <Calendar
            localizer={localizer}
            events={events}
            startAccessor="start"
            endAccessor="end"
            view={view}
            onView={setView}
            date={date}
            onNavigate={setDate}
            eventPropGetter={eventStyleGetter}
            components={{
              event: EventComponent,
            }}
            messages={{
              today: 'Hoy',
              previous: 'Anterior',
              next: 'Siguiente',
              month: 'Mes',
              week: 'Semana',
              day: 'Día',
              agenda: 'Agenda',
              date: 'Fecha',
              time: 'Hora',
              event: 'Evento',
              noEventsInRange: 'No hay eventos en este rango',
              showMore: (total: number) => `+ Ver más (${total})`,
            }}
            culture="es"
            min={new Date(2024, 0, 1, 7, 0, 0)} // 7:00 AM
            max={new Date(2024, 0, 1, 22, 0, 0)} // 10:00 PM
          />
        </div>
      </div>

      {/* Leyenda adicional */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <CalendarIcon className="w-5 h-5 text-blue-600 mt-0.5" />
          <div>
            <h4 className="font-medium text-blue-900">Vista del Calendario</h4>
            <p className="text-sm text-blue-700 mt-1">
              Usa los botones de navegación para cambiar entre vista de mes, semana o día.
              Haz clic en un evento para ver más detalles.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Horario;
