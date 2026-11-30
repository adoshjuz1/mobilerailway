import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Header from "../components/Header";
import { colors } from "../theme";
import { getBookings } from "../services/api";
import { getUser } from "../services/auth";

export default function AlertsScreen({ navigation }) {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const user = await getUser();
        if (!user?.email) {
          setAlerts([]);
          return;
        }
        const bookings = await getBookings(user.email);
        const list = (bookings || []).slice(0, 5).map((b) => ({
          id: b.booking_id,
          title: "Брондау расталды",
          text: `${b.from_city} → ${b.to_city}, ${b.travel_date}`,
          type: "booking",
        }));
        setAlerts(list);
      } catch (e) {
        setAlerts([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Header
          title="Ескертулер"
          onAvatarPress={() => navigation.navigate("Main", { screen: "ProfileTab" })}
        />

        {loading ? (
          <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
        ) : alerts.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="notifications-off-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyText}>Ескертулер жоқ</Text>
          </View>
        ) : (
          alerts.map((a) => (
            <View key={a.id} style={styles.card}>
              <View style={styles.iconBox}>
                <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{a.title}</Text>
                <Text style={styles.text}>{a.text}</Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    padding: 20,
    paddingBottom: 100,
  },
  empty: {
    alignItems: "center",
    marginTop: 60,
  },
  emptyText: {
    marginTop: 12,
    color: "#64748B",
    fontSize: 15,
  },
  card: {
    flexDirection: "row",
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  title: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.onSurface,
  },
  text: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 2,
  },
});
