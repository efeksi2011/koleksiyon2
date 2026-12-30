import type { Metadata } from 'next';
import { ACTIVE_USERNAME } from '../../lib/demo-profile-data';
import { UserProfileView } from '../../components/profile/user-profile-view';

export const metadata: Metadata = {
  title: 'Profilim | Koleksiyon Platformu',
  description: 'Koleksiyon istatistikleri, rozetler ve XP geçmişi.',
};

export default function ProfilePage() {
  return <UserProfileView username={ACTIVE_USERNAME} />;
}
