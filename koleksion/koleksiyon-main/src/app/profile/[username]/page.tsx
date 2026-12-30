import type { Metadata } from 'next';
import { DEMO_USERS } from '../../../lib/demo-profile-data';
import { UserProfileView } from '../../../components/profile/user-profile-view';

interface UserProfilePageProps {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({ params }: UserProfilePageProps): Promise<Metadata> {
  const { username } = await params;
  const user = DEMO_USERS[username];

  return {
    title: user
      ? `${user.displayName} (@${user.username}) | Koleksiyon Platformu`
      : `@${username} | Koleksiyon Platformu`,
    description: user?.bio ?? 'Kayıtlı kullanıcı koleksiyon profili, rozetleri ve XP durumu.',
  };
}

export default async function UserProfilePage({ params }: UserProfilePageProps) {
  const { username } = await params;
  return <UserProfileView username={username} />;
}
