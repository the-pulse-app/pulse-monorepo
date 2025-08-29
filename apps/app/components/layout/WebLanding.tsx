import React, { useState } from "react";
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Platform,
} from "react-native";
import { ResizeMode, Video } from "expo-av";
import SearchBar from "../ui/SearchBar";
import { useTheme, Text } from "../../design-system";

const { width, height } = Dimensions.get("window");

interface WebLandingProps {
  // No action handlers needed for web version
}

export default function WebLanding({}: WebLandingProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const theme = useTheme();

  return (
    <View style={styles.container}>
      {/* Video Background */}
      <Video
        source={{
          uri: "https://videos.pexels.com/video-files/3125907/3125907-uhd_2560_1440_25fps.mp4",
        }}
        style={styles.videoBackground}
        isLooping
        isMuted
        shouldPlay
        resizeMode={ResizeMode.CONTAIN}
        onError={(error) => console.log("Video error:", error)}
        onLoad={() => console.log("Video loaded successfully")}
      />

      {/* Overlay for better text visibility */}
      <View style={styles.overlay} />

      {/* Navigation Bar */}
      <View
        style={[
          styles.navbar,
          {
            backgroundColor: theme.colors.overlay.medium,
          },
        ]}
      >
        <Text variant="h3" color="inverse" style={{ fontWeight: "bold" }}>
          Pulse
        </Text>
        <View style={styles.navLinks}>
          <TouchableOpacity style={styles.navButton}>
            <Text variant="body-medium" color="inverse">
              Inicio
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navButton}>
            <Text variant="body-medium" color="inverse">
              Acerca
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navButton}>
            <Text variant="body-medium" color="inverse">
              Contacto
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Content */}
      <View style={styles.mainContent}>
        <View style={styles.heroSection}>
          <Text
            variant="display-medium"
            color="inverse"
            style={{
              textAlign: "center",
              marginBottom: theme.spacing[4],
            }}
          >
            Descubre Pulse
          </Text>
          <Text
            variant="body-large"
            color="inverse"
            style={{
              textAlign: "center",
              marginBottom: theme.spacing[10],
              opacity: 0.9,
            }}
          >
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
  navLinks: {
    flexDirection: "row",
    gap: 30,
  },
  navButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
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
});
