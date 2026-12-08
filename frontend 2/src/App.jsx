import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import { ROLE_HOME } from './utils/format';

import Landing from './pages/public/Landing';
import Login from './pages/public/Login';
import Register from './pages/public/Register';

import OwnerDashboard from './pages/owner/OwnerDashboard';
import MyPets from './pages/owner/MyPets';
import AddPet from './pages/owner/AddPet';
import VetDirectory from './pages/owner/VetDirectory';
import BookAppointment from './pages/owner/BookAppointment';
import MyAppointments from './pages/owner/MyAppointments';
import MedicalHistory from './pages/owner/MedicalHistory';
import Prescriptions from './pages/owner/Prescriptions';
import Vaccinations from './pages/owner/Vaccinations';
import MyPayments from './pages/owner/MyPayments';

import VetDashboard from './pages/vet/VetDashboard';
import VetAppointments from './pages/vet/VetAppointments';
import Consultation from './pages/vet/Consultation';
import VetRecords from './pages/vet/VetRecords';

import ReceptionDashboard from './pages/reception/ReceptionDashboard';

import AdminDashboard from './pages/admin/AdminDashboard';
import ManageVets from './pages/admin/ManageVets';
import Specializations from './pages/admin/Specializations';
import Users from './pages/admin/Users';

import AppointmentManagement from './pages/common/AppointmentManagement';
import Billing from './pages/common/Billing';
import Schedules from './pages/common/Schedules';
import Reports from './pages/common/Reports';
import PetRecords from './pages/common/PetRecords';
import PetProfile from './pages/common/PetProfile';
import AppointmentDetail from './pages/common/AppointmentDetail';
import VaccinesDue from './pages/common/VaccinesDue';
import Profile from './pages/common/Profile';

function Home() {
  const { user } = useAuth();
  return user ? <Navigate to={ROLE_HOME[user.role]} replace /> : <Landing />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          {/* shared (access is also enforced by the API) */}
          <Route path="/profile" element={<Profile />} />
          <Route path="/pets/:id" element={<PetProfile />} />
          <Route path="/appointments/:id" element={<AppointmentDetail />} />

          <Route element={<ProtectedRoute roles={['OWNER']} />}>
            <Route path="/owner" element={<OwnerDashboard />} />
            <Route path="/owner/pets" element={<MyPets />} />
            <Route path="/owner/pets/new" element={<AddPet />} />
            <Route path="/owner/pets/:id/edit" element={<AddPet />} />
            <Route path="/owner/vets" element={<VetDirectory />} />
            <Route path="/owner/book" element={<BookAppointment />} />
            <Route path="/owner/appointments" element={<MyAppointments />} />
            <Route path="/owner/history" element={<MedicalHistory />} />
            <Route path="/owner/prescriptions" element={<Prescriptions />} />
            <Route path="/owner/vaccinations" element={<Vaccinations />} />
            <Route path="/owner/payments" element={<MyPayments />} />
          </Route>

          <Route element={<ProtectedRoute roles={['VETERINARIAN']} />}>
            <Route path="/vet" element={<VetDashboard />} />
            <Route path="/vet/appointments" element={<VetAppointments />} />
            <Route path="/vet/consultation/:appointmentId" element={<Consultation />} />
            <Route path="/vet/records" element={<VetRecords />} />
            <Route path="/vet/patients" element={<PetRecords />} />
            <Route path="/vet/vaccinations" element={<VaccinesDue />} />
          </Route>

          <Route element={<ProtectedRoute roles={['RECEPTIONIST']} />}>
            <Route path="/reception" element={<ReceptionDashboard />} />
            <Route path="/reception/appointments" element={<AppointmentManagement />} />
            <Route path="/reception/billing" element={<Billing />} />
            <Route path="/reception/schedules" element={<Schedules />} />
            <Route path="/reception/vaccinations" element={<VaccinesDue />} />
            <Route path="/reception/reports" element={<Reports />} />
          </Route>

          <Route element={<ProtectedRoute roles={['ADMIN']} />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/reports" element={<Reports />} />
            <Route path="/admin/vets" element={<ManageVets />} />
            <Route path="/admin/specializations" element={<Specializations />} />
            <Route path="/admin/schedules" element={<Schedules />} />
            <Route path="/admin/appointments" element={<AppointmentManagement />} />
            <Route path="/admin/pets" element={<PetRecords />} />
            <Route path="/admin/billing" element={<Billing />} />
            <Route path="/admin/users" element={<Users />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
