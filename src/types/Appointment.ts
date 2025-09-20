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

export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled';
  status: string;
}
