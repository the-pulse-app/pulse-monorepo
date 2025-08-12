import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Dimensions,
  TouchableOpacity,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import Button from "../ui/Button";

const { width, height } = Dimensions.get("window");

interface MobileLandingProps {
  onEmpezar: () => void;
  onExplorar: () => void;
}

export default function MobileLanding({
  onEmpezar,
  onExplorar,
}: MobileLandingProps) {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>Pulse</Text>
        <TouchableOpacity style={styles.menuButton}>
          <Ionicons name="menu" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <View style={styles.heroContent}>
            <Text style={styles.heroTitle}>Bienvenido a Pulse</Text>
            <Text style={styles.heroSubtitle}>
              Conecta, descubre y explora un mundo de posibilidades
            </Text>

            {/* Main Action Buttons */}
            <View style={styles.buttonContainer}>
              <Button
                title="Empezar"
                onPress={onEmpezar}
                variant="primary"
                icon={<Ionicons name="arrow-forward" size={20} color="#fff" />}
              />

              <Button
                title="Explorar Pulse"
                onPress={onExplorar}
                variant="secondary"
                icon={
                  <Ionicons name="compass-outline" size={20} color="#fff" />
                }
              />
            </View>
          </View>
        </View>

        {/* Features Section */}
        <View style={styles.featuresSection}>
          <Text style={styles.sectionTitle}>¿Por qué Pulse?</Text>

          <View style={styles.featureGrid}>
            <View style={styles.featureCard}>
              <View style={styles.featureIcon}>
                <Ionicons name="flash" size={24} color="#007AFF" />
              </View>
              <Text style={styles.featureTitle}>Rápido</Text>
              <Text style={styles.featureDescription}>
                Acceso instantáneo a todo lo que necesitas
              </Text>
            </View>

            <View style={styles.featureCard}>
              <View style={styles.featureIcon}>
                <Ionicons name="people" size={24} color="#007AFF" />
              </View>
              <Text style={styles.featureTitle}>Conectado</Text>
              <Text style={styles.featureDescription}>
                Mantente conectado con tu comunidad
              </Text>
            </View>

            <View style={styles.featureCard}>
              <View style={styles.featureIcon}>
                <Ionicons name="shield-checkmark" size={24} color="#007AFF" />
              </View>
              <Text style={styles.featureTitle}>Seguro</Text>
              <Text style={styles.featureDescription}>
                Tu privacidad y seguridad son nuestra prioridad
              </Text>
            </View>

            <View style={styles.featureCard}>
              <View style={styles.featureIcon}>
                <Ionicons name="star" size={24} color="#007AFF" />
              </View>
              <Text style={styles.featureTitle}>Intuitivo</Text>
              <Text style={styles.featureDescription}>
                Diseñado para ser fácil de usar
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "rgba(0, 0, 0, 0.9)",
  },
  logo: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#fff",
  },
  menuButton: {
    padding: 8,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  heroSection: {
    minHeight: height * 0.7,
    backgroundColor: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    justifyContent: "center",
    paddingHorizontal: 20,
    background: "#667eea",
  },
  heroContent: {
    alignItems: "center",
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
    marginBottom: 12,
  },
  heroSubtitle: {
    fontSize: 18,
    color: "#fff",
    textAlign: "center",
    marginBottom: 40,
    opacity: 0.9,
    lineHeight: 24,
  },
  buttonContainer: {
    width: "100%",
    gap: 16,
  },
  featuresSection: {
    backgroundColor: "#f8f9fa",
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    textAlign: "center",
    marginBottom: 30,
  },
  featureGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 16,
  },
  featureCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: (width - 56) / 2,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#f0f7ff",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  featureDescription: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
    lineHeight: 16,
  },
});
