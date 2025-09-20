import React from 'react';
import styled from 'styled-components/native';
import { appointmentService } from '../../services/appointmentService';
import { AppointmentStatus } from '../../types/Appointment';

interface StatusBadgeProps {
  status: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => (
  <Badge status={status}>
    <StatusText status={status}>
      {appointmentService.getStatusText(status)}
    </StatusText>
  </Badge>
);

const Badge = styled.View<AppointmentStatus>`
  background-color: ${props => appointmentService.getStatusColor(props.status) + '20'};
  padding: 4px 8px;
  border-radius: 4px;
  align-self: flex-start;
  margin-top: 8px;
`;

const StatusText = styled.Text<AppointmentStatus>`
  color: ${props => appointmentService.getStatusColor(props.status)};
  font-size: 12px;
  font-weight: 500;
`;
