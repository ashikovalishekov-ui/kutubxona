import { signOut } from "firebase/auth";
import { auth } from "../../firebase";

export const logoutService = async () => {
  await signOut(auth);
  return { success: true };
};
