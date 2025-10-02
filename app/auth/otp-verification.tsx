import React, { useState, useRef, useEffect } from "react";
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
import { router, useLocalSearchParams } from "expo-router";
import { useAuthStore } from "../../stores/authStore";
import { AUTH_CONFIG, COLORS } from "@/constants/Config";

export default function OTPVerificationScreen() {
  const { phoneNumber } = useLocalSearchParams<{ phoneNumber: string }>();
  const [otp, setOTP] = useState(Array(AUTH_CONFIG.OTP_LENGTH).fill(""));
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [timer, setTimer] = useState(AUTH_CONFIG.OTP_RESEND_TIMEOUT);
  const [canResend, setCanResend] = useState(false);
  const { login, resendOTP, error, clearError } = useAuthStore();

  const inputRefs = useRef<(TextInput | null)[]>([]);

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    } else {
      setCanResend(true);
    }
  }, [timer]);

  const handleOTPChange = (value: string, index: number) => {
    if (value.length <= 1) {
      const newOTP = [...otp];
      newOTP[index] = value;
      setOTP(newOTP);

      // Auto-focus next input
      if (value && index < AUTH_CONFIG.OTP_LENGTH - 1) {
        inputRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOTP = async () => {
    const otpString = otp.join("");
    if (otpString.length !== AUTH_CONFIG.OTP_LENGTH) {
      Alert.alert(
        "Incomplete OTP",
        `Please enter the complete ${AUTH_CONFIG.OTP_LENGTH}-digit OTP`
      );
      return;
    }

    if (!phoneNumber) {
      Alert.alert(
        "Error",
        "Phone number not found. Please go back and try again."
      );
      return;
    }

    setIsLoading(true);
    clearError();

    try {
      const success = await login(phoneNumber, otpString);
      if (success) {
        Alert.alert(
          "Welcome!",
          "Your account has been verified successfully.",
          [
            {
              text: "Continue",
              onPress: () => router.replace("/(tabs)"),
            },
          ]
        );
      } else {
        Alert.alert(
          "Verification Failed",
          "The OTP you entered is incorrect. Please check and try again.",
          [
            {
              text: "Try Again",
              onPress: () => {
                setOTP(Array(AUTH_CONFIG.OTP_LENGTH).fill(""));
                inputRefs.current[0]?.focus();
              },
            },
          ]
        );
      }
    } catch (error: any) {
      Alert.alert(
        "Verification Error",
        error.message ||
          "Unable to verify OTP. Please check your connection and try again.",
        [
          {
            text: "Retry",
            onPress: () => {
              setOTP(Array(AUTH_CONFIG.OTP_LENGTH).fill(""));
              inputRefs.current[0]?.focus();
            },
          },
        ]
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (!phoneNumber) {
      Alert.alert(
        "Error",
        "Phone number not found. Please go back and try again."
      );
      return;
    }

    setIsResending(true);
    try {
      const success = await resendOTP(phoneNumber);
      if (success) {
        Alert.alert(
          "OTP Sent",
          "A new verification code has been sent to your phone number.",
          [
            {
              text: "OK",
              onPress: () => {
                setTimer(AUTH_CONFIG.OTP_RESEND_TIMEOUT);
                setCanResend(false);
                setOTP(Array(AUTH_CONFIG.OTP_LENGTH).fill(""));
                inputRefs.current[0]?.focus();
              },
            },
          ]
        );
      } else {
        Alert.alert(
          "Resend Failed",
          "Unable to resend OTP. Please check your connection and try again."
        );
      }
    } catch (error: any) {
      Alert.alert(
        "Resend Error",
        error.message || "Failed to resend OTP. Please try again later."
      );
    } finally {
      setIsResending(false);
    }
  };

  const formatPhoneNumber = (phone: string) => {
    if (phone.length > 6) {
      return phone.slice(0, -4).replace(/./g, "*") + phone.slice(-4);
    }
    return phone;
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardAvoidingView}
      >
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>Enter Verification Code</Text>
            <Text style={styles.subtitle}>
              We sent a ${AUTH_CONFIG.OTP_LENGTH}-digit code to{" "}
              {formatPhoneNumber(phoneNumber || "")}
            </Text>
          </View>

          <View style={styles.otpContainer}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                ref={(ref) => {
                  inputRefs.current[index] = ref;
                }}
                style={[styles.otpInput, digit && styles.otpInputFilled]}
                value={digit}
                onChangeText={(value) => handleOTPChange(value, index)}
                onKeyPress={({ nativeEvent }) =>
                  handleKeyPress(nativeEvent.key, index)
                }
                keyboardType='numeric'
                maxLength={1}
                textAlign='center'
                autoComplete='sms-otp'
                textContentType='oneTimeCode'
                editable={!isLoading}
              />
            ))}
          </View>

          <TouchableOpacity
            style={[styles.button, isLoading && styles.buttonDisabled]}
            onPress={handleVerifyOTP}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color='#FFFFFF' />
            ) : (
              <Text style={styles.buttonText}>Verify OTP</Text>
            )}
          </TouchableOpacity>

          <View style={styles.resendContainer}>
            {canResend ? (
              <TouchableOpacity
                onPress={handleResendOTP}
                disabled={isResending}
              >
                <Text
                  style={[
                    styles.resendText,
                    isResending && styles.resendTextDisabled,
                  ]}
                >
                  {isResending ? "Resending..." : "Resend OTP"}
                </Text>
              </TouchableOpacity>
            ) : (
              <Text style={styles.timerText}>Resend OTP in {timer}s</Text>
            )}
          </View>

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            disabled={isLoading}
          >
            <Text style={styles.backButtonText}>Change Phone Number</Text>
          </TouchableOpacity>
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
  otpContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  otpInput: {
    width: 56,
    height: 64,
    borderWidth: 2,
    borderColor: COLORS.gray[300],
    borderRadius: 12,
    fontSize: 24,
    fontWeight: "600",
    backgroundColor: COLORS.gray[50],
    textAlign: "center",
  },
  otpInputFilled: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginBottom: 24,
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
  resendContainer: {
    alignItems: "center",
    marginBottom: 24,
  },
  resendText: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: "600",
  },
  resendTextDisabled: {
    color: COLORS.gray[400],
  },
  timerText: {
    color: COLORS.gray[500],
    fontSize: 16,
  },
  backButton: {
    alignItems: "center",
  },
  backButtonText: {
    color: COLORS.gray[500],
    fontSize: 16,
  },
});
