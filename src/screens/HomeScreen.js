import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Modal,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Header from "../components/Header";
import { getAvailableDates } from "../services/api";

const pad = (n) => String(n).padStart(2, "0");

const getTodayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const toDisplayDate = (iso) => {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
};

const WEEKDAYS = ["Жс", "Дс", "Сс", "Ср", "Бс", "Жм", "Сб"];
const MONTHS = [
  "Қаңтар", "Ақпан", "Наурыз", "Сәуір", "Мамыр", "Маусым",
  "Шілде", "Тамыз", "Қыркүйек", "Қазан", "Қараша", "Желтоқсан",
];

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstWeekday(year, month) {
  return new Date(year, month, 1).getDay();
}

const POPULAR_ROUTES = [
  {
    id: "almaty",
    from: "Астана",
    to: "Алматы",
    fromTag: "АСТАНАДАН",
    price: "12 500",
    icon: "nutrition",
    color: "#1D4ED8",
  },
  {
    id: "astana",
    from: "Алматы",
    to: "Астана",
    fromTag: "АЛМАТЫДАН",
    price: "12 500",
    icon: "business",
    color: "#10B981",
  },
  {
    id: "shymkent",
    from: "Алматы",
    to: "Шымкент",
    fromTag: "АЛМАТЫДАН",
    price: "9 800",
    icon: "sunny",
    color: "#F59E0B",
  },
];

const INITIAL_RECENT = [
  { id: "r1", from: "Алматы", to: "Астана", sub: "Ертең, 1 Ересек" },
  { id: "r2", from: "Шымкент", to: "Алматы", sub: "24 Қаз, 2 Ересек" },
];

