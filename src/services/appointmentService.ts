import AsyncStorage from '@react-native-async-storage/async-storage';
import { Appointment } from '../types/Appointment';
import theme from '../styles/theme';

export const appointmentService = {
  async getAppointments(userId: string): Promise<Appointment[]> {
    try {
      const stored = await AsyncStorage.getItem('@MedicalApp:appointments');
      if (!stored) return [];
      
      const allAppointments: Appointment[] = JSON.parse(stored);
      return allAppointments.filter(apt => apt.patientId === userId);
    } catch (error) {
      console.error('Erro ao carregar consultas:', error);
      return [];
    }
  },

  getStatusColor(status: string): string {
    switch (status) {
      case 'confirmed': return theme.colors.success;
      case 'cancelled': return theme.colors.error;
      default: return theme.colors.warning;
    }
  },

  getStatusText(status: string): string {
    switch (status) {
      case 'confirmed': return 'Confirmada';
      case 'cancelled': return 'Cancelada';
      default: return 'Pendente';
    }
  }
};
