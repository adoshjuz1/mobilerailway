import React, { useState, useEffect, useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Header from "../components/Header";
import { colors } from "../theme";
import { getBookings } from "../services/api";
import { getUser } from "../services/auth";

const MONTHS = [
  "Қаң",
  "Ақп",
  "Нау",
  "Сәу",
  "Мам",
  "Мау",
  "Шіл",
  "Там",
  "Қыр",
  "Қаз",
  "Қар",
  "Жел",
];

const TABS = [
  { id: "upcoming", label: "Алдағы" },
  { id: "past", label: "Өткен" },
];

const formatShortDate = (iso) => {
  if (!iso) return "";
  const [, month, day] = iso.split("-");
  return `${day} ${MONTHS[Number(month) - 1]}`;
};

const isUpcoming = (dateStr) => {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return d >= today;
};

export default function MyTripsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState("upcoming");
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const loadBookings = useCallback(async () => {
    setError(null);
    try {
      const user = await getUser();
      if (!user?.email) {
        setBookings([]);
        return;
      }
      const data = await getBookings(user.email);
      setBookings(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message || "Жүктеу қатесі");
      setBookings([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const onRefresh = () => {
    setRefreshing(true);
    loadBookings();
  };

  const upcoming = bookings.filter((b) => isUpcoming(b.travel_date));
  const past = bookings.filter((b) => !isUpcoming(b.travel_date));
  const trips = activeTab === "upcoming" ? upcoming : past;

  const openTicket = (booking) => {
    navigation.navigate("TicketConfirmation", {
      train: {
        number: booking.train_number,
        name: booking.train_name || booking.train_number,
        from_city: booking.from_city,
        to_city: booking.to_city,
        departure_time: booking.departure_time,
        arrival_time: booking.arrival_time,
        duration_text: booking.duration_text,
      },
      date: booking.travel_date,
      seats: (booking.tickets || []).map((t) => String(t.seat_number)),
      carriage: String(booking.carriage_number),
      ticketId: `BK-${booking.booking_id || booking.id}`,
    });
  };

  const renderFullCard = (booking) => (
    <View key={booking.booking_id || booking.id} style={styles.tripCard}>
      <View style={styles.tripHeaderRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.confirmationText}>БРОНДАУ #{booking.booking_id || booking.id}</Text>
          <View style={styles.statusBadge}>
            <Ionicons name="checkmark-circle" size={14} color="#006C49" />
            <Text style={styles.statusBadgeText}>
              {booking.status === "paid" ? "Төленді" : booking.status}
            </Text>
          </View>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Text style={styles.tripDate}>{formatShortDate(booking.travel_date)}</Text>
          <Text style={styles.classText}>Вагон {booking.carriage_number}</Text>
        </View>
      </View>

      <View style={styles.timelineRow}>
        <View style={styles.stationBlock}>
          <Text style={styles.timeBig}>{booking.departure_time || "--:--"}</Text>
          <Text style={styles.stationName}>{booking.from_city}</Text>
        </View>

        <View style={styles.centerTimeline}>
          <View style={styles.lineRow}>
            <View style={styles.dotRing} />
            <Ionicons name="train" size={20} color={colors.primary} style={{ marginHorizontal: 6 }} />
            <View style={styles.dotFilled} />
          </View>
          <Text style={styles.durationLabel}>{booking.duration_text || ""}</Text>
        </View>

        <View style={[styles.stationBlock, { alignItems: "flex-end" }]}>
          <Text style={styles.timeBig}>{booking.arrival_time || "--:--"}</Text>
          <Text style={[styles.stationName, { textAlign: "right" }]}>
            {booking.to_city}
          </Text>
        </View>
      </View>

      <View style={styles.dashedDivider} />

      <View style={styles.tripFooter}>
        <View style={styles.seatInfo}>
          <View style={styles.seatIconBox}>
            <Ionicons name="grid-outline" size={20} color={colors.primary} />
          </View>
          <View>
            <Text style={styles.carriageLabel}>Вагон {booking.carriage_number}</Text>
            <Text style={styles.seatLabel}>
              Орын{" "}
              {(booking.tickets || [])
                .map((t) => t.seat_number)
                .join(", ")}
            </Text>
          </View>
        </View>

        <TouchableOpacity style={styles.viewTicketBtn} onPress={() => openTicket(booking)}>
          <Ionicons name="qr-code-outline" size={18} color="#FFFFFF" />
          <Text style={styles.viewTicketText}>Билетті көру</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 100 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
        }
      >
        <Header
          title="Менің сапарларым"
          onAvatarPress={() => navigation.navigate("Main", { screen: "ProfileTab" })}
        />

        <View style={styles.tabs}>
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[styles.tab, active && styles.tabActive]}
                onPress={() => setActiveTab(tab.id)}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.centerText}>Жүктелуде...</Text>
          </View>
        ) : error ? (
          <View style={styles.center}>
            <Ionicons name="cloud-offline-outline" size={40} color="#94A3B8" />
            <Text style={styles.centerText}>{error}</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={loadBookings}>
              <Text style={styles.retryText}>Қайталау</Text>
            </TouchableOpacity>
          </View>
        ) : trips.length === 0 ? (
          <View style={styles.center}>
            <Ionicons name="ticket-outline" size={48} color="#CBD5E1" />
            <Text style={styles.centerText}>
              {activeTab === "upcoming" ? "Алдағы сапарлар жоқ" : "Өткен сапарлар жоқ"}
            </Text>
          </View>
        ) : (
          trips.map(renderFullCard)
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
  scrollContent: {
    padding: 20,
  },
  tabs: {
    flexDirection: "row",
    backgroundColor: "#F1F5F9",
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 10,
  },
  tabActive: {
    backgroundColor: "#FFFFFF",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748B",
  },
  tabTextActive: {
    color: colors.primary,
  },
  center: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  centerText: {
    marginTop: 12,
    fontSize: 15,
    color: "#64748B",
    textAlign: "center",
  },
  retryBtn: {
    marginTop: 12,
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  tripCard: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  tripHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  confirmationText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.primary,
    letterSpacing: 0.5,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  statusBadgeText: {
    fontSize: 12,
    color: "#006C49",
    fontWeight: "600",
  },
  tripDate: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.onSurface,
  },
  classText: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  timelineRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  stationBlock: {
    flex: 1,
  },
  timeBig: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.onSurface,
  },
  stationName: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 2,
  },
  centerTimeline: {
    alignItems: "center",
    marginHorizontal: 8,
  },
  lineRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  dotRing: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  dotFilled: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  durationLabel: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 4,
  },
  dashedDivider: {
    height: 1,
    backgroundColor: "#E2E8F0",
    marginVertical: 10,
  },
  tripFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  seatInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  seatIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
  },
  carriageLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.onSurface,
  },
  seatLabel: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  viewTicketBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  viewTicketText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
});
