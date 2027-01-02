import { Op } from 'sequelize';
import { Appointment, APPOINTMENT_STATUSES } from '../models/index.js';
import { AppError } from '../utils/AppError.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+\d\s()-]{7,20}$/;

function validateAppointmentPayload(body) {
  const username = String(body?.username || '').trim();
  const phone = String(body?.phone || '').trim();
  const email = String(body?.email || '').trim().toLowerCase();
  const service = String(body?.service || 'General Consultation').trim() || 'General Consultation';
  const appointmentDate = body?.appointmentDate ? String(body.appointmentDate).trim() : null;
  const timeSlot = body?.timeSlot ? String(body.timeSlot).trim() : '10:00 AM';
  const status = body?.status ? String(body.status).trim().toLowerCase() : 'scheduled';
  const notes = body?.notes ? String(body.notes).trim() : null;

  if (username.length < 2) {
    throw new AppError('Client name must be at least 2 characters long', 400);
  }
  if (!PHONE_RE.test(phone)) {
    throw new AppError('Please provide a valid phone number', 400);
  }
  if (!EMAIL_RE.test(email)) {
    throw new AppError('Please provide a valid email address', 400);
  }
  if (!APPOINTMENT_STATUSES.includes(status)) {
    throw new AppError(`Status must be one of: ${APPOINTMENT_STATUSES.join(', ')}`, 400);
  }

  return { username, phone, email, service, appointmentDate, timeSlot, status, notes };
}

function buildOwnerScope(user) {
  return user.role === 'admin' ? {} : { userId: user.id };
}

export async function getAppointments(req, res, next) {
  try {
    const search = String(req.query.search || '').trim();
    const status = String(req.query.status || '').trim().toLowerCase();
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
    const offset = (page - 1) * limit;

    const ownerScope = buildOwnerScope(req.user);
    const where = { ...ownerScope };

    if (status && status !== 'all') {
      if (!APPOINTMENT_STATUSES.includes(status)) {
        throw new AppError(`Invalid status filter. Use: ${APPOINTMENT_STATUSES.join(', ')}`, 400);
      }
      where.status = status;
    }

    if (search) {
      where[Op.or] = [
        { username: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { phone: { [Op.like]: `%${search}%` } },
        { service: { [Op.like]: `%${search}%` } },
      ];
    }

    const [{ count, rows }, allCounts] = await Promise.all([
      Appointment.findAndCountAll({
        where,
        order: [['createdAt', 'DESC']],
        limit,
        offset,
      }),
      Promise.all([
        Appointment.count({ where: ownerScope }),
        Appointment.count({ where: { ...ownerScope, status: 'scheduled' } }),
        Appointment.count({ where: { ...ownerScope, status: 'completed' } }),
        Appointment.count({ where: { ...ownerScope, status: 'cancelled' } }),
      ]),
    ]);

    return res.json({
      status: 'ok',
      data: rows,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.max(1, Math.ceil(count / limit)),
      },
      summary: {
        total: allCounts[0],
        scheduled: allCounts[1],
        completed: allCounts[2],
        cancelled: allCounts[3],
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function createAppointment(req, res, next) {
  try {
    const payload = validateAppointmentPayload(req.body);
    const appointment = await Appointment.create({
      ...payload,
      userId: req.user.id,
    });
    return res.status(201).json(appointment);
  } catch (error) {
    return next(error);
  }
}

export async function updateAppointment(req, res, next) {
  try {
    const { id } = req.params;
    const payload = validateAppointmentPayload(req.body);

    const appointment = await Appointment.findOne({
      where: { id, ...buildOwnerScope(req.user) },
    });
    if (!appointment) {
      throw new AppError('Appointment not found', 404);
    }

    await appointment.update(payload);
    return res.json(appointment);
  } catch (error) {
    return next(error);
  }
}

export async function updateAppointmentStatus(req, res, next) {
  try {
    const { id } = req.params;
    const status = String(req.body?.status || '').trim().toLowerCase();

    if (!APPOINTMENT_STATUSES.includes(status)) {
      throw new AppError(`Status must be one of: ${APPOINTMENT_STATUSES.join(', ')}`, 400);
    }

    const appointment = await Appointment.findOne({
      where: { id, ...buildOwnerScope(req.user) },
    });
    if (!appointment) {
      throw new AppError('Appointment not found', 404);
    }

    await appointment.update({ status });
    return res.json(appointment);
  } catch (error) {
    return next(error);
  }
}

export async function deleteAppointment(req, res, next) {
  try {
    const { id } = req.params;
    const appointment = await Appointment.findOne({
      where: { id, ...buildOwnerScope(req.user) },
    });

    if (!appointment) {
      throw new AppError('Appointment not found', 404);
    }

    await appointment.destroy();
    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
}
