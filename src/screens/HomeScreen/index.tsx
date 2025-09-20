import React, { useState, useCallback } from 'react';
import { RefreshControl } from 'react-native';
import { Button } from 'react-native-elements';
import { FontAwesome } from '@expo/vector-icons';
import { HeaderContainer, HeaderTitle } from '../../components/Header';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types/navigation';
import { useFocusEffect } from '@react-navigation/native';
import { useAppointments } from '../../hooks/useAppointments';
import AppointmentCard from '../../components/AppointmentCard';
import { Doctor } from '../../types/Doctor';
import { Appointment } from '../../types/appointments';
import { 
  Container, 
  Content, 
  AppointmentList, 
  EmptyText, 
  buttonStyle,
  iconStyle 
} from './styles';
import { mockDoctors } from '../../services/mockDoctors';

type HomeScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Home'>;
};

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const { appointments, loadAppointments } = useAppointments();
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadAppointments();
    }, [loadAppointments])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadAppointments();
    setRefreshing(false);
  }, [loadAppointments]);

  const getDoctorInfo = useCallback(
    (doctorId: string): Doctor | undefined => 
      mockDoctors.find(doctor => doctor.id === doctorId),
    []
  );

  const handleEdit = useCallback((id: string) => {
    console.log('Editar consulta:', id);
  }, []);

  const handleDelete = useCallback((id: string) => {
    console.log('Excluir consulta:', id);
  }, []);

  const renderAppointment = useCallback(({ item }: { item: Appointment }) => (
    <AppointmentCard
      appointment={item}
      doctor={getDoctorInfo(item.doctorId)}
      onEdit={handleEdit}
      onDelete={handleDelete}
    />
  ), [getDoctorInfo, handleEdit, handleDelete]);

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
              style={iconStyle}
            />
          }
          buttonStyle={buttonStyle}
          onPress={() => navigation.navigate('CreateAppointment')}
        />
        <AppointmentList
          data={appointments}
          keyExtractor={item => item.id}
          renderItem={renderAppointment}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={<EmptyText>Nenhuma consulta agendada</EmptyText>}
        />
      </Content>
    </Container>
  );
};

export default HomeScreen;