export default function HomeScreen({ navigation }) {
  const [fromCity, setFromCity] = useState("");
  const [toCity, setToCity] = useState("");
  const [departDate, setDepartDate] = useState(getTodayIso());
  const [travelers] = useState("1 Ересек");
  const [recent, setRecent] = useState(INITIAL_RECENT);
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [availableDates, setAvailableDates] = useState({});

  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  useEffect(() => {
    if (!fromCity.trim() || !toCity.trim()) {
      setAvailableDates({});
      return;
    }
    let cancelled = false;
    getAvailableDates(fromCity.trim(), toCity.trim())
      .then((data) => {
        if (!cancelled) setAvailableDates(data || {});
      })
      .catch(() => {
        if (!cancelled) setAvailableDates({});
      });
    return () => {
      cancelled = true;
    };
  }, [fromCity, toCity]);

  const goToResults = (from, to) => {
    navigation.navigate("SearchResults", {
      fromCity: from.trim() || undefined,
      toCity: to.trim() || undefined,
      date: departDate,
    });
  };

  const fillRoute = (from, to) => {
    setFromCity(from);
    setToCity(to);
  };

  const openCalendar = () => setCalendarVisible(true);

  const selectDate = (day) => {
    const iso = `${viewYear}-${pad(viewMonth + 1)}-${pad(day)}`;
    setDepartDate(iso);
    setCalendarVisible(false);
  };

  const changeMonth = (delta) => {
    let m = viewMonth + delta;
    let y = viewYear;
    if (m < 0) {
      m = 11;
      y -= 1;
    } else if (m > 11) {
      m = 0;
      y += 1;
    }
    setViewMonth(m);
    setViewYear(y);
  };

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstWeekday = getFirstWeekday(viewYear, viewMonth);
  const selected = departDate ? departDate.split("-") : [];
  const selectedDay = selected.length === 3 && Number(selected[0]) === viewYear && Number(selected[1]) - 1 === viewMonth
    ? Number(selected[2])
    : null;

  const isPast = (day) => {
    const d = new Date(viewYear, viewMonth, day);
    d.setHours(0, 0, 0, 0);
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    return d < t;
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F9F9FF" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Header onAvatarPress={() => navigation.navigate("ProfileTab")} />

        <View style={styles.titleSection}>
          <Text style={styles.mainHeading}>Қайда барамыз?</Text>
          <Text style={styles.subHeading}>
            Желі бойынша келесі сапарыңызды брондаңыз.
          </Text>
        </View>

        {/* Карточка поиска */}
        <View style={styles.searchCard}>
          <View style={styles.routeInputContainer}>
            <View style={styles.routeLineColumn}>
              <View style={styles.startDot}>
                <Ionicons name="location" size={12} color="#FFFFFF" />
              </View>
              <View style={styles.verticalLine} />
              <View style={styles.endDot}>
                <Ionicons name="map-outline" size={12} color="#003d9b" />
              </View>
            </View>

            <View style={styles.inputsColumn}>
              <View style={styles.inputGroup}>
                <Text style={styles.fieldLabel}>Шығатын орын</Text>
                <View style={styles.inputContainer}>
                  <TextInput
                    style={styles.fieldInput}
                    placeholder="Қайдан?"
                    placeholderTextColor="#6b7280"
                    value={fromCity}
                    onChangeText={setFromCity}
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.fieldLabel}>Баратын орын</Text>
                <View style={styles.inputContainer}>
                  <TextInput
                    style={styles.fieldInput}
                    placeholder="Қайда?"
                    placeholderTextColor="#6b7280"
                    value={toCity}
                    onChangeText={setToCity}
                  />
                </View>
              </View>
            </View>
          </View>

          <View style={styles.rowFields}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 6 }]}>
              <Text style={styles.fieldLabel}>Кету күні</Text>
              <TouchableOpacity style={styles.pickerBox} onPress={openCalendar}>
                <Text style={styles.pickerText}>
                  {toDisplayDate(departDate)}
                </Text>
                <Ionicons name="calendar-outline" size={20} color="#003d9b" />
              </TouchableOpacity>
            </View>

            <View style={[styles.inputGroup, { flex: 1, marginLeft: 6 }]}>
              <Text style={styles.fieldLabel}>Жолаушылар</Text>
              <View style={styles.pickerBox}>
                <Text style={styles.pickerText}>{travelers}</Text>
                <Ionicons name="people-outline" size={20} color="#003d9b" />
              </View>
            </View>
          </View>

          <TouchableOpacity
            style={styles.findButton}
            onPress={() => goToResults(fromCity, toCity)}
          >
            <Ionicons
              name="search"
              size={18}
              color="#FFFFFF"
              style={{ marginRight: 8 }}
            />
            <Text style={styles.findButtonText}>Поездарды табу</Text>
          </TouchableOpacity>
        </View>

        {/* Соңғы іздеулер */}
        {recent.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Соңғы іздеулер</Text>
              <TouchableOpacity onPress={() => setRecent([])}>
                <Text style={styles.clearLink}>Барлығын тазарту</Text>
              </TouchableOpacity>
            </View>

            {recent.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.recentItem}
                onPress={() => fillRoute(item.from, item.to)}
              >
                <View style={styles.recentIconBox}>
                  <Ionicons name="time-outline" size={18} color="#003d9b" />
                </View>
                <View style={styles.recentInfo}>
                  <Text style={styles.recentRoute}>
                    {item.from} ➔ {item.to}
                  </Text>
                  <Text style={styles.recentSub}>{item.sub}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
              </TouchableOpacity>
            ))}
          </>
        )}

        {/* Танымал бағыттар */}
        <Text
          style={[styles.sectionTitle, { marginTop: 24, marginBottom: 12 }]}
        >
          Танымал бағыттар
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.popularScroll}
        >
          {POPULAR_ROUTES.map((route) => (
            <TouchableOpacity
              key={route.id}
              style={styles.popularCard}
              activeOpacity={0.85}
              onPress={() => fillRoute(route.from, route.to)}
            >
              <View
                style={[
                  styles.cardImgPlaceholder,
                  { backgroundColor: route.color },
                ]}
              >
                <Ionicons
                  name={route.icon}
                  size={44}
                  color="rgba(255,255,255,0.45)"
                />
                <View style={styles.cardOverlay}>
                  <Text style={styles.fromTag}>{route.fromTag}</Text>
                  <Text style={styles.cardCity}>{route.to}</Text>
                </View>
              </View>
              <Text style={styles.cardPrice}>{route.price} ₸ бастап</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Статус сети */}
        <View style={styles.statusBanner}>
          <Ionicons name="checkmark-circle-outline" size={22} color="#065F46" />
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={styles.bannerTitle}>
              Барлық желілерде қалыпты қызмет
            </Text>
            <Text style={styles.bannerSub}>
              Қазіргі уақытта ірі кешігулер тіркелген жоқ. Қауіпсіз сапар!
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Модальный календарь */}
      <Modal
        visible={calendarVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCalendarVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.calendarCard}>
            <View style={styles.calendarHeader}>
              <TouchableOpacity onPress={() => changeMonth(-1)}>
                <Ionicons name="chevron-back" size={24} color="#003d9b" />
              </TouchableOpacity>
              <Text style={styles.calendarTitle}>
                {MONTHS[viewMonth]} {viewYear}
              </Text>
              <TouchableOpacity onPress={() => changeMonth(1)}>
                <Ionicons name="chevron-forward" size={24} color="#003d9b" />
              </TouchableOpacity>
            </View>

            <View style={styles.weekdaysRow}>
              {WEEKDAYS.map((d) => (
                <Text key={d} style={styles.weekday}>
                  {d}
                </Text>
              ))}
            </View>

            <View style={styles.daysGrid}>
              {Array.from({ length: firstWeekday }).map((_, i) => (
                <View key={`empty-${i}`} style={styles.dayCell} />
              ))}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const iso = `${viewYear}-${pad(viewMonth + 1)}-${pad(day)}`;
                const past = isPast(day);
                const selected = day === selectedDay;
                const hasTrains = !!availableDates[iso];
                return (
                  <TouchableOpacity
                    key={day}
                    style={[
                      styles.dayCell,
                      selected && styles.daySelected,
                      past && styles.dayPast,
                      hasTrains && !selected && styles.dayAvailable,
                    ]}
                    disabled={past}
                    onPress={() => selectDate(day)}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        selected && styles.dayTextSelected,
                        past && styles.dayTextPast,
                        hasTrains && !selected && styles.dayTextAvailable,
                      ]}
                    >
                      {day}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => setCalendarVisible(false)}
            >
              <Text style={styles.closeBtnText}>Жабу</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9F9FF",
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 120,
  },
  titleSection: {
    marginBottom: 20,
  },
  mainHeading: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#0F2C59",
    marginBottom: 4,
  },
  subHeading: {
    fontSize: 14,
    color: "#64748B",
  },
  searchCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  routeInputContainer: {
    flexDirection: "row",
    marginBottom: 12,
  },
  routeLineColumn: {
    alignItems: "center",
    marginRight: 12,
    paddingTop: 8,
  },
  startDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#003d9b",
    justifyContent: "center",
    alignItems: "center",
  },
  verticalLine: {
    width: 2,
    flex: 1,
    backgroundColor: "#CBD5E1",
    marginVertical: 4,
  },
  endDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#003d9b",
    justifyContent: "center",
    alignItems: "center",
  },
  inputsColumn: {
    flex: 1,
  },
  inputGroup: {
    marginBottom: 10,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748B",
    marginBottom: 4,
  },
  inputContainer: {
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  fieldInput: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: "#0F172A",
  },
  rowFields: {
    flexDirection: "row",
    marginBottom: 12,
  },
  pickerBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  pickerText: {
    fontSize: 15,
    color: "#0F172A",
    fontWeight: "500",
  },
  findButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#003d9b",
    borderRadius: 14,
    paddingVertical: 14,
  },
  findButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F2C59",
  },
  clearLink: {
    fontSize: 13,
    color: "#003d9b",
    fontWeight: "600",
  },
  recentItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 4,
  },
  recentIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  recentInfo: {
    flex: 1,
  },
  recentRoute: {
    fontSize: 15,
    fontWeight: "600",
    color: "#0F172A",
  },
  recentSub: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  popularScroll: {
    marginBottom: 16,
  },
  popularCard: {
    width: 160,
    marginRight: 12,
  },
  cardImgPlaceholder: {
    height: 100,
    borderRadius: 16,
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  cardOverlay: {
    padding: 10,
  },
  fromTag: {
    fontSize: 10,
    color: "rgba(255,255,255,0.8)",
    fontWeight: "600",
  },
  cardCity: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  cardPrice: {
    marginTop: 6,
    fontSize: 13,
    color: "#64748B",
    fontWeight: "600",
  },
  statusBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ECFDF5",
    borderRadius: 14,
    padding: 14,
    marginTop: 8,
  },
  bannerTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#065F46",
  },
  bannerSub: {
    fontSize: 12,
    color: "#047857",
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },
  calendarCard: {
    width: "88%",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 18,
    elevation: 8,
  },
  calendarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  calendarTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#0F2C59",
  },
  weekdaysRow: {
    flexDirection: "row",
    marginBottom: 8,
  },
  weekday: {
    flex: 1,
    textAlign: "center",
    fontSize: 12,
    fontWeight: "600",
    color: "#64748B",
  },
  daysGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  dayCell: {
    width: "14.28%",
    aspectRatio: 1,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 20,
  },
  daySelected: {
    backgroundColor: "#003d9b",
  },
  dayAvailable: {
    backgroundColor: "#DBEAFE",
  },
  dayPast: {
    opacity: 0.35,
  },
  dayText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#0F172A",
  },
  dayTextSelected: {
    color: "#FFFFFF",
  },
  dayTextAvailable: {
    color: "#003d9b",
    fontWeight: "700",
  },
  dayTextPast: {
    color: "#94A3B8",
  },
  closeBtn: {
    marginTop: 16,
    alignItems: "center",
    paddingVertical: 10,
  },
  closeBtnText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#003d9b",
  },
});
