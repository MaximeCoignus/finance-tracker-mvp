import { useRouter } from "next/router";
import { useState } from "react";
import { signUp } from "@/utils/auth"; // The signUp function you wrote earlier

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await signUp({ email, password, fullName });
      router.push("/");
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleGoogleSignUp = async () => {
    setError("");
    try {
      const { signInWithPopup, GoogleAuthProvider } = await import("firebase/auth");
      const { auth } = await import("@/utils/firebase");
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      router.push("/");
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 space-y-4">
      <h1 className="text-2xl font-bold text-center">Register</h1>
      <form onSubmit={handleRegister} className="space-y-4">
        <input className="w-full border p-2" type="text" placeholder="Full Name" value={fullName} onChange={e => setFullName(e.target.value)} />
        <input className="w-full border p-2" type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
        <input className="w-full border p-2" type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
        {error && <p className="text-red-500">{error}</p>}
        <button type="submit" className="w-full bg-green-600 text-white p-2">Create Account</button>
      </form>
      <button
        type="button"
        onClick={handleGoogleSignUp}
        className="w-full bg-red-500 text-white p-2 mt-2"
      >
        Sign up with Google
      </button>
      <p className="text-center text-sm">
        Already have an account?{" "}
        <button onClick={() => router.push("/login")} className="text-blue-600 underline">
          Log in
        </button>
      </p>
    </div>
  );
}
