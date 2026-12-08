export const ROLE_HOME = {
  OWNER: '/owner',
  VETERINARIAN: '/vet',
  RECEPTIONIST: '/reception',
  ADMIN: '/admin',
};

export const ROLE_LABEL = {
  OWNER: 'Pet Owner',
  VETERINARIAN: 'Veterinarian',
  RECEPTIONIST: 'Receptionist',
  ADMIN: 'Administrator',
};

export function fmtDate(value) {
  if (!value) return '—';
  const d = new Date(typeof value === 'string' && value.length === 10 ? `${value}T00:00:00` : value);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function fmtDateTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

/** "14:30:00" -> "2:30 PM" */
export function fmtTime(value) {
  if (!value) return '—';
  const [h, m] = value.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${ampm}`;
}

export function money(v) {
  const n = Number(v || 0);
  return '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function today() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function addDays(iso, days) {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + days);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

/** Extracts a human readable message from an API error. */
export function errMsg(err, fallback = 'Something went wrong') {
  const data = err?.response?.data;
  if (data?.fieldErrors) {
    const first = Object.values(data.fieldErrors)[0];
    return first ? `${data.message}: ${first}` : data.message;
  }
  if (data?.message) return data.message;
  if (err?.message === 'Network Error') return 'Cannot reach the server. Is the backend running on port 8080?';
  return fallback;
}

export function fieldErrors(err) {
  return err?.response?.data?.fieldErrors || {};
}

export const SPECIES_ICON = {
  Dog: '🐕', Cat: '🐈', Bird: '🦜', Rabbit: '🐇', Fish: '🐠', Turtle: '🐢', Hamster: '🐹',
};
export const speciesIcon = (s) => SPECIES_ICON[s] || '🐾';
