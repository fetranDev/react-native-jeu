// TabBar.tsx — Barre de navigation avec icônes adaptées
import { View, Text, TouchableOpacity } from "react-native";
import {
  HomeIcon,         // Accueil
  MapIcon,          // Farintany
  PuzzlePieceIcon,  // Fanorona
  SparklesIcon,     // Collect Em All
} from "react-native-heroicons/outline";
import type { TabKey } from "components/layout/Nav"; // ← importe le type partagé

interface TabBarProps {
  activeTab:    TabKey;
  onChangeTab:  (tab: TabKey) => void;
}

// ── Définition des onglets ────────────────────────────────────────────────────
// Seuls les onglets visibles dans la barre sont listés ici.
const TABS: Array<{
  key:   TabKey;
  label: string;
  Icon:  React.ComponentType<{ size: number; color: string }>;
}> = [
  { key: "homeScreen",    label: "Accueil",   Icon: HomeIcon        },
  { key: "farintany",     label: "Farintany", Icon: MapIcon         },
  { key: "fanoronaGame",  label: "Fanorona",  Icon: PuzzlePieceIcon },
  { key: "association",   label: "Collect",   Icon: SparklesIcon    },
];

const ACTIVE   = "#0f766e";   // teal-700
const INACTIVE = "#9ca3af";   // gray-400

export function TabBar({ activeTab, onChangeTab }: TabBarProps) {
  return (
    <View style={{
      flexDirection:    "row",
      justifyContent:   "space-around",
      alignItems:       "center",
      backgroundColor:  "#fff",
      borderTopWidth:   1,
      borderTopColor:   "#e5e7eb",
      paddingVertical:  8,
      paddingBottom:    14, // espace pour iPhone avec barre Home
    }}>
      {TABS.map(({ key, label, Icon }) => {
        const active = activeTab === key;
        const color  = active ? ACTIVE : INACTIVE;
        return (
          <TouchableOpacity
            key={key}
            onPress={() => onChangeTab(key)}
            activeOpacity={0.7}
            style={{ alignItems: "center", flex: 1, position: "relative" }}
          >
            {/* Indicateur de l'onglet actif */}
            {active && (
              <View style={{
                position:        "absolute",
                top:             -8,
                width:           20,
                height:          3,
                borderRadius:    2,
                backgroundColor: ACTIVE,
              }} />
            )}

            <Icon size={24} color={color} />

            <Text style={{
              fontSize:   11,
              marginTop:  3,
              color,
              fontWeight: active ? "600" : "400",
            }}>
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}