import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useAuthStore } from "@/stores/authStore";
import { COLORS } from "@/constants/Config";
import { useEffect, useState } from "react";
import authService from "@/services/authService";

export default function ProfileScreen() {
  const { user, refreshUser, logout } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [detailedProfile, setDetailedProfile] = useState<any>(null);

  useEffect(() => {
    loadDetailedProfile();
  }, []);

  const loadDetailedProfile = async () => {
    try {
      setIsLoading(true);
      console.log("this is safal");
      const response = await authService.getProfile();
      setDetailedProfile(response.data);
    } catch (error) {
      console.error("Error loading detailed profile:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    await refreshUser();
    await loadDetailedProfile();
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Logout",
        style: "destructive",
        onPress: logout,
      },
    ]);
  };

  if (isLoading && !detailedProfile) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size='large' color='#3B82F6' />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
        <TouchableOpacity style={styles.refreshButton} onPress={handleRefresh}>
          <Text style={styles.refreshButtonText}>Refresh</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.profileCard}>
        <Text style={styles.cardTitle}>Basic Information</Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Phone Number:</Text>
          <Text style={styles.value}>{user?.phoneNumber}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Name:</Text>
          <Text style={styles.value}>{user?.name || "Not set"}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Email:</Text>
          <Text style={styles.value}>{user?.email || "Not set"}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Status:</Text>
          <Text style={[styles.value, { color: "#10B981" }]}>Active</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Member Since:</Text>
          <Text style={styles.value}>
            {user?.createdAt
              ? new Date(user.createdAt).toLocaleDateString()
              : "N/A"}
          </Text>
        </View>
      </View>

      {detailedProfile?.vendor && (
        <View style={styles.profileCard}>
          <Text style={styles.cardTitle}>Vendor Information</Text>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Company Name:</Text>
            <Text style={styles.value}>
              {detailedProfile.vendor.companyName}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Business Type:</Text>
            <Text style={styles.value}>
              {detailedProfile.vendor.businessType}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Status:</Text>
            <Text
              style={[
                styles.value,
                {
                  color:
                    detailedProfile.vendor.status === "APPROVED"
                      ? "#10B981"
                      : detailedProfile.vendor.status === "PENDING"
                      ? "#F59E0B"
                      : "#EF4444",
                },
              ]}
            >
              {detailedProfile.vendor.status}
            </Text>
          </View>
          {detailedProfile.vendor.address && (
            <View style={styles.infoRow}>
              <Text style={styles.label}>Address:</Text>
              <Text style={styles.value}>{detailedProfile.vendor.address}</Text>
            </View>
          )}
        </View>
      )}

      {detailedProfile?.admin && (
        <View style={styles.profileCard}>
          <Text style={styles.cardTitle}>Admin Information</Text>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Admin Level:</Text>
            <Text style={styles.value}>System Administrator</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Permissions:</Text>
            <Text style={styles.value}>Full Access</Text>
          </View>
        </View>
      )}

      <View style={styles.actions}>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.gray[50],
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.gray[50],
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: COLORS.gray[500],
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    paddingTop: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: COLORS.gray[800],
  },
  refreshButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  refreshButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "600",
  },
  profileCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    shadowColor: COLORS.black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: COLORS.gray[800],
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray[100],
  },
  label: {
    fontSize: 16,
    color: COLORS.gray[500],
    fontWeight: "500",
    flex: 1,
  },
  value: {
    fontSize: 16,
    color: COLORS.gray[800],
    fontWeight: "600",
    flex: 1,
    textAlign: "right",
  },
  actions: {
    padding: 20,
    paddingBottom: 40,
  },
  logoutButton: {
    backgroundColor: COLORS.error,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  logoutButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "600",
  },
});
