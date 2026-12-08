import { CalendarDays } from "lucide-react";

// No appointment endpoint exists for agents (viewings are bookings on sale listings, owned by buyers).
const Appointments = () => (
  <section className="rounded-xl bg-white p-8 text-center">
    <CalendarDays size={32} className="mx-auto text-brand/50" />
    <h1 className="mt-3 text-base font-medium">Appointments</h1>
    <p className="mx-auto mt-2 max-w-md text-sm text-neutral-500">Scheduling for viewings, inspections and signings isn't available yet because the backend has no appointment records for agents. This screen will show upcoming appointments and the Quick Schedule form once it does.</p>
  </section>
);

export default Appointments;
