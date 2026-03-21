// Nav.tsx — Navigation principale
import { useState } from "react";
import { View } from "react-native";
import { TabBar } from "../TabBar";
import Farintany    from "components/farintany";
import Association  from "components/association";
import FanoronaGame from "components/FanoronaGame";
import HomeScreen   from "components/HomeScreen"; 

// ── Type partagé (doit être identique dans TabBar.tsx) ────────────────────────
export type TabKey =
  | "homeScreen"    // ← clé unique, cohérente partout
  | "farintany"
  | "association"
  | "fanoronaGame"
  | "settings"
  | "profile"
  | "gallery"
  | "profil"
  | "chiffre1"
  | "schema";

type GalleryItem = {
  id:           string;
  uri:          string;
  title?:       string;
  description?: string;
  date?:        string;
};

export default function Nav() {
  // ── État : onglet actif — valeur initiale = "homeScreen" ─────────────────
  const [tab, setTab] = useState<TabKey>("homeScreen");

  return (
    <View className="flex-1 bg-slate-50">

      {/* ── Zone de contenu ── */}
      <View className="flex-1 items-center justify-start">

        {/* ✅ Correction : "homeScreen" (minuscule) dans les deux endroits */}
        {tab === "homeScreen"   && <HomeScreen   onChangeTab={setTab} />}
        {tab === "farintany"    && <Farintany />}
        {tab === "association"  && <Association />}
        {tab === "fanoronaGame" && <FanoronaGame />}

      </View>

      {/* ── Barre d'onglets fixée en bas ── */}
      <TabBar activeTab={tab} onChangeTab={setTab} />

    </View>
  );
}