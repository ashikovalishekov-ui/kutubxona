import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth } from "../../firebase";

export const loginAdminService = async (data: {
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

export const logoutAdminService = async () => {
  await signOut(auth);
  return { success: true };
};

export const getAdminProfileService = async () => {
  return { user: auth.currentUser };
};
