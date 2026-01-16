import { borderRadius, colors, spacing } from "../design-system";
import { StyleSheet } from 'react-native';

export const reviewStyles = {
  // card de review styles en dashboard
  card: {
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    marginBottom: spacing[4],
    backgroundColor: colors.neutral[900], // fondo oscuro
  },

  header: {
    display: 'flex',
    flexDirection: 'row', // avatar + info
    marginBottom: spacing[3],
    alignItems: 'flex-start',
    gap: spacing[3], // separación entre avatar y columna de nombre+rayos
  },

  avatar: {
    width: 40,
    height: 40,
    borderRadius: '50%',
    backgroundColor: colors.neutral[700],
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: '50%',
    objectFit: 'cover',
  },

  userInfo: {
    display: 'flex',
    flexDirection: 'column', // nombre arriba, rayos abajo
  },

  userName: {
    color: colors.neutral[0],
    fontWeight: 600,
    marginBottom: 4, // espacio entre nombre y rating
  },

  ratingRow: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2, // separa ligeramente los rayos del nombre
  },

rayWrapper: {
  marginRight: 2.5,
  paddingVertical: 5,
},

  ratingIcon: {
   height: 30,
    width: 25,
    objectFit: 'contain',
  },

  comment: {
    lineHeight: spacing[5],
    color: colors.neutral[0],
  },

  timeAgo: {
    marginLeft: spacing[3],
    opacity: 0.7,
    color: colors.neutral[0],
  },
};



type CreateStylesParams = {
  rayColor: string;
};

export const createStyles = ({ rayColor }: CreateStylesParams) =>
  // styles para la pantalla de crear review en app
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#000',
      paddingHorizontal: spacing[2],
    },

    closeBtn: {
      marginTop: spacing.lg,
      width: 40,
    },

    content: {
      flex: 1,
      marginTop: -35,
      paddingHorizontal: spacing[2],
      justifyContent: 'center',
    },
    
    title: {
      fontSize: 24,
      lineHeight: 40,
      letterSpacing: -1,
      fontWeight: '700',
      color: colors.neutral[50],
    },

    subtitle: {
      color: colors.neutral[300],
      marginBottom: 7,
    },

    raysRow: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: 26,
    },

    rayBase: {
      resizeMode: 'contain',
      tintColor: colors.neutral[600],
    },

    rayFilled: {
      position: 'absolute',
      resizeMode: 'contain',
      tintColor: rayColor,
    },

    textArea: {
      backgroundColor: '#000',
      color: colors.neutral[50],
      borderWidth: 1,
      borderColor: colors.neutral[700],
      minHeight: 160,
      textAlignVertical: 'top',
      paddingRight: 4,
    },

    footer: {
      paddingBottom: 10,
    },

    progress: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 15,
      paddingHorizontal: spacing[4],
    },

    progressBar: {
      flex: 1,
      height: 3,
      backgroundColor: colors.neutral[700],
      borderRadius: 2,
    },

    progressActive: {
      backgroundColor: colors.neutral[50],
    },

    buttonRow: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      paddingHorizontal: spacing[4],
    },

    nextButton: {
      backgroundColor: rayColor,
      width: 160,
    },

    thankYouContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },

    thankYouLogo: {
      width: 120,
      height: 120,
      marginBottom: spacing.lg,
    },

    thankYouTitle: {
      fontSize: 24,
      lineHeight: 40,
      letterSpacing: -1,
      fontWeight: '700',
      color: colors.neutral[50],
      marginBottom: spacing.xs,
    },

    thankYouSubtitle: {
      fontSize: 16,
      lineHeight: 24,
      color: colors.neutral[300],
      textAlign: 'center',
    },
  });

