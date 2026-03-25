import React from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  useActivityControllerFindUpcomingActivities,
  useLedgerControllerGetMyLedger,
  type LedgerEntryResponseDto,
} from '@pulse/api-client/react';
import { useAuth } from '../../contexts/AuthContext';
import { borderRadius, colors, spacing, Text } from '../../design-system';
import { ActivityCardSkeleton } from '../../components/cards';

type WalletMovement = {
  id: string;
  title: string;
  subtitle: string;
  amount: string;
  tone: 'credit' | 'debit';
  icon:
    | 'arrow-down-outline'
    | 'arrow-up-outline'
    | 'swap-vertical-outline'
    | 'add-outline'
    | 'sparkles-outline'
    | 'refresh-outline';
};

function formatMovementDate(value: string) {
  return new Date(value).toLocaleDateString('es-AR', {
    day: '2-digit',
    month: 'short',
  });
}

function toWalletMovement(entry: LedgerEntryResponseDto): WalletMovement {
  switch (entry.type) {
    case 'grant':
      return {
        id: entry.id,
        title: 'Créditos asignados',
        subtitle: `Pulse Credits · ${formatMovementDate(entry.createdAt)}`,
        amount: `+${entry.amount} Créditos`,
        tone: 'credit',
        icon: 'arrow-down-outline',
      };
    case 'redemption':
      return {
        id: entry.id,
        title: 'Canje de experiencia',
        subtitle: `Uso de créditos · ${formatMovementDate(entry.createdAt)}`,
        amount: `-${entry.amount} Créditos`,
        tone: 'debit',
        icon: 'arrow-up-outline',
      };
    case 'expiration_return':
      return {
        id: entry.id,
        title: 'Retorno por expiración',
        subtitle: `Ajuste de saldo · ${formatMovementDate(entry.createdAt)}`,
        amount: `-${entry.amount} Créditos`,
        tone: 'debit',
        icon: 'refresh-outline',
      };
    case 'manual_adjustment':
      return {
        id: entry.id,
        title: 'Ajuste manual',
        subtitle: `Pulse Credits · ${formatMovementDate(entry.createdAt)}`,
        amount: `${entry.amount > 0 ? '+' : ''}${entry.amount} Créditos`,
        tone: entry.amount >= 0 ? 'credit' : 'debit',
        icon: 'swap-vertical-outline',
      };
    case 'funding':
    default:
      return {
        id: entry.id,
        title: 'Carga de créditos',
        subtitle: `Pulse Credits · ${formatMovementDate(entry.createdAt)}`,
        amount: `+${entry.amount} Créditos`,
        tone: 'credit',
        icon: 'add-outline',
      };
  }
}

