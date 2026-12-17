import { ReactNode, useEffect } from "react";
import toast from "react-hot-toast";
import { useGetUser } from "../../../hooks";
import { useNavigate } from "react-router-dom";

interface AdminProtectedProps {
  children: ReactNode;
}

export const AdminProtected = ({ children }: AdminProtectedProps) => {
  const { user, loading } = useGetUser();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      toast.error("Iltimos birinchi login qiling");
      navigate("/admin-login");
    }
  }, [user, loading, navigate]);

  if (loading || !user) {
    return null;
  }

  return <>{children}</>;
};
