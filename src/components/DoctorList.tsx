import React from 'react';
import styled from 'styled-components/native';
import { ListItem, Avatar } from 'react-native-elements';
import theme from '../styles/theme';

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  image: string;
}

interface DoctorListProps {
  doctors: Doctor[];
  onSelectDoctor: (doctor: Doctor) => void;
  selectedDoctorId?: string;
  style?: object;
}

const DoctorList: React.FC<DoctorListProps> = ({
  doctors,
  onSelectDoctor,
  selectedDoctorId,
  style,
}) => (
  <Container style={style}>
    {doctors.map((doctor) => (
      <StyledListItem
        key={doctor.id}
        onPress={() => onSelectDoctor(doctor)}
        selected={selectedDoctorId === doctor.id}
      >
        <StyledAvatar
          size="medium"
          rounded
          source={{ uri: doctor.image }}
        />
        <ListItem.Content>
          <DoctorName>{doctor.name}</DoctorName>
          <DoctorSpecialty>{doctor.specialty}</DoctorSpecialty>
        </ListItem.Content>
        <ListItem.Chevron />
      </StyledListItem>
    ))}
  </Container>
);

const Container = styled.View`
  margin-bottom: 15px;
`;

const StyledListItem = styled(ListItem).attrs<{ selected: boolean }>(props => ({
  containerStyle: {
    borderRadius: 8,
    marginVertical: 4,
    backgroundColor: props.selected
      ? theme.colors.primary + '20'
      : theme.colors.background,
    borderWidth: 1,
    borderColor: props.selected
      ? theme.colors.primary
      : theme.colors.border,
  },
}))<{ selected: boolean }>``;

const StyledAvatar = styled(Avatar).attrs({
  containerStyle: {
    backgroundColor: theme.colors.primary,
  },
})``;

const DoctorName = styled(ListItem.Title)`
  font-size: 16px;
  font-weight: bold;
  color: ${theme.colors.text};
`;

const DoctorSpecialty = styled(ListItem.Subtitle)`
  font-size: 14px;
  color: ${theme.colors.text};
  opacity: 0.7;
`;

export default DoctorList;