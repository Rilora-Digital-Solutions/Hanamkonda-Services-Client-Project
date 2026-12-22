import { useContext } from "react";
import ServicesContext from "../context/servicesContextInstance";

export function useServices() {
  const context = useContext(ServicesContext);
  if (!context) throw new Error("useServices must be used inside ServicesProvider");
  return context;
}
