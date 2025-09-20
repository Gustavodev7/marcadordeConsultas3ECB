/**
 * Tipos relacionados a consultas médicas
 * Este arquivo contém todas as definições de tipos necessárias para o gerenciamento de consultas
 */

/**
 * Representa uma consulta médica no sistema
 * @property id - Identificador único da consulta
 * @property patientId - ID do paciente que está agendando a consulta
 * @property patientName - Nome do paciente que está agendando a consulta
 * @property doctorId - ID do médico que realizará a consulta
 * @property doctorName - Nome do médico que realizará a consulta
 * @property date - Data da consulta no formato YYYY-MM-DD
 * @property time - Horário da consulta no formato HH:mm
 * @property specialty - Especialidade médica da consulta
 * @property status - Status atual da consulta (pendente, confirmada, cancelada)
 */
export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  specialty: string;
  status: AppointmentStatus;
}

/**
 * Tipos possíveis para o status de uma consulta
 */
export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled';