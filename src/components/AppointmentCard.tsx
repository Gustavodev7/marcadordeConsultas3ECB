import React from 'react';
import styled from 'styled-components/native';
import { TouchableOpacity } from 'react-native';
import { Icon } from 'react-native-elements';
import theme from '../styles/theme';
import { Appointment } from '../types/appointments';
import { Doctor } from '../types/Doctor';

type Props = {
  appointment: Appointment;
  doctor?: Doctor;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
};

interface StatusProps {
  status: string;
}

const AppointmentCard: React.FC<Props> = ({ appointment, doctor, onEdit, onDelete }) => {
  const doctorImage = doctor?.image ?? 'https://via.placeholder.com/100';
  const doctorName = doctor?.name ?? 'Médico não encontrado';
  const doctorSpecialty = doctor?.specialty ?? 'Especialidade não encontrada';
  const formattedDate = appointment.date ? new Date(appointment.date).toLocaleDateString() : '';

  return (
    <Card>
      <DoctorImage source={{ uri: doctorImage }} />
      <InfoContainer>
        <DoctorName>{doctorName}</DoctorName>
        <DoctorSpecialty>{doctorSpecialty}</DoctorSpecialty>
        <DateTime>
          {formattedDate} {appointment.time ? `- ${appointment.time}` : ''}
        </DateTime>
        {appointment.description ? <Description>{appointment.description}</Description> : null}
        <StatusText status={appointment.status} />
        <ActionButtons>
          <IconButton
            iconName="edit"
            color={theme.colors.primary}
            onPress={() => onEdit(appointment.id)}
          />
          <IconButton
            iconName="delete"
            color={theme.colors.error}
            onPress={() => onDelete(appointment.id)}
          />
        </ActionButtons>
      </InfoContainer>
    </Card>
  );
};

const StatusText: React.FC<{ status: string }> = ({ status }) => (
  <Status status={status}>
    {status === 'pending' ? 'Pendente' : status === 'confirmed' ? 'Confirmado' : status}
  </Status>
);

const IconButton: React.FC<{
  iconName: string;
  color: string;
  onPress: () => void;
}> = ({ iconName, color, onPress }) => (
  <ActionButton onPress={onPress}>
    <Icon name={iconName} type="material" size={20} color={color} />
  </ActionButton>
);

export default AppointmentCard;

const Card = styled.View`
  background-color: ${theme.colors.white};
  border-radius: 8px;
  padding: ${theme.spacing.medium}px;
  margin-bottom: ${theme.spacing.medium}px;
  flex-direction: row;
  align-items: center;
  elevation: 2;
  shadow-color: #000;
  shadow-opacity: 0.1;
  shadow-radius: 4px;
  shadow-offset: 0px 2px;
`;

const DoctorImage = styled.Image`
  width: 60px;
  height: 60px;
  border-radius: 30px;
  margin-right: ${theme.spacing.medium}px;
`;

const InfoContainer = styled.View`
  flex: 1;
`;

const DoctorName = styled.Text`
  font-size: ${theme.typography.subtitle.fontSize}px;
  font-weight: ${theme.typography.subtitle.fontWeight};
  color: ${theme.colors.text};
`;

const DoctorSpecialty = styled.Text`
  font-size: ${theme.typography.body.fontSize}px;
  color: ${theme.colors.text};
  opacity: 0.8;
  margin-bottom: 4px;
`;

const DateTime = styled.Text`
  font-size: ${theme.typography.body.fontSize}px;
  color: ${theme.colors.primary};
  margin-top: 4px;
`;

const Description = styled.Text`
  font-size: ${theme.typography.body.fontSize}px;
  color: ${theme.colors.text};
  opacity: 0.8;
  margin-top: 4px;
`;

const Status = styled.Text<StatusProps>`
  font-size: ${theme.typography.body.fontSize}px;
  color: ${(props) =>
    props.status === 'pending' ? theme.colors.error : theme.colors.success};
  margin-top: 4px;
  font-weight: bold;
`;

const ActionButtons = styled.View`
  flex-direction: row;
  justify-content: flex-end;
  margin-top: ${theme.spacing.small}px;
`;

const ActionButton = styled(TouchableOpacity)`
  padding: ${theme.spacing.small}px;
  margin-left: ${theme.spacing.small}px;
`;