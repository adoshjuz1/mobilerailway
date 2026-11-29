import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Header from "../components/Header";
import { colors } from "../theme";

const STEPS = ["Сапар", "Жолаушылар", "Төлем"];
const CURRENT_STEP = 2;

export default function PassengerInfoScreen({ route, navigation }) {
  const { seats = [], carriage } = route.params || {};

  // Один объект пассажира на каждое выбранное место
  const [passengers, setPassengers] = useState(() =>
    seats.map((seat) => ({
      seat_number: Number(seat),
      first_name: "",
      last_name: "",
      document_number: "",
      iin: "",
      phone: "",
    })),
  );

  const updatePassenger = (index, field, value) => {
    setPassengers((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const goToPayment = () => {
    for (const p of passengers) {
      if (!p.first_name.trim() || !p.last_name.trim()) {
        Alert.alert("Қате", `Орын ${p.seat_number}: аты мен тегін енгізіңіз`);
        return;
      }
      if (!p.document_number.trim()) {
        Alert.alert("Қате", `Орын ${p.seat_number}: құжат нөмірін енгізіңіз`);
        return;
      }
      if (!/^\d{12}$/.test(p.iin.trim())) {
        Alert.alert("Қате", `Орын ${p.seat_number}: ЖСН 12 цифрдан тұруы керек`);
        return;
      }
    }

    navigation.navigate("BookingSummary", {
      ...route.params,
      passengers,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Header
            onBack={() => navigation.goBack()}
            onAvatarPress={() =>
              navigation.navigate("Main", { screen: "ProfileTab" })
            }
          />

          {/* Индикатор шагов */}
          <View style={styles.stepper}>
            {STEPS.map((label, index) => {
              const stepNumber = index + 1;
              const reached = stepNumber <= CURRENT_STEP;
              return (
                <React.Fragment key={label}>
                  {index > 0 && (
                    <View
                      style={[
                        styles.stepLine,
                        stepNumber <= CURRENT_STEP && styles.stepLineActive,
                      ]}
                    />
                  )}
                  <View style={styles.stepItem}>
                    <View
                      style={[
                        styles.stepCircle,
                        reached && styles.stepCircleReached,
                      ]}
                    >
                      <Text
                        style={[
                          styles.stepNumber,
                          reached && styles.stepNumberReached,
                        ]}
                      >
                        {stepNumber}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.stepLabel,
                        reached && styles.stepLabelReached,
                      ]}
                    >
                      {label}
                    </Text>
                  </View>
                </React.Fragment>
              );
            })}
          </View>

          <Text style={styles.mainTitle}>Жолаушылар мәліметтері</Text>
          <Text style={styles.subTitle}>
            Әр орын үшін жеке куәліктегі деректерді енгізіңіз. Вагон {carriage}.
          </Text>

          {passengers.map((p, index) => (
            <View key={p.seat_number} style={styles.passengerCard}>
              <View style={styles.cardHeader}>
                <View style={styles.cardTitleRow}>
                  <Ionicons name="person-outline" size={20} color={colors.primary} />
                  <Text style={styles.passengerTitle}>
                    Орын {p.seat_number}
                  </Text>
                </View>
                {index === 0 && (
                  <View style={styles.primaryBadge}>
                    <Text style={styles.primaryBadgeText}>Негізгі</Text>
                  </View>
                )}
              </View>

              <View style={styles.row}>
                <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.label}>Аты</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Асқар"
                    placeholderTextColor="#8A8FA0"
                    value={p.first_name}
                    onChangeText={(v) => updatePassenger(index, "first_name", v)}
                  />
                </View>
                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={styles.label}>Тегі</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Ахметов"
                    placeholderTextColor="#8A8FA0"
                    value={p.last_name}
                    onChangeText={(v) => updatePassenger(index, "last_name", v)}
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Құжат нөмірі</Text>
                <TextInput
                  style={styles.input}
                  placeholder="AB1234567"
                  placeholderTextColor="#8A8FA0"
                  autoCapitalize="characters"
                  value={p.document_number}
                  onChangeText={(v) => updatePassenger(index, "document_number", v)}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>ЖСН (12 цифр)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="123456789012"
                  placeholderTextColor="#8A8FA0"
                  keyboardType="number-pad"
                  maxLength={12}
                  value={p.iin}
                  onChangeText={(v) => updatePassenger(index, "iin", v.replace(/\D/g, ""))}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Телефон</Text>
                <TextInput
                  style={styles.input}
                  placeholder="+7 777 123 4567"
                  placeholderTextColor="#8A8FA0"
                  keyboardType="phone-pad"
                  value={p.phone}
                  onChangeText={(v) => updatePassenger(index, "phone", v)}
                />
              </View>
            </View>
          ))}

          <TouchableOpacity style={styles.continueBtn} onPress={goToPayment}>
            <Text style={styles.continueBtnText}>Төлемге өту</Text>
            <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.termsText}>
            Жалғастыру арқылы сіз біздің{" "}
            <Text style={styles.termsLink}>Қызмет көрсету шарттарымен</Text>{" "}
            келісесіз.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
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
    paddingBottom: 40,
  },
  stepper: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 24,
  },
  stepItem: {
    alignItems: "center",
  },
  stepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#DCE5FA",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },
  stepCircleReached: {
    backgroundColor: colors.primary,
  },
  stepNumber: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.onSurfaceVariant,
  },
  stepNumberReached: {
    color: "#FFFFFF",
  },
  stepLabel: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.onSurfaceVariant,
  },
  stepLabelReached: {
    color: colors.primary,
    fontWeight: "600",
  },
  stepLine: {
    flex: 1,
    height: 2,
    marginTop: 15,
    marginHorizontal: 8,
    backgroundColor: "#C3C6D6",
  },
  stepLineActive: {
    backgroundColor: colors.primary,
  },
  mainTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: colors.onSurface,
    marginBottom: 6,
  },
  subTitle: {
    fontSize: 15,
    color: colors.onSurfaceVariant,
    lineHeight: 22,
    marginBottom: 20,
  },
  passengerCard: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  cardTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  passengerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.primary,
  },
  primaryBadge: {
    backgroundColor: colors.mint,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  primaryBadgeText: {
    color: "#005236",
    fontSize: 12,
    fontWeight: "600",
  },
  row: {
    flexDirection: "row",
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.onSurface,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: colors.onSurface,
  },
  continueBtn: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingVertical: 16,
    marginTop: 8,
    marginBottom: 16,
  },
  continueBtnText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  termsText: {
    fontSize: 13,
    color: colors.onSurfaceVariant,
    textAlign: "center",
    lineHeight: 18,
  },
  termsLink: {
    color: colors.primary,
    fontWeight: "600",
  },
});
