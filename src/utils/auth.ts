import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./firebase"; // adjust path if needed

type SignUpData = {
    email: string;
    password: string;
    fullName: string;
};

export const signUp = async ({ email, password, fullName }: SignUpData) => {
    try {
        // 1. Create user in Firebase Auth
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // 2. Save extra info to Firestore
        await setDoc(doc(db, "users", user.uid), {
            uid: user.uid,
            email: user.email,
            fullName,
            createdAt: serverTimestamp(),
        });

        return user;
    } catch (error: any) {
        console.error("Sign-up error:", error.message);
        throw error;
    }
};
