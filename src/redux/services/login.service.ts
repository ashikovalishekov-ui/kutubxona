import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../../firebase";

export const loginService = async (data: {
  email: string;
  password: string;
}) => {
  const userCredential = await signInWithEmailAndPassword(
    auth,
    data.email,
    data.password,
  );
  return { user: userCredential.user };
};
