// HomeScreen.tsx — Page d'accueil
import React from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from "react-native";
import { MapIcon, PuzzlePieceIcon, SparklesIcon, ChevronRightIcon, StarIcon } from "react-native-heroicons/outline";
import type { TabKey } from "components/layout/Nav";

interface HomeScreenProps { onChangeTab: (tab: TabKey) => void; }

const GAMES: Array<{ key: TabKey; title: string; desc: string; color: string; light: string; icon: React.ReactNode }> = [
  { key: "farintany",    title: "Farintany",     desc: "Encerclez les pions adverses pour les capturer",           color: "#0f766e", light: "#e0f2f1", icon: <MapIcon size={32} color="#0f766e" /> },
  { key: "fanoronaGame", title: "Fanorona",      desc: "Capture par approche ou retrait sur un plateau 9×5",       color: "#b45309", light: "#fef3c7", icon: <PuzzlePieceIcon size={32} color="#b45309" /> },
  { key: "association",  title: "Collect Em All", desc: "Connectez les paires de nombres sans croisement",          color: "#7c3aed", light: "#ede9fe", icon: <SparklesIcon size={32} color="#7c3aed" /> },
];

export default function HomeScreen({ onChangeTab }: HomeScreenProps) {
  return (
    <ScrollView style={st.root} showsVerticalScrollIndicator={false}>

      {/* ══ BANNIÈRE ══ */}
      <View style={st.banner}>
        <View style={st.bannerLogo}><Text style={{ fontSize: 40 }}>🎮</Text></View>
        <Text style={st.bannerTitle}>Jeux Traditionnels</Text>
        <Text style={st.bannerSub}>Malgasy</Text>
        <Text style={st.bannerDesc}>Découvrez et jouez aux jeux de plateau traditionnels de Madagascar</Text>
        <View style={{ flexDirection: "row", gap: 4, marginTop: 14 }}>
          {[...Array(5)].map((_,i) => <StarIcon key={i} size={14} color="rgba(255,255,255,0.45)" />)}
        </View>
      </View>

      {/* ══ JEUX ══ */}
      <View style={st.section}>
        <Text style={st.secTitle}>Jouer maintenant</Text>
        <Text style={st.secSub}>Choisissez un jeu</Text>
        {GAMES.map(g => (
          <TouchableOpacity key={g.key} style={[st.gameCard, { borderLeftColor: g.color }]}
            onPress={() => onChangeTab(g.key)} activeOpacity={0.75}>
            {/*
              Pour remplacer l'icône par une image :
              <Image source={require('../assets/farintany.png')} style={[st.gameIcon,{borderRadius:12}]} resizeMode="cover" />
            */}
            <View style={[st.gameIcon, { backgroundColor: g.light }]}>{g.icon}</View>
            <View style={{ flex: 1 }}>
              <Text style={[st.gameTitle, { color: g.color }]}>{g.title}</Text>
              <Text style={st.gameDesc}>{g.desc}</Text>
            </View>
            <ChevronRightIcon size={20} color="#d1d5db" />
          </TouchableOpacity>
        ))}
      </View>

      {/* ══ STATS ══ */}
      <View style={st.statsRow}>
        {[{label:"Jeux",value:"3",emoji:"🎲"},{label:"Règles",value:"12",emoji:"📖"},{label:"Joueurs",value:"2",emoji:"👥"}].map((s,i) => (
          <View key={i} style={st.statCard}>
            <Text style={{ fontSize: 22, marginBottom: 4 }}>{s.emoji}</Text>
            <Text style={st.statVal}>{s.value}</Text>
            <Text style={st.statLbl}>{s.label}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  root:        { flex: 1, backgroundColor: "#f8f9fb" },
  banner:      { backgroundColor: "#0f766e", paddingHorizontal: 24, paddingTop: 40, paddingBottom: 32, alignItems: "center" },
  bannerLogo:  { width: 72, height: 72, borderRadius: 36, backgroundColor: "rgba(255,255,255,0.2)", justifyContent: "center", alignItems: "center", marginBottom: 12 },
  bannerTitle: { fontSize: 28, fontWeight: "bold", color: "#fff", letterSpacing: 1 },
  bannerSub:   { fontSize: 16, color: "rgba(255,255,255,0.75)", marginBottom: 8 },
  bannerDesc:  { fontSize: 13, color: "rgba(255,255,255,0.6)", textAlign: "center", maxWidth: 260, lineHeight: 18 },
  section:     { paddingHorizontal: 16, paddingTop: 20 },
  secTitle:    { fontSize: 18, fontWeight: "bold", color: "#1e293b" },
  secSub:      { fontSize: 12, color: "#94a3b8", marginTop: 2, marginBottom: 12 },
  gameCard:    { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 12, padding: 14, marginBottom: 10, borderLeftWidth: 4, elevation: 2, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4 },
  gameIcon:    { width: 56, height: 56, borderRadius: 12, justifyContent: "center", alignItems: "center", marginRight: 14 },
  gameTitle:   { fontSize: 15, fontWeight: "700", marginBottom: 3 },
  gameDesc:    { fontSize: 12, color: "#64748b", lineHeight: 16 },
  statsRow:    { flexDirection: "row", gap: 10, paddingHorizontal: 16, paddingTop: 16 },
  statCard:    { flex: 1, backgroundColor: "#fff", borderRadius: 10, paddingVertical: 14, alignItems: "center", elevation: 1, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 3 },
  statVal:     { fontSize: 20, fontWeight: "bold", color: "#0f766e" },
  statLbl:     { fontSize: 11, color: "#94a3b8", marginTop: 2 },
  newsCard:    { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 10, padding: 12, marginBottom: 8, elevation: 1, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 3 },
  newsTag:     { alignSelf: "flex-start", backgroundColor: "#e0f2f1", borderRadius: 4, paddingHorizontal: 8, paddingVertical: 2, marginBottom: 5 },
  newsTagTxt:  { fontSize: 10, fontWeight: "bold", color: "#0f766e" },
  newsTitle:   { fontSize: 13, fontWeight: "600", color: "#1e293b", marginBottom: 3 },
  newsDate:    { fontSize: 11, color: "#94a3b8" },
  newsImg:     { width: 56, height: 56, borderRadius: 8, backgroundColor: "#f1f5f9", justifyContent: "center", alignItems: "center" },
});