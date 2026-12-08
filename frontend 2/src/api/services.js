import api from './client';

const d = (p) => p.then((r) => r.data);

export const authApi = {
  login: (body) => d(api.post('/auth/login', body)),
  register: (body) => d(api.post('/auth/register', body)),
  me: () => d(api.get('/auth/me')),
};

export const profileApi = {
  get: () => d(api.get('/profile')),
  update: (body) => d(api.put('/profile', body)),
  changePassword: (body) => d(api.put('/profile/password', body)),
};

export const petApi = {
  create: (body) => d(api.post('/pets', body)),
  myPets: () => d(api.get('/pets/my-pets')),
  all: (q) => d(api.get('/pets', { params: { q } })),
  get: (id) => d(api.get(`/pets/${id}`)),
  history: (id) => d(api.get(`/pets/${id}/history`)),
  update: (id, body) => d(api.put(`/pets/${id}`, body)),
  remove: (id) => d(api.delete(`/pets/${id}`)),
  uploadPhoto: (id, file) => {
    const fd = new FormData();
    fd.append('file', file);
    return d(api.post(`/pets/${id}/photo`, fd));
  },
};

export const vetApi = {
  list: (params) => d(api.get('/veterinarians', { params })),
  get: (id) => d(api.get(`/veterinarians/${id}`)),
  me: () => d(api.get('/veterinarians/me')),
  slots: (id, date) => d(api.get(`/veterinarians/${id}/slots`, { params: { date } })),
  create: (body) => d(api.post('/veterinarians', body)),
  update: (id, body) => d(api.put(`/veterinarians/${id}`, body)),
  schedules: (id) => d(api.get(`/veterinarians/${id}/schedules`)),
  saveSchedules: (id, blocks) => d(api.put(`/veterinarians/${id}/schedules`, blocks)),
};

export const specializationApi = {
  list: () => d(api.get('/specializations')),
  create: (body) => d(api.post('/specializations', body)),
  update: (id, body) => d(api.put(`/specializations/${id}`, body)),
  remove: (id) => d(api.delete(`/specializations/${id}`)),
};

export const appointmentApi = {
  book: (body) => d(api.post('/appointments', body)),
  mine: () => d(api.get('/appointments/my-appointments')),
  vet: (params) => d(api.get('/appointments/vet', { params })),
  search: (params) => d(api.get('/appointments', { params })),
  get: (id) => d(api.get(`/appointments/${id}`)),
  confirm: (id, remarks) => d(api.put(`/appointments/${id}/confirm`, { remarks })),
  reject: (id, remarks) => d(api.put(`/appointments/${id}/reject`, { remarks })),
  checkIn: (id) => d(api.put(`/appointments/${id}/check-in`)),
  cancel: (id, remarks) => d(api.put(`/appointments/${id}/cancel`, { remarks })),
  reschedule: (id, body) => d(api.put(`/appointments/${id}/reschedule`, body)),
  complete: (id) => d(api.put(`/appointments/${id}/complete`)),
};

export const recordApi = {
  create: (body) => d(api.post('/medical-records', body)),
  mine: () => d(api.get('/medical-records/my-records')),
  vet: () => d(api.get('/medical-records/vet')),
  byPet: (petId) => d(api.get(`/medical-records/pet/${petId}`)),
};

export const prescriptionApi = {
  add: (body) => d(api.post('/prescriptions', body)),
  mine: () => d(api.get('/prescriptions/my-prescriptions')),
  remove: (id) => d(api.delete(`/prescriptions/${id}`)),
};

export const vaccinationApi = {
  create: (body) => d(api.post('/vaccinations', body)),
  mine: () => d(api.get('/vaccinations/my-vaccinations')),
  byPet: (petId) => d(api.get(`/vaccinations/pet/${petId}`)),
  due: (days = 30) => d(api.get('/vaccinations/due', { params: { days } })),
};

export const paymentApi = {
  all: (params) => d(api.get('/payments', { params })),
  pendingBilling: () => d(api.get('/payments/pending-billing')),
  invoice: (body) => d(api.post('/payments/invoice', body)),
  pay: (id, body) => d(api.put(`/payments/${id}/pay`, body)),
  mine: () => d(api.get('/payments/my-payments')),
};

export const reportApi = {
  dashboard: () => d(api.get('/dashboard')),
  billing: (from, to) => d(api.get('/reports/billing', { params: { from, to } })),
  operations: (from, to) => d(api.get('/reports/operations', { params: { from, to } })),
};

export const userApi = {
  list: (params) => d(api.get('/users', { params })),
  createStaff: (body) => d(api.post('/users/staff', body)),
  toggle: (id) => d(api.put(`/users/${id}/toggle-active`)),
};

export const notificationApi = {
  list: () => d(api.get('/notifications')),
  unread: () => d(api.get('/notifications/unread-count')),
  read: (id) => d(api.put(`/notifications/${id}/read`)),
  readAll: () => d(api.put('/notifications/read-all')),
};
