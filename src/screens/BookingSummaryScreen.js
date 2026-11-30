import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Header from "../components/Header";
import { colors, fonts } from "../theme";
import { createBooking } from "../services/api";
import { getUser } from "../services/auth";

const BOOKING_FEE = 0;
const GUARANTEE_RATE = 0.08;
const FAST_REFUND_RATE = 0.05;

// 2026-10-16 -> 16.10.2026
const formatDate = (iso) => {
  if (!iso) return "";
  const [year, month, day] = iso.split("-");
  return `${day}.${month}.${year}`;
};

export default function BookingSummaryScreen({ route, navigation }) {
  const {
    train = {},
    date,
    selectedClass = "standard",
    price = 0,
    seats = [],
    carriage,
    passengers = [],
  } = route.params || {};

  const insets = useSafeAreaInsets();
  const [selectedPayment, setSelectedPayment] = useState("card");
  const [refundGuarantee, setRefundGuarantee] = useState(false);
  const [fastRefund, setFastRefund] = useState(false);
  const [loading, setLoading] = useState(false);

  const classLabel = selectedClass === "first" ? "1-ші класс" : "Стандарт";
  const arrivesNextDay = train.arrival_time < train.departure_time;
  const departureText = `${formatDate(date)} • ${train.departure_time}`;
  const arrivalText = arrivesNextDay
    ? `Келесі күні • ${train.arrival_time}`
    : `${formatDate(date)} • ${train.arrival_time}`;

  const ticketCount = Math.max(seats.length, 1);
  const ticketsPrice = price * ticketCount;
  const extras =
    (refundGuarantee ? ticketsPrice * GUARANTEE_RATE : 0) +
    (fastRefund ? ticketsPrice * FAST_REFUND_RATE : 0);
  const total = Math.round(ticketsPrice + extras);

  const handlePay = async () => {
    if (!passengers.length) {
      Alert.alert("Қате", "Жолаушылар деректері жоқ");
      return;
    }

    // Контакт берём у первого пассажира (основного)
    const main = passengers[0];
    const user = await getUser();
    const contactEmail = main.email || user?.email || "user@example.kz";
    const contactPhone = main.phone || "+77001234567";

    const bookingData = {
      train_id: train.id,
      travel_date: date,
      carriage_number: Number(carriage),
      contact_email: contactEmail,
      contact_phone: contactPhone,
      user_email: user?.email || contactEmail,
      refund_guarantee: refundGuarantee,
      fast_refund: fastRefund,
      passengers: passengers.map((p) => ({
        seat_number: p.seat_number,
        first_name: p.first_name,
        last_name: p.last_name,
        document_type: "Удостоверение личности",
        document_number: p.document_number,
        citizenship: "Казахстан",
        iin: p.iin,
      })),
    };

    setLoading(true);
    try {
      const result = await createBooking(bookingData);
      navigation.navigate("TicketConfirmation", {
        ...route.params,
        total,
        booking: result,
      });
    } catch (e) {
      Alert.alert("Қате", e.message || "Брондау мүмкін болмады");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Header
          title="Төлем және растау"
          centered
          onBack={() => navigation.goBack()}
          onAvatarPress={() =>
            navigation.navigate("Main", { screen: "ProfileTab" })
          }
        />

        {/* Сапар мәліметтері */}
        <View style={styles.card}>
          <Text style={styles.cardSectionTitle}>Сапар мәліметтері</Text>

          <View style={styles.journeyRow}>
            <View style={styles.dotColumn}>
              <View style={styles.dotHalo}>
                <View style={styles.dotFilled} />
              </View>
            </View>
            <View style={styles.journeyInfo}>
              <Text style={styles.stationLabel}>ШЫҒУ</Text>
              <Text style={styles.stationName}>{train.from_city}</Text>
              <Text style={styles.timeLabel}>{departureText}</Text>
            </View>
          </View>

          <View style={styles.journeyRow}>
            <View style={styles.dotColumn}>
              <View style={styles.dotRing} />
            </View>
            <View style={styles.journeyInfo}>
              <Text style={styles.stationLabel}>КЕЛУ</Text>
              <Text style={styles.stationName}>{train.to_city}</Text>
              <Text style={styles.timeLabel}>{arrivalText}</Text>
            </View>
          </View>

          <View style={styles.dashedDivider} />

          <View style={styles.trainInfoRow}>
            <View style={styles.trainInfoItem}>
              <Ionicons name="train" size={20} color={colors.primary} />
              <Text style={styles.trainInfoText}>
                {train.name} №{train.number}
              </Text>
            </View>
            <View style={styles.trainInfoItem}>
              <Ionicons name="grid-outline" size={20} color={colors.primary} />
              <Text style={styles.trainInfoText}>
                Вагон {carriage}, Орын {seats.join(", ")}
              </Text>
            </View>
          </View>
        </View>

        {/* Жолаушылар */}
        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <Ionicons name="people-outline" size={22} color={colors.primary} />
            <Text style={[styles.cardSectionTitle, { marginBottom: 0 }]}>
              Жолаушылар
            </Text>
          </View>

          {passengers.map((p) => (
            <View key={p.seat_number} style={styles.passengerBox}>
              <View>
                <Text style={styles.passengerName}>
                  {p.last_name} {p.first_name}
                </Text>
                <Text style={styles.passengerSub}>
                  Орын {p.seat_number} • {classLabel}
                </Text>
              </View>
              <Ionicons name="checkmark-circle-outline" size={22} color="#00714D" />
            </View>
          ))}
        </View>

        {/* Опции возврата */}
        <View style={styles.card}>
          <Text style={styles.cardSectionTitle}>Қайтару опциялары</Text>

          <TouchableOpacity
            style={styles.optionRow}
            onPress={() => setRefundGuarantee((v) => !v)}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.optionTitle}>Ақшаны қайтару кепілдігі</Text>
              <Text style={styles.optionSub}>+8% билет құнынан</Text>
            </View>
            <View style={[styles.check, refundGuarantee && styles.checkActive]}>
              {refundGuarantee && <Ionicons name="checkmark" size={16} color="#fff" />}
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.optionRow}
            onPress={() => setFastRefund((v) => !v)}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.optionTitle}>Жылдам қайтару</Text>
              <Text style={styles.optionSub}>+5% билет құнынан</Text>
            </View>
            <View style={[styles.check, fastRefund && styles.checkActive]}>
              {fastRefund && <Ionicons name="checkmark" size={16} color="#fff" />}
            </View>
          </TouchableOpacity>
        </View>

        {/* Төлем әдісі */}
        <Text style={[styles.cardSectionTitle, { marginTop: 4 }]}>
          Төлем әдісі
        </Text>

        <TouchableOpacity
          style={styles.applePay}
          onPress={() => setSelectedPayment("apple")}
        >
          <View style={styles.paymentTitleRow}>
            <Ionicons name="logo-apple" size={24} color="#FFFFFF" />
            <Text style={styles.applePayText}>Apple Pay</Text>
          </View>
          <View style={[styles.radioOuter, styles.radioOuterLight]}>
            {selectedPayment === "apple" && (
              <View style={[styles.radioInner, styles.radioInnerLight]} />
            )}
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.9}
          style={[
            styles.cardOption,
            selectedPayment === "card" && styles.cardOptionActive,
          ]}
          onPress={() => setSelectedPayment("card")}
        >
          <View style={styles.cardTopRow}>
            <View style={styles.paymentTitleRow}>
              <Ionicons name="card-outline" size={22} color={colors.primary} />
              <Text style={styles.paymentTitle}>Банк картасы</Text>
            </View>
            <View style={styles.radioOuter}>
              {selectedPayment === "card" && <View style={styles.radioInner} />}
            </View>
          </View>

          <View style={styles.cardNumberBox}>
            <Text style={styles.cardNumberText}>**** **** **** 4242</Text>
            <Text style={styles.visaText}>VISA</Text>
          </View>

          <View style={styles.cardDetailsRow}>
            <View style={styles.cardSmallInput}>
              <Text style={styles.smallInputText}>12/26</Text>
            </View>
            <View style={styles.cardSmallInput}>
              <Text style={styles.smallInputText}>***</Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Итоги стоимости */}
        <View style={styles.priceCard}>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>
              {classLabel} x{ticketCount}
            </Text>
            <Text style={styles.priceValue}>{ticketsPrice} ₸</Text>
          </View>
          {refundGuarantee && (
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Қайтару кепілдігі</Text>
              <Text style={styles.priceValue}>
                {Math.round(ticketsPrice * GUARANTEE_RATE)} ₸
              </Text>
            </View>
          )}
          {fastRefund && (
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Жылдам қайтару</Text>
              <Text style={styles.priceValue}>
                {Math.round(ticketsPrice * FAST_REFUND_RATE)} ₸
              </Text>
            </View>
          )}
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Брондау ақысы</Text>
            <Text style={styles.priceValue}>{BOOKING_FEE} ₸</Text>
          </View>

          <View style={styles.cardDivider} />

          <View style={styles.priceRow}>
            <Text style={styles.totalLabel}>Барлығы</Text>
            <Text style={styles.totalValue}>{total} ₸</Text>
          </View>
        </View>

        <Text style={styles.termsText}>
          «Төлеу» батырмасын басу арқылы сіз Railway Connect{" "}
          <Text style={styles.termsLink}>Қызмет көрсету шарттарымен</Text> және{" "}
          <Text style={styles.termsLink}>Құпиялылық саясатымен</Text> келісесіз.
        </Text>
      </ScrollView>

      {/* Нижняя кнопка оплаты */}
      <View style={[styles.bottomBar, { paddingBottom: 16 + insets.bottom }]}>
        <TouchableOpacity
          style={[styles.payButton, loading && { opacity: 0.7 }]}
          disabled={loading}
          onPress={handlePay}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="lock-closed" size={20} color="#FFFFFF" />
              <Text style={styles.payButtonText}>Қазір төлеу • {total} ₸</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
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
    paddingBottom: 140,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cardSectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.onSurface,
    marginBottom: 14,
  },
  cardTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },
  cardDivider: {
    height: 1,
    backgroundColor: "#C9D3EE",
    marginVertical: 12,
  },
  dashedDivider: {
    height: 1,
    backgroundColor: "#E2E8F0",
    marginVertical: 12,
  },
  journeyRow: {
    flexDirection: "row",
    marginBottom: 8,
  },
  dotColumn: {
    width: 24,
    alignItems: "center",
    marginRight: 8,
  },
  dotHalo: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#DBEAFE",
    justifyContent: "center",
    alignItems: "center",
  },
  dotFilled: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  dotRing: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  journeyInfo: {
    flex: 1,
  },
  stationLabel: {
    fontSize: 11,
    color: "#64748B",
    fontWeight: "600",
  },
  stationName: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.onSurface,
  },
  timeLabel: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 2,
  },
  trainInfoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
  },
  trainInfoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  trainInfoText: {
    fontSize: 14,
    color: colors.onSurface,
    fontWeight: "600",
  },
  passengerBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  passengerName: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.onSurface,
  },
  passengerSub: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 2,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.onSurface,
  },
  optionSub: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 2,
  },
  check: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    justifyContent: "center",
    alignItems: "center",
  },
  checkActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  applePay: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#000",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  paymentTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  applePayText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  radioOuterLight: {
    borderColor: "#FFFFFF",
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.primary,
  },
  radioInnerLight: {
    backgroundColor: "#FFFFFF",
  },
  cardOption: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
  },
  cardOptionActive: {
    borderColor: colors.primary,
  },
  cardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  paymentTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.onSurface,
  },
  cardNumberBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
  },
  cardNumberText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.onSurface,
    letterSpacing: 1,
  },
  visaText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1A1F71",
  },
  cardDetailsRow: {
    flexDirection: "row",
    gap: 10,
  },
  cardSmallInput: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    borderRadius: 10,
    padding: 12,
    alignItems: "center",
  },
  smallInputText: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.onSurface,
  },
  priceCard: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  priceLabel: {
    fontSize: 14,
    color: "#64748B",
  },
  priceValue: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.onSurface,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.onSurface,
  },
  totalValue: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.primary,
  },
  termsText: {
    fontSize: 12,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 8,
  },
  termsLink: {
    color: colors.primary,
    fontWeight: "600",
  },
  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.card,
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  payButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingVertical: 16,
  },
  payButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
});
