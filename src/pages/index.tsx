import ProtectedRoute from "@/components/ProtectedRoute";
import SignOutButton from "@/components/SignOutButton";
import Dashboard from "@/components/Dashboard";

export default function Home() {
  return (
    <ProtectedRoute>
      <main className="relative min-h-screen bg-gray-100 p-6">
        <SignOutButton />
        <Dashboard />
      </main>
    </ProtectedRoute>
  );
}
