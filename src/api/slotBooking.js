import api from "./client";

export const getSlotBookingMeta = () => api.get("/slot-booking/meta").then((r) => r.data);

export const createSlotBooking = (data) => api.post("/slot-booking", data).then((r) => r.data);

export const getSlotBookingBookedSlots = (date) =>
  api.get("/slot-booking/booked-slots", { params: { date } }).then((r) => r.data.bookedSlots);

export const listSlotBookings = (params = {}) => api.get("/slot-booking", { params }).then((r) => r.data);

export const assignSlotBookingVehicle = (id, vehicleName) =>
  api.put(`/slot-booking/${id}/vehicle`, { vehicleName }).then((r) => r.data);

export const updateSlotBooking = (id, data) => api.put(`/slot-booking/${id}`, data).then((r) => r.data);

export const deleteSlotBooking = (id) => api.delete(`/slot-booking/${id}`).then((r) => r.data);
