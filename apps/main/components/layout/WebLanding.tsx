import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Platform,
} from "react-native";
import { Video } from "expo-av";
import SearchBar from "../ui/SearchBar";

const { width, height } = Dimensions.get("window");

interface WebLandingProps {
  // No action handlers needed for web version
}

export default function WebLanding({}: WebLandingProps) {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <View style={styles.container}>
      {/* Video Background */}
      <Video
        source={{
          uri: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
        }}
        style={styles.videoBackground}
        isLooping
        isMuted
        shouldPlay
        resizeMode="cover"
        onError={(error) => console.log("Video error:", error)}
        onLoad={() => console.log("Video loaded successfully")}
      />

      {/* Overlay for better text visibility */}
      <View style={styles.overlay} />

      {/* Navigation Bar */}
      <View style={styles.navbar}>
        <Text style={styles.logo}>Pulse</Text>
        <View style={styles.navLinks}>
          <TouchableOpacity style={styles.navButton}>
            <Text style={styles.navText}>Inicio</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navButton}>
            <Text style={styles.navText}>Acerca</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navButton}>
            <Text style={styles.navText}>Contacto</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Content */}
      <View style={styles.mainContent}>
        <View style={styles.heroSection}>
          <Text style={styles.heroTitle}>Descubre Pulse</Text>
          <Text style={styles.heroSubtitle}>
            La plataforma que conecta tus ideas con el mundo
          </Text>

          {/* Search Bar */}
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSearch={() => console.log("Search:", searchQuery)}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: "relative",
  },
  videoBackground: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    zIndex: -2,
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    zIndex: -1,
  },
  navbar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 80,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    backdropFilter: "blur(10px)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 40,
    zIndex: 10,
    ...Platform.select({
      web: {
        backdropFilter: "blur(10px)",
      },
    }),
  },
  logo: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
  },
  navLinks: {
    flexDirection: "row",
    gap: 30,
  },
  navButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  navText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "500",
  },
  mainContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  heroSection: {
    alignItems: "center",
    maxWidth: 800,
  },
  heroTitle: {
    fontSize: 48,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
    marginBottom: 16,
  },
  heroSubtitle: {
    fontSize: 20,
    color: "#fff",
    textAlign: "center",
    marginBottom: 40,
    opacity: 0.9,
  },
});
