import { useRouter } from 'expo-router';
import { ScrollView } from 'react-native';
import { AuthForm } from '@/features/auth';

export default function LoginScreen() {
  const router = useRouter();
  return (
    <ScrollView keyboardShouldPersistTaps="handled">
      <AuthForm onSuccess={() => router.back()} />
    </ScrollView>
  );
}