export default function Wallet() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { session, userProfile, profileLoading } = useAuth();
  const [showAllMovements, setShowAllMovements] = React.useState(false);
  const topPadding =
    Platform.OS === 'web' ? spacing[6] : insets.top + spacing[4];
  const modalTopPadding =
    Platform.OS === 'web' ? spacing[6] : insets.top + spacing[3];
  const hasActiveLedger = Boolean(
    userProfile?.ledgerId && !userProfile?.unassignedAt,
  );

  const { data: upcomingActivitiesData, isPending: upcomingLoading } =
    useActivityControllerFindUpcomingActivities(undefined, {
      query: {
        enabled: Boolean(session && hasActiveLedger),
      },
    });
  const { data: ledgerData, isPending: ledgerLoading } =
    useLedgerControllerGetMyLedger({
      query: {
        enabled: Boolean(session && hasActiveLedger),
      },
    });

  const suggestedActivities =
    upcomingActivitiesData?.activities?.slice(0, 4) ?? [];
  const movements = React.useMemo(
    () => (ledgerData?.entries ?? []).slice(0, 4).map(toWalletMovement),
    [ledgerData?.entries],
  );
  const fullMovements = React.useMemo(
    () => (ledgerData?.entries ?? []).slice(0, 10).map(toWalletMovement),
    [ledgerData?.entries],
  );
  const balance = String(ledgerData?.balance ?? 0);
  const issuer = userProfile?.name || userProfile?.firstName || 'Pulse Credits';

  const handleActivityPress = (activityId: string) => {
    router.push(`/activity/${activityId}`);
  };

  if (session && !profileLoading && !hasActiveLedger) {
    return (
      <View style={[styles.container, { paddingTop: topPadding }]}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.placeholderContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.placeholderCard}>
            <View style={styles.placeholderIcon}>
              <Ionicons
                name="wallet-outline"
                size={32}
                color={colors.primary[500]}
              />
            </View>

            <Text variant="h2" color="inverse" style={styles.placeholderTitle}>
              Pulse MOVE
            </Text>

            <Text
              variant="body1"
              color="muted"
              style={styles.placeholderDescription}
            >
              Pulse MOVE es la billetera de créditos que tu empresa puede usar
              para asignarte saldo y habilitar canjes de experiencias.
            </Text>

            <View style={styles.placeholderList}>
              <View style={styles.placeholderListItem}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={18}
                  color={colors.primary[500]}
                />
                <Text
                  variant="body2"
                  color="inverse"
                  style={styles.placeholderListText}
                >
                  Recibí créditos de tu empresa en un solo lugar.
                </Text>
              </View>
              <View style={styles.placeholderListItem}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={18}
                  color={colors.primary[500]}
                />
                <Text
                  variant="body2"
                  color="inverse"
                  style={styles.placeholderListText}
                >
                  SeguÍ tus movimientos y próximos eventos disponibles.
                </Text>
              </View>
              <View style={styles.placeholderListItem}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={18}
                  color={colors.primary[500]}
                />
                <Text
                  variant="body2"
                  color="inverse"
                  style={styles.placeholderListText}
                >
                  Cuando tu empresa te asigne un plan, vas a ver tu saldo acá.
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.placeholderButton}
              activeOpacity={0.85}
              onPress={() => router.push('/explore')}
            >
              <Text variant="body2" color="inverse">
                Explorar experiencias
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: topPadding }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          {ledgerLoading ? (
            <>
              <View style={styles.balanceRow}>
                <View style={[styles.balanceSkeletonValue, styles.skeleton]} />
                <View style={[styles.balanceSkeletonUnit, styles.skeleton]} />
              </View>

              <View style={[styles.expirySkeleton, styles.skeleton]} />
            </>
          ) : (
            <>
              <View style={styles.balanceRow}>
                <Text variant="h0" color="inverse" style={styles.balanceValue}>
                  {balance}
                </Text>
                <Text variant="h1" color="inverse" style={styles.balanceUnit}>
                  Créditos
                </Text>
              </View>

              <Text variant="body2" color="muted" style={styles.expiryLine}>
                {`${ledgerData?.entries?.length ?? 0} movimientos registrados en tu wallet`}
              </Text>
            </>
          )}

          <View style={styles.issuerRow}>
            <Ionicons
              name="business-outline"
              size={16}
              color={colors.neutral[300]}
            />
            <Text variant="body2" color="inverse" style={styles.issuerText}>
              Otorgados por {issuer}
            </Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text variant="h3" color="inverse">
            Movimientos
          </Text>
          <TouchableOpacity onPress={() => setShowAllMovements(true)}>
            <Text variant="body2" color="brand">
              Ver todo
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.movementFrame}>
          {ledgerLoading ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color={colors.primary[500]} />
              <Text variant="body2" color="muted">
                Cargando movimientos...
              </Text>
            </View>
          ) : movements.length ? (
            <>
              <View style={styles.movementList}>
                {movements.map((movement, index) => {
                  const isLastVisible =
                    movements.length > 3 && index === movements.length - 1;

                  return (
                    <View
                      key={movement.id}
                      style={[
                        styles.movementRow,
                        isLastVisible && styles.movementRowFaded,
                      ]}
                    >
                      <View
                        style={[
                          styles.movementIcon,
                          movement.tone === 'credit'
                            ? styles.movementIconCredit
                            : styles.movementIconDebit,
                        ]}
                      >
                        <Ionicons
                          name={movement.icon}
                          size={16}
                          color={
                            movement.tone === 'credit'
                              ? colors.success[300]
                              : colors.primary[500]
                          }
                        />
                      </View>

                      <View style={styles.movementBody}>
                        <Text variant="body1" color="inverse">
                          {movement.title}
                        </Text>
                        <Text
                          variant="caption"
                          color="muted"
                          style={styles.movementSubtitle}
                        >
                          {movement.subtitle}
                        </Text>
                      </View>

                      <Text
                        variant="body1"
                        color={
                          movement.tone === 'credit' ? 'success' : 'inverse'
                        }
                        style={styles.movementAmount}
                      >
                        {movement.amount}
                      </Text>
                    </View>
                  );
                })}
              </View>
              <LinearGradient
                pointerEvents="none"
                colors={[
                  'rgba(10, 10, 10, 0)',
                  'rgba(10, 10, 10, 0.72)',
                  'rgba(10, 10, 10, 0.96)',
                ]}
                style={styles.fade}
              />
            </>
          ) : (
            <Text variant="body2" color="muted" style={styles.emptyCopy}>
              Todavía no tenés movimientos en tu wallet.
            </Text>
          )}
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text variant="h3" color="inverse">
              Eventos próximos
            </Text>
            <Text variant="body2" color="muted" style={styles.sectionCopy}>
              Actividades disponibles para usar tus Créditos
            </Text>
          </View>
        </View>

        <View style={styles.activityGrid}>
          {upcomingLoading
            ? Array.from({ length: 4 }).map((_, index) => (
                <ActivityCardSkeleton key={index} />
              ))
            : suggestedActivities.map((activity: any) => {
                const banner =
                  (typeof activity.banner === 'string'
                    ? activity.banner
                    : activity.banner?.url) ||
                  'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&h=500&fit=crop';
                const date = new Date(activity.date ?? activity.startDate);
                const dayLabel = `${date.getDate()} días`;
                const location =
                  activity.locationName ||
                  activity.location?.address
                    ?.split(',')
                    .slice(-2)
                    .join(',')
                    .trim() ||
                  'Ubicación por confirmar';

                return (
                  <TouchableOpacity
                    key={activity.id}
                    style={styles.activityCard}
                    activeOpacity={0.85}
                    onPress={() => handleActivityPress(activity.id)}
                  >
                    <View style={styles.activityImageWrap}>
                      <Image
                        source={{ uri: banner }}
                        style={styles.activityImage}
                        contentFit="cover"
                      />
                      <View style={styles.activityImageOverlay} />
                      <View style={styles.activityFooter}>
                        <View style={styles.activityCopy}>
                          <Text
                            variant="body1"
                            color="inverse"
                            style={styles.activityTitle}
                            numberOfLines={2}
                          >
                            {activity.title}
                          </Text>
                          <Text
                            variant="caption"
                            color="inverse"
                            style={styles.activityLocation}
                          >
                            {location}
                          </Text>
                        </View>

                        <View style={styles.activityMeta}>
                          <Text
                            variant="caption"
                            color="inverse"
                            style={styles.activityDays}
                          >
                            {dayLabel}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
        </View>
      </ScrollView>

      <Modal
        visible={showAllMovements}
        animationType="slide"
        onRequestClose={() => setShowAllMovements(false)}
      >
        <View
          style={[
            styles.modalScreen,
            {
              paddingTop: modalTopPadding,
              paddingBottom:
                Platform.OS === 'web' ? spacing[6] : insets.bottom + spacing[4],
            },
          ]}
        >
          <View style={styles.modalHeader}>
            <View>
              <Text variant="h3" color="inverse">
                Todos los movimientos
              </Text>
              <Text variant="body2" color="muted" style={styles.modalCopy}>
                Historial reciente de Créditos acreditados y usados.
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => setShowAllMovements(false)}
              style={styles.modalClose}
              activeOpacity={0.8}
            >
              <Ionicons name="close" size={18} color={colors.neutral[100]} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.modalScroll}
            contentContainerStyle={styles.modalScrollContent}
            showsVerticalScrollIndicator={false}
          >
            {fullMovements.length ? (
              fullMovements.map((movement) => (
                <View key={movement.id} style={styles.movementRow}>
                  <View
                    style={[
                      styles.movementIcon,
                      movement.tone === 'credit'
                        ? styles.movementIconCredit
                        : styles.movementIconDebit,
                    ]}
                  >
                    <Ionicons
                      name={movement.icon}
                      size={16}
                      color={
                        movement.tone === 'credit'
                          ? colors.success[300]
                          : colors.primary[500]
                      }
                    />
                  </View>

                  <View style={styles.movementBody}>
                    <Text variant="body1" color="inverse">
                      {movement.title}
                    </Text>
                    <Text
                      variant="caption"
                      color="muted"
                      style={styles.movementSubtitle}
                    >
                      {movement.subtitle}
                    </Text>
                  </View>

                  <Text
                    variant="body1"
                    color={movement.tone === 'credit' ? 'success' : 'inverse'}
                    style={styles.movementAmount}
                  >
                    {movement.amount}
                  </Text>
                </View>
              ))
            ) : (
              <Text variant="body2" color="muted" style={styles.emptyCopy}>
                Todavía no hay movimientos para mostrar.
              </Text>
            )}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral[1000],
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing[5],
    paddingBottom: 120,
    gap: spacing[5],
  },
  placeholderContent: {
    flexGrow: 1,
    paddingHorizontal: spacing[5],
    paddingBottom: 120,
    justifyContent: 'center',
  },
  placeholderCard: {
    borderRadius: borderRadius['3xl'],
    borderWidth: 1,
    borderColor: colors.overlay.white.subtle,
    backgroundColor: colors.overlay.white.subtle,
    paddingHorizontal: spacing[5],
    paddingVertical: spacing[6],
    gap: spacing[4],
  },
  placeholderIcon: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(190, 255, 0, 0.1)',
  },
  placeholderTitle: {
    marginTop: spacing[1],
  },
  placeholderDescription: {
    lineHeight: 22,
  },
  placeholderList: {
    gap: spacing[3],
  },
  placeholderListItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[2],
  },
  placeholderListText: {
    flex: 1,
    lineHeight: 20,
  },
  placeholderButton: {
    marginTop: spacing[2],
    minHeight: 48,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary[500],
    paddingHorizontal: spacing[4],
  },
  hero: {
    backgroundColor: colors.neutral[1000],
    borderBottomWidth: 1,
    borderBottomColor: colors.overlay.white.subtle,
    paddingBottom: spacing[5],
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing[3],
  },
  balanceValue: {
    fontSize: 72,
    lineHeight: 74,
    letterSpacing: -3,
  },
  balanceSkeletonValue: {
    width: 128,
    height: 74,
    borderRadius: borderRadius.lg,
  },
  balanceUnit: {
    marginBottom: spacing[1.5],
    letterSpacing: -1.2,
    fontSize: 30,
    lineHeight: 32,
  },
  balanceSkeletonUnit: {
    width: 118,
    height: 32,
    borderRadius: borderRadius.md,
    marginBottom: spacing[1.5],
  },
  expiryLine: {
    marginTop: spacing[2],
  },
  expirySkeleton: {
    width: '74%',
    height: 16,
    borderRadius: borderRadius.sm,
    marginTop: spacing[2],
  },
  issuerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    marginTop: spacing[2],
  },
  issuerText: {
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[4],
  },
  sectionCopy: {
    marginTop: spacing[1],
  },
  emptyCopy: {
    paddingVertical: spacing[4],
  },
  movementFrame: {
    position: 'relative',
    borderRadius: borderRadius['2xl'],
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
  movementList: {
    gap: spacing[2],
    paddingTop: spacing[1],
    paddingBottom: spacing[2],
    backgroundColor: 'transparent',
    maxHeight: 304,
  },
  movementRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[3],
    paddingVertical: spacing[2.5],
  },
  movementRowFaded: {
    opacity: 0.5,
  },
  movementIcon: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  movementIconCredit: {
    backgroundColor: 'rgba(90, 220, 128, 0.14)',
  },
  movementIconDebit: {
    backgroundColor: colors.overlay.white.subtle,
  },
  movementBody: {
    flex: 1,
    gap: spacing[0.5],
    paddingTop: spacing[0.5],
  },
  movementSubtitle: {
    opacity: 0.75,
  },
  movementAmount: {
    minWidth: 110,
    textAlign: 'right',
    paddingTop: spacing[1],
  },
  fade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 64,
  },
  modalScreen: {
    flex: 1,
    backgroundColor: colors.neutral[1000],
    paddingHorizontal: spacing[5],
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing[4],
    marginBottom: spacing[4],
  },
  modalCopy: {
    marginTop: spacing[1],
    maxWidth: 260,
  },
  modalClose: {
    width: 34,
    height: 34,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.overlay.white.subtle,
    borderWidth: 1,
    borderColor: colors.overlay.white.soft,
  },
  modalScroll: {
    flex: 1,
  },
  modalScrollContent: {
    gap: spacing[2],
    paddingBottom: spacing[3],
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  skeleton: {
    backgroundColor: colors.overlay.white.subtle,
  },
  activityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[3],
  },
  activityCard: {
    width: '48%',
    height: 250,
    borderRadius: borderRadius['3xl'],
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.overlay.white.subtle,
    backgroundColor: colors.overlay.white.subtle,
  },
  activityImageWrap: {
    flex: 1,
    backgroundColor: colors.neutral[900],
    padding: spacing[3],
  },
  activityImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.neutral[800],
  },
  activityImageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.22)',
  },
  activityFooter: {
    position: 'absolute',
    left: spacing[3],
    right: spacing[3],
    bottom: spacing[3],
    zIndex: 2,
    minHeight: 72,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2.5],
    borderRadius: borderRadius['2xl'],
    backgroundColor: 'rgba(36, 33, 29, 0.86)',
  },
  activityCopy: {
    flex: 1,
    gap: 2,
    paddingRight: spacing[2],
  },
  activityTitle: {
    textTransform: 'uppercase',
    fontWeight: '800',
    fontSize: 16,
    lineHeight: 18,
  },
  activityLocation: {
    opacity: 0.82,
  },
  activityMeta: {
    alignItems: 'flex-end',
    gap: 2,
  },
  activityDays: {
    opacity: 0.82,
  },
});
