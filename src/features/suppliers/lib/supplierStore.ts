import { addDays } from "date-fns";
import { tours } from "@/mocks/tours";
import type { Supplier } from "@/types/supplier";

const stamp = (daysAgo: number) => addDays(new Date(), -daysAgo).toISOString();

const idsFor = (...names: string[]) =>
  names.map((name) => tours.find((t) => t.name === name)?.id).filter((id): id is string => Boolean(id));

// Mock "database". It resets when the page reloads. Phase 10 replaces it with API calls.
export const suppliers: Supplier[] = [
  {
    id: "sp1", name: "Angkor Palace Resort", category: "hotel", status: "active",
    contactName: "Sophea Chan", email: "reservations@angkorpalace.example", phone: "+855 63 123 456",
    website: "https://angkorpalace.example", notes: "Preferred hotel for sunrise tours. Early breakfast boxes on request.",
    tourIds: idsFor("Angkor Sunrise Tour", "Banteay Srei Day Trip"), createdAt: stamp(300), updatedAt: stamp(40),
  },
  {
    id: "sp2", name: "Siem Reap Boutique Hotel", category: "hotel", status: "active",
    contactName: "Dara Pich", email: "hello@srboutique.example", phone: "+855 63 555 010",
    website: "https://srboutique.example", notes: "",
    tourIds: idsFor("Beng Mealea Explorer"), createdAt: stamp(240), updatedAt: stamp(90),
  },
  {
    id: "sp3", name: "Angkor Cabs & Tuk-Tuks", category: "transport", status: "active",
    contactName: "Vannak Heng", email: "dispatch@angkorcabs.example", phone: "+855 12 888 321",
    website: "", notes: "Payment is due monthly. Ask for the English-speaking drivers.",
    tourIds: idsFor("Angkor Sunrise Tour", "Banteay Srei Day Trip", "Beng Mealea Explorer"), createdAt: stamp(360), updatedAt: stamp(15),
  },
  {
    id: "sp4", name: "Tonle Express Boats", category: "transport", status: "active",
    contactName: "Rithy Sok", email: "bookings@tonleexpress.example", phone: "+855 17 400 220",
    website: "https://tonleexpress.example", notes: "Boats don't run when the water is too low.",
    tourIds: idsFor("Tonle Sap Village"), createdAt: stamp(200), updatedAt: stamp(60),
  },
  {
    id: "sp5", name: "Kulen Mountain Vans", category: "transport", status: "active",
    contactName: "Sokha Lim", email: "", phone: "+855 15 700 900",
    website: "", notes: "",
    tourIds: idsFor("Kulen Mountain"), createdAt: stamp(150), updatedAt: stamp(150),
  },
  {
    id: "sp6", name: "Apsara Cultural Guides", category: "tour_partner", status: "active",
    contactName: "Chantha Roth", email: "guides@apsaraguides.example", phone: "+855 92 333 777",
    website: "https://apsaraguides.example", notes: "Licensed guides in English, French, Japanese and Chinese.",
    tourIds: idsFor("Angkor Sunrise Tour", "Kulen Mountain", "Banteay Srei Day Trip"), createdAt: stamp(330), updatedAt: stamp(20),
  },
  {
    id: "sp7", name: "Floating Village Cooperative", category: "tour_partner", status: "active",
    contactName: "Mealea Kong", email: "coop@floatingvillage.example", phone: "+855 11 222 444",
    website: "", notes: "Part of every fee goes to the village school.",
    tourIds: idsFor("Tonle Sap Village"), createdAt: stamp(180), updatedAt: stamp(75),
  },
  {
    id: "sp8", name: "Old Market Hostel", category: "hotel", status: "inactive",
    contactName: "Nary Seng", email: "info@oldmarkethostel.example", phone: "+855 63 777 888",
    website: "", notes: "Paused after the last season. Ask before booking again.",
    tourIds: [], createdAt: stamp(420), updatedAt: stamp(110),
  },
];