import { ReactNode, useEffect } from "react";
import toast from "react-hot-toast";
import { useGetUser } from "../../../../hooks";
import { useNavigate } from "react-router-dom";

interface AdminLoginProtectedProps {
  children: ReactNode;
}

export const AdminLoginProtected = ({ children }: AdminLoginProtectedProps) => {
  const { user, loading } = useGetUser();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) {
      toast.success("Siz allaqachon login qilgansiz");
      navigate("/admin");
    }
  }, [user, loading, navigate]);

  if (loading || user) {
    return null;
  }

  return children;
};
