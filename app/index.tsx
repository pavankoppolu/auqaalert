import { Redirect } from 'expo-router';

export default function Index() {
    // For MVP, we assume user is authenticated or guest access is allowed immediately.
    // Future: Check auth state here.
    return <Redirect href="/(app)" />;
}
