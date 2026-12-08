import { API_URL } from '../api/client';
import { speciesIcon } from '../utils/format';

export default function PetAvatar({ pet, size = 56 }) {
  return (
    <div className="pet-avatar" style={{ width: size, height: size, fontSize: size * 0.5 }}>
      {pet?.photoUrl ? <img src={`${API_URL}${pet.photoUrl}`} alt={pet.name} /> : speciesIcon(pet?.species)}
    </div>
  );
}
