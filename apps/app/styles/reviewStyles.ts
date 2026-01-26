import { borderRadius, colors, spacing } from "../design-system";

export const reviewStyles = {
  // card de review styles en dashboard
  card: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
  },

  header: {
    display: 'flex',
    flexDirection: 'column', // avatar + info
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
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[1],
    display: 'flex',
    flexDirection: 'row', // nombre a la izquierda, rayos a la derecha
    alignItems: 'center',
    gap: spacing[2],
  },

  userName: {
    marginBottom: 4, // espacio entre nombre y rating
  },

  ratingRow: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
    // marginTop: 2, // separa ligeramente los rayos del nombre
  },
  rayWrapper: {
    marginRight: 2.5,
    paddingVertical: 5,
  },
  ratingIconRow: {
    height: 15,
    width: 10,
    objectFit: 'contain',
  },
  ratingIcon: {
    height: 30,
    width: 25,
    objectFit: 'contain',
  },

  timeAgo: {
    marginLeft: spacing[3],
  },
};
