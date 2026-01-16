import { borderRadius, colors, spacing } from "../design-system";

export const reviewStyles = {
  // card de review styles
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
    marginRight: 2, // menor separación para que no se vea exagerado
  },

  ratingIcon: {
    width: 40,
    height: 40,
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
