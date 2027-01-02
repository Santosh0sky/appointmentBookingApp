import { DataTypes } from 'sequelize';
import sequelize from '../utils/dbConnection.js';

export const APPOINTMENT_STATUSES = ['scheduled', 'completed', 'cancelled'];

const Appointment = sequelize.define(
  'Appointment',
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
    },
    username: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING(32),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        isEmail: true,
      },
    },
    service: {
      type: DataTypes.STRING(120),
      allowNull: false,
      defaultValue: 'General Consultation',
    },
    appointmentDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    timeSlot: {
      type: DataTypes.STRING(32),
      allowNull: true,
      defaultValue: '10:00 AM',
    },
    status: {
      type: DataTypes.ENUM(...APPOINTMENT_STATUSES),
      allowNull: false,
      defaultValue: 'scheduled',
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: 'appointments',
    timestamps: true,
  },
);

export default Appointment;
