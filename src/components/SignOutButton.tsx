// src/components/SignOutButton.tsx

import { auth } from "@/utils/firebase";
import { useRouter } from "next/router";
import { signOut } from "firebase/auth";

export default function SignOutButton() {
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      router.push("/login");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  return (
    <button
      onClick={handleSignOut}
      className="absolute top-4 right-4 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded shadow"
    >
      Sign Out
    </button>
  );
}
