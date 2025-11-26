import Reservation from '../models/Reservation.js';
import { getConnectionStatus } from '../config/database.js';

export const TIMESLOTS = [
  '09:00-10:00',
  '10:00-11:00',
  '11:00-12:00',
  '12:00-13:00',
  '13:00-14:00',
  '14:00-15:00',
  '15:00-16:00',
  '16:00-17:00',
  '17:00-18:00',
  '18:00-19:00',
  '19:00-20:00',
  '20:00-21:00',
];

export const SPACES = [
  { id: 'ROOM_A', name: '스터디룸 A', capacity: 2 },
  { id: 'ROOM_B', name: '스터디룸 B', capacity: 2 },
  { id: 'HALL_1', name: '다목적홀 1', capacity: 10 },
];

const memoryStore = [];

function findSpace(spaceId) {
  return SPACES.find((space) => space.id === spaceId);
}

async function findReservations(spaceId, date) {
  if (getConnectionStatus()) {
    return Reservation.find({
      spaceId,
      date,
      status: { $in: ['confirmed', 'waitlist'] },
    }).lean();
  }

  return memoryStore.filter(
    (item) =>
      item.spaceId === spaceId &&
      item.date === date &&
      (item.status === 'confirmed' || item.status === 'waitlist'),
  );
}

function countConfirmed(reservations, timeSlot) {
  return reservations.filter((item) => item.timeSlot === timeSlot && item.status === 'confirmed')
    .length;
}

export async function getAvailability(spaceId, date) {
  const space = findSpace(spaceId);
  if (!space) {
    throw new Error('존재하지 않는 공간입니다.');
  }
  if (!date) {
    throw new Error('날짜가 필요합니다.');
  }

  const reservations = await findReservations(spaceId, date);
  const slots = TIMESLOTS.map((slot) => {
    const count = countConfirmed(reservations, slot);
    return {
      timeSlot: slot,
      capacity: space.capacity,
      confirmed: count,
      available: Math.max(space.capacity - count, 0),
    };
  });

  return { space, date, slots };
}

export function listSpaces() {
  return SPACES;
}

export async function createReservation({ spaceId, date, timeSlot, studentId, studentName }) {
  const space = findSpace(spaceId);
  if (!space) {
    throw new Error('유효하지 않은 공간입니다.');
  }
  if (!date || !timeSlot || !studentId || !studentName) {
    throw new Error('필수 항목이 누락되었습니다.');
  }

  const reservations = await findReservations(spaceId, date);
  const duplicate = reservations.find(
    (item) =>
      item.timeSlot === timeSlot && item.studentId === studentId && item.status !== 'cancelled',
  );

  if (duplicate) {
    const error = new Error('이미 해당 시간대에 예약이 존재합니다.');
    error.status = 409;
    throw error;
  }

  const confirmedCount = countConfirmed(reservations, timeSlot);
  const status = confirmedCount < space.capacity ? 'confirmed' : 'waitlist';
  const payload = {
    spaceId,
    spaceName: space.name,
    date,
    timeSlot,
    studentId,
    studentName,
    status,
    createdAt: new Date(),
  };

  if (getConnectionStatus()) {
    try {
      const doc = await Reservation.create(payload);
      return doc.toObject();
    } catch (error) {
      if (error.code === 11000) {
        const dupError = new Error('이미 해당 시간대에 예약이 존재합니다.');
        dupError.status = 409;
        throw dupError;
      }
      throw error;
    }
  }

  const memItem = { ...payload, id: `${Date.now()}-${Math.random().toString(36).slice(2)}` };
  memoryStore.push(memItem);
  return memItem;
}

export async function findMyReservations(studentId) {
  if (!studentId) {
    throw new Error('studentId가 필요합니다.');
  }

  if (getConnectionStatus()) {
    return Reservation.find({ studentId, status: { $in: ['confirmed', 'waitlist'] } })
      .sort({ date: 1, timeSlot: 1 })
      .lean();
  }

  return memoryStore
    .filter(
      (item) =>
        item.studentId === studentId && (item.status === 'confirmed' || item.status === 'waitlist'),
    )
    .sort((a, b) => `${a.date}${a.timeSlot}`.localeCompare(`${b.date}${b.timeSlot}`));
}

export async function cancelReservation(id) {
  if (!id) {
    throw new Error('id가 필요합니다.');
  }

  if (getConnectionStatus()) {
    const reservation = await Reservation.findById(id);
    if (!reservation || reservation.status === 'cancelled') {
      const error = new Error('예약을 찾을 수 없습니다.');
      error.status = 404;
      throw error;
    }

    reservation.status = 'cancelled';
    await reservation.save();

    const waitCandidate = await Reservation.findOne({
      spaceId: reservation.spaceId,
      date: reservation.date,
      timeSlot: reservation.timeSlot,
      status: 'waitlist',
    }).sort({ createdAt: 1 });

    if (waitCandidate) {
      waitCandidate.status = 'confirmed';
      await waitCandidate.save();
    }

    return {
      cancelled: reservation.id,
      promoted: waitCandidate ? waitCandidate.id : null,
    };
  }

  const index = memoryStore.findIndex((item) => item.id === id && item.status !== 'cancelled');
  if (index === -1) {
    const error = new Error('예약을 찾을 수 없습니다.');
    error.status = 404;
    throw error;
  }

  const target = memoryStore[index];
  memoryStore[index].status = 'cancelled';

  const waitCandidateIndex = memoryStore.findIndex(
    (item) =>
      item.spaceId === target.spaceId &&
      item.date === target.date &&
      item.timeSlot === target.timeSlot &&
      item.status === 'waitlist',
  );

  let promoted = null;
  if (waitCandidateIndex !== -1) {
    memoryStore[waitCandidateIndex].status = 'confirmed';
    promoted = memoryStore[waitCandidateIndex].id;
  }

  return {
    cancelled: target.id,
    promoted,
  };
}

export async function listAllReservations({ spaceId, date } = {}) {
  if (getConnectionStatus()) {
    const filter = {};
    if (spaceId) filter.spaceId = spaceId;
    if (date) filter.date = date;

    const rows = await Reservation.find(filter).sort({ date: 1, timeSlot: 1, createdAt: 1 }).lean();
    return rows;
  }

  let rows = [...memoryStore];
  if (spaceId) rows = rows.filter((item) => item.spaceId === spaceId);
  if (date) rows = rows.filter((item) => item.date === date);

  return rows.sort((a, b) => {
    const cmp = `${a.date}${a.timeSlot}`.localeCompare(`${b.date}${b.timeSlot}`);
    if (cmp !== 0) return cmp;
    return a.createdAt - b.createdAt;
  });
}
