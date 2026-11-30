import AsyncStorage from "@react-native-async-storage/async-storage";

const USER_KEY = "@railway_user";

export async function saveUser(user) {
  try {
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch (e) {
    console.warn("saveUser error", e);
  }
}

export async function getUser() {
  try {
    const raw = await AsyncStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

export async function clearUser() {
  try {
    await AsyncStorage.removeItem(USER_KEY);
  } catch (e) {}
}
