import React, { useState, useCallback } from 'react';
import { RefreshControl, Alert } from 'react-native';
import { Button } from 'react-native-elements';
import { FontAwesome } from '@expo/vector-icons';
import { HeaderContainer, HeaderTitle } from '../components/Header';
import theme from '../styles/theme';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { useFocusEffect } from '@react-navigation/native';
import { useAppointments } from '../hooks/useAppointments';
import AppointmentCard from '../components/AppointmentCard';
import { Doctor } from '../types/Doctor';
import { Appointment } from '../types/appointments';
import { Container, Content, AppointmentList, EmptyText } from './HomeScreen/styles';
import { mockDoctors } from '../services/mockDoctors';
import { appointmentService } from '../services/appointmentService';

type HomeScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Home'>;
};

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const { appointments, loadAppointments } = useAppointments();
  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let mounted = true;
      const buscar = async () => {
        if (!mounted) return;
        setIsLoading(true);
        setErro(null);
        try {
          await loadAppointments();
        } catch (e) {
          setErro('Erro ao carregar consultas');
        } finally {
          setIsLoading(false);
        }
      };
      buscar();
      return () => {
        mounted = false;
      };
    }, [loadAppointments])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setErro(null);
    try {
      await loadAppointments();
    } catch (e) {
      setErro('Erro ao atualizar consultas');
    } finally {
      setRefreshing(false);
    }
  }, [loadAppointments]);

  const getDoctorInfo = useCallback(
    (doctorId: string): Doctor | undefined =>
      mockDoctors.find((doctor: Doctor) => doctor.id === doctorId),
    []
  );

  const handleEdit = useCallback((id: string) => {
    navigation.navigate('EditAppointment', { appointmentId: id });
  }, [navigation]);

  const handleDelete = useCallback((id: string) => {
    Alert.alert(
      'Confirmar exclusão',
      'Deseja realmente excluir esta consulta?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await appointmentService.deleteAppointment(id);
              await loadAppointments();
            } catch (e) {
              Alert.alert('Erro', 'Não foi possível excluir a consulta');
            }
          },
        },
      ]
    );
  }, [loadAppointments]);

  const renderAppointment = useCallback(
    ({ item }: { item: Appointment }) => (
      <AppointmentCard
        appointment={item}
        doctor={getDoctorInfo(item.doctorId)}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    ),
    [getDoctorInfo, handleEdit, handleDelete]
  );

  return (
    <Container>
      <HeaderContainer>
        <HeaderTitle>Minhas Consultas</HeaderTitle>
      </HeaderContainer>
      <Content>
        <Button
          title="Agendar Nova Consulta"
          icon={
            <FontAwesome
              name="calendar-plus-o"
              size={20}
              color="white"
              style={{ marginRight: 8 }}
            />
          }
          buttonStyle={{
            backgroundColor: theme.colors.primary,
            borderRadius: 8,
            padding: 12,
            marginBottom: theme.spacing.medium,
          }}
          onPress={() => navigation.navigate('CreateAppointment')}
        />
        {erro && <EmptyText style={{ color: 'red' }}>{erro}</EmptyText>}
        <AppointmentList
          data={appointments}
          keyExtractor={item => item.id}
          renderItem={renderAppointment}
          refreshControl={
            <RefreshControl refreshing={refreshing || isLoading} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            !isLoading && !erro ? (
              <EmptyText>Nenhuma consulta agendada</EmptyText>
            ) : null
          }
        />
      </Content>
    </Container>
  );
};

export default HomeScreen;