import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useAuthStore } from "../../stores/authStore";
import { COLORS } from "@/constants/Config";

export default function PhoneInputScreen() {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { sendOTP } = useAuthStore();

  const handleSendOTP = async () => {
    if (!phoneNumber.trim()) {
      Alert.alert("Error", "Please enter your phone number");
      return;
    }

    // Clean and format phone number
    let cleanedPhoneNumber = phoneNumber.trim().replace(/\D/g, ""); // Remove all non-digits

    // For Indian numbers, if 10 digits, it's valid. If 12 digits starting with 91, remove the 91
    if (
      cleanedPhoneNumber.startsWith("91") &&
      cleanedPhoneNumber.length === 12
    ) {
      cleanedPhoneNumber = cleanedPhoneNumber.substring(2); // Remove the '91' prefix
    }

    // Validate it's a 10-digit number
    if (cleanedPhoneNumber.length !== 10) {
      Alert.alert("Error", "Please enter a valid 10-digit phone number");
      return;
    }

    // Send the 10-digit number without country code (as expected by backend)
    const formattedPhoneNumber = cleanedPhoneNumber;

    setIsLoading(true);
    try {
      const success = await sendOTP(formattedPhoneNumber);

      if (success) {
        Alert.alert(
          "OTP Sent",
          "Verification code has been sent to your phone number.",
          [
            {
              text: "Continue",
              onPress: () => {
                router.push(
                  `/auth/otp-verification?phoneNumber=${encodeURIComponent(
                    formattedPhoneNumber
                  )}`
                );
              },
            },
          ]
        );
      } else {
        Alert.alert(
          "Send Failed",
          "Unable to send OTP. Please check your phone number and try again."
        );
      }
    } catch (error: any) {
      let errorMessage = "Unable to send verification code. Please try again.";

      if (error instanceof Error) {
        if (
          error.message.includes("Network Error") ||
          error.message.includes("network")
        ) {
          errorMessage =
            "Network error. Please check your internet connection and try again.";
        } else if (error.message.includes("timeout")) {
          errorMessage =
            "Request timed out. Please check your connection and try again.";
        } else if (
          error.message.includes("Invalid") ||
          error.message.includes("phone")
        ) {
          errorMessage = "Invalid phone number. Please check and try again.";
        } else {
          errorMessage = error.message || errorMessage;
        }
      }

      Alert.alert("Send Error", errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardAvoidingView}
      >
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>Welcome to Sojourn</Text>
            <Text style={styles.subtitle}>
              Enter your phone number to get started
            </Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              style={styles.input}
              placeholder='Enter your phone number'
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              keyboardType='phone-pad'
              autoComplete='tel'
              textContentType='telephoneNumber'
              maxLength={15}
              editable={!isLoading}
            />

            <TouchableOpacity
              style={[styles.button, isLoading && styles.buttonDisabled]}
              onPress={handleSendOTP}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color='#FFFFFF' />
              ) : (
                <Text style={styles.buttonText}>Send OTP</Text>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              By continuing, you agree to our Terms of Service and Privacy
              Policy
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: 48,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: COLORS.gray[800],
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.gray[500],
    textAlign: "center",
    lineHeight: 24,
  },
  form: {
    marginBottom: 32,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.gray[700],
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.gray[300],
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    backgroundColor: COLORS.gray[50],
    marginBottom: 24,
  },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  buttonDisabled: {
    backgroundColor: COLORS.gray[400],
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "600",
  },
  footer: {
    alignItems: "center",
  },
  footerText: {
    fontSize: 12,
    color: COLORS.gray[400],
    textAlign: "center",
    lineHeight: 18,
  },
});
