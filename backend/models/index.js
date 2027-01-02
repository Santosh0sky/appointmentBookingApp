import sequelize, { ensureDatabase } from '../utils/dbConnection.js';
import User from './User.js';
import Appointment, { APPOINTMENT_STATUSES } from './Appointment.js';

User.hasMany(Appointment, { foreignKey: 'userId', as: 'appointments', onDelete: 'CASCADE' });
Appointment.belongsTo(User, { foreignKey: 'userId', as: 'owner' });

export { sequelize, ensureDatabase, User, Appointment, APPOINTMENT_STATUSES };
