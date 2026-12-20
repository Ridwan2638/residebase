import { Link } from "react-router";
import { useAuth } from "../lib/auth";
import { useSeo } from "../lib/seo";
import { homeFor } from "../lib/roles";
import logo from "../assets/logo.png";

const NotFound = () => {
  const { user } = useAuth();
  useSeo({ title: "Page not found | Residebase", noindex: true });
  return (
    <div className="theme-tenant grid min-h-screen place-items-center bg-white p-6 text-center font-inter">
      <div>
        <img src={logo} alt="Residebase" className="mx-auto h-14 w-auto" />
        <p className="mt-10 text-sm font-bold text-sun">404</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">We could not find that page</h1>
        <p className="mx-auto mt-3 max-w-sm text-neutral-600">The link may be old or mistyped. Let's get you back on track.</p>
        <Link to={user ? homeFor(user.role) : "/"} className="mt-8 inline-block rounded-full bg-brand px-7 py-3.5 text-sm font-semibold text-white">
          {user ? "Back to dashboard" : "Back to home"}
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
