// Where each role lands after login.
export const homeFor = (role) => (role === "landlord" ? "/landlord" : role === "agent" ? "/agent" : "/saved");
