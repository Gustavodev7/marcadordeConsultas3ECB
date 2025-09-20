import React, { useState, useEffect } from 'react';
import styled from 'styled-components/native';
import { Button, Input, Text } from 'react-native-elements';
import { Platform, View, TouchableOpacity, Alert, TextProps } from 'react-native';
import theme from '../styles/theme';
import { Doctor } from '../types/doctors';
import { Appointment } from '../types/appointments';
import { authApiService } from '../services/authApi';
import { specialtiesApiService, Specialty } from '../services/specialtiesApi';
import { User } from '../types/auth';

type AppointmentFormProps = {
  onSubmit: (appointment: {
    doctorId: string;
    date: Date;
    time: string;
    description: string;
  }) => void;
};

const generateTimeSlots = () => {
  const slots = [];
  for (let hour = 9; hour < 18; hour++) {
    slots.push(`${hour.toString().padStart(2, '0')}:00`);
    slots.push(`${hour.toString().padStart(2, '0')}:30`);
  }
  return slots;
};

const AppointmentForm: React.FC<AppointmentFormProps> = ({ onSubmit }) => {
  const [selectedDoctor, setSelectedDoctor] = useState<string>('');
  const [dateInput, setDateInput] = useState('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [description, setDescription] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('');
  const [doctors, setDoctors] = useState<User[]>([]);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [loading, setLoading] = useState(true);

  const timeSlots = generateTimeSlots();

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (selectedSpecialty) {
      loadDoctorsBySpecialty(selectedSpecialty);
    } else {
      loadAllDoctors();
    }
  }, [selectedSpecialty]);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const [specialtiesData, doctorsData] = await Promise.all([
        specialtiesApiService.getAllSpecialties(),
        authApiService.getAllDoctors(),
      ]);
      setSpecialties(specialtiesData);
      setDoctors(doctorsData);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível carregar os dados. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const loadAllDoctors = async () => {
    try {
      const doctorsData = await authApiService.getAllDoctors();
      setDoctors(doctorsData);
    } catch {}
  };

  const loadDoctorsBySpecialty = async (specialty: string) => {
    try {
      const doctorsData = await authApiService.getDoctorsBySpecialty(specialty);
      setDoctors(doctorsData);
      setSelectedDoctor('');
    } catch {}
  };

  const validateDate = (inputDate: string) => {
    const dateRegex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
    const match = inputDate.match(dateRegex);
    if (!match) return false;
    const [, day, month, year] = match;
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    const today = new Date();
    const maxDate = new Date(new Date().setMonth(new Date().getMonth() + 3));
    return date >= today && date <= maxDate;
  };

  const handleDateChange = (text: string) => {
    const numbers = text.replace(/\D/g, '');
    let formattedDate = '';
    if (numbers.length > 0) {
      if (numbers.length <= 2) {
        formattedDate = numbers;
      } else if (numbers.length <= 4) {
        formattedDate = `${numbers.slice(0, 2)}/${numbers.slice(2)}`;
      } else {
        formattedDate = `${numbers.slice(0, 2)}/${numbers.slice(2, 4)}/${numbers.slice(4, 8)}`;
      }
    }
    setDateInput(formattedDate);
  };

  const handleSubmit = () => {
    if (!selectedDoctor || !selectedTime || !description) {
      alert('Por favor, preencha todos os campos');
      return;
    }
    if (!validateDate(dateInput)) {
      alert('Por favor, insira uma data válida (DD/MM/AAAA)');
      return;
    }
    const [day, month, year] = dateInput.split('/');
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    onSubmit({
      doctorId: selectedDoctor,
      date,
      time: selectedTime,
      description,
    });
  };

  const isTimeSlotAvailable = (time: string) => true;

  if (loading) {
    return (
      <Container>
        <Text>Carregando...</Text>
      </Container>
    );
  }

  return (
    <Container>
      <SectionTitle>Selecione a Especialidade</SectionTitle>
      <SpecialtyList
        specialties={specialties}
        selectedSpecialty={selectedSpecialty}
        onSelect={setSelectedSpecialty}
      />

      <SectionTitle>Selecione o Médico</SectionTitle>
      <DoctorScroll>
        {doctors.map((doctor) => (
          <DoctorCardStyled
            key={doctor.id}
            selected={selectedDoctor === doctor.id}
            onPress={() => setSelectedDoctor(doctor.id)}
          >
            <DoctorImage source={{ uri: doctor.image }} />
            <DoctorInfo>
              <DoctorName>{doctor.name}</DoctorName>
              <DoctorSpecialty>
                {doctor.role === 'doctor' && 'specialty' in doctor
                  ? doctor.specialty
                  : 'Especialidade não informada'}
              </DoctorSpecialty>
            </DoctorInfo>
          </DoctorCardStyled>
        ))}
      </DoctorScroll>

      <SectionTitle>Data e Hora</SectionTitle>
      <Input
        placeholder="Data (DD/MM/AAAA)"
        value={dateInput}
        onChangeText={handleDateChange}
        keyboardType="numeric"
        maxLength={10}
        containerStyle={InputContainer}
        errorMessage={dateInput && !validateDate(dateInput) ? 'Data inválida' : undefined}
      />

      <TimeSlotsContainer>
        <TimeSlotsTitle>Horários Disponíveis:</TimeSlotsTitle>
        <TimeSlotsGrid>
          {timeSlots.map((time) => {
            const isAvailable = isTimeSlotAvailable(time);
            return (
              <TimeSlotButtonStyled
                key={time}
                selected={selectedTime === time}
                disabled={!isAvailable}
                onPress={() => isAvailable && setSelectedTime(time)}
              >
                <TimeSlotTextStyled selected={selectedTime === time} disabled={!isAvailable}>
                  {time}
                </TimeSlotTextStyled>
              </TimeSlotButtonStyled>
            );
          })}
        </TimeSlotsGrid>
      </TimeSlotsContainer>

      <Input
        placeholder="Descrição da consulta"
        value={description}
        onChangeText={setDescription}
        multiline
        numberOfLines={4}
        containerStyle={InputContainer}
      />

      <SubmitButton
        title="Agendar Consulta"
        onPress={handleSubmit}
        buttonStyle={{
          backgroundColor: theme.colors.primary,
          borderRadius: 8,
          padding: 12,
          marginTop: 20,
        }}
      />
    </Container>
  );
};

type SpecialtyListProps = {
  specialties: Specialty[];
  selectedSpecialty: string;
  onSelect: (specialty: string) => void;
};

const SpecialtyList: React.FC<SpecialtyListProps> = ({
  specialties,
  selectedSpecialty,
  onSelect,
}) => (
  <SpecialtyContainer>
    <SpecialtyButtonStyled
      selected={selectedSpecialty === ''}
      onPress={() => onSelect('')}
    >
      <SpecialtyTextStyled selected={selectedSpecialty === ''}>
        Todas as Especialidades
      </SpecialtyTextStyled>
    </SpecialtyButtonStyled>
    {specialties.map((specialty) => (
      <SpecialtyButtonStyled
        key={specialty.id}
        selected={selectedSpecialty === specialty.name}
        onPress={() => onSelect(specialty.name)}
      >
        <SpecialtyTextStyled selected={selectedSpecialty === specialty.name}>
          {specialty.name}
        </SpecialtyTextStyled>
      </SpecialtyButtonStyled>
    ))}
  </SpecialtyContainer>
);

const Container = styled.View`
  padding: ${theme.spacing.medium}px;
`;

const SectionTitle = styled.Text`
  font-size: ${theme.typography.subtitle.fontSize}px;
  font-weight: ${theme.typography.subtitle.fontWeight};
  color: ${theme.colors.text};
  margin-bottom: ${theme.spacing.medium}px;
`;

const DoctorScroll = styled.ScrollView`
  margin-bottom: ${theme.spacing.large}px;
`;

const DoctorCardStyled = styled(TouchableOpacity)<{ selected: boolean }>`
  flex-direction: row;
  align-items: center;
  padding: ${theme.spacing.medium}px;
  background-color: ${(props) => props.selected ? theme.colors.primary : theme.colors.white};
  border-radius: 8px;
  margin-bottom: ${theme.spacing.medium}px;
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

const DoctorInfo = styled.View`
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
`;

const TimeSlotsContainer = styled.View`
  margin-bottom: ${theme.spacing.large}px;
`;

const TimeSlotsTitle = styled.Text`
  font-size: ${theme.typography.body.fontSize}px;
  color: ${theme.colors.text};
  margin-bottom: ${theme.spacing.small}px;
`;

const TimeSlotsGrid = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  gap: ${theme.spacing.small}px;
`;

const TimeSlotButtonStyled = styled(TouchableOpacity)<{ selected: boolean; disabled: boolean }>`
  background-color: ${(props) =>
    props.disabled
      ? theme.colors.background
      : props.selected
      ? theme.colors.primary
      : theme.colors.white};
  padding: ${theme.spacing.small}px ${theme.spacing.medium}px;
  border-radius: 8px;
  border-width: 1px;
  border-color: ${(props) =>
    props.disabled
      ? theme.colors.background
      : props.selected
      ? theme.colors.primary
      : theme.colors.text};
  opacity: ${(props) => (props.disabled ? 0.5 : 1)};
`;

const TimeSlotTextStyled = styled(Text)<{ selected: boolean; disabled: boolean }>`
  font-size: ${theme.typography.body.fontSize}px;
  color: ${(props) =>
    props.disabled
      ? theme.colors.text
      : props.selected
      ? theme.colors.white
      : theme.colors.text};
`;

const InputContainer = {
  marginBottom: theme.spacing.medium,
  backgroundColor: theme.colors.white,
  borderRadius: 8,
  paddingHorizontal: theme.spacing.medium,
};

const SubmitButton = styled(Button)`
  margin-top: ${theme.spacing.large}px;
`;

const SpecialtyContainer = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  gap: ${theme.spacing.small}px;
  margin-bottom: ${theme.spacing.large}px;
`;

const SpecialtyButtonStyled = styled(TouchableOpacity)<{ selected: boolean }>`
  background-color: ${(props) =>
    props.selected ? theme.colors.primary : theme.colors.white};
  padding: ${theme.spacing.small}px ${theme.spacing.medium}px;
  border-radius: 20px;
  border-width: 1px;
  border-color: ${(props) =>
    props.selected ? theme.colors.primary : theme.colors.border};
  margin-bottom: ${theme.spacing.small}px;
`;

const SpecialtyTextStyled = styled(Text)<{ selected: boolean }>`
  font-size: ${theme.typography.body.fontSize}px;
  color: ${(props) =>
    props.selected ? theme.colors.white : theme.colors.text};
  text-align: center;
`;

export default AppointmentForm;