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
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  activityControllerFindUpcomingActivities,
  getActivityControllerFindUpcomingActivitiesQueryKey,
} from '@pulse/api-client/react';
import { borderRadius, colors, spacing, Text } from '../../design-system';

const balance = '24';
const expiringCredits = '8';
const expiryDate = '27 de marzo de 2026';
const issuer = 'Banco Galicia';

const movements = [
  {
    title: 'Crédito mensual',
    subtitle: 'Banco Galicia · 12 mar',
    amount: '+12 Créditos',
    tone: 'credit' as const,
    icon: 'arrow-down-outline',
  },
  {
    title: 'Running Club Costanera',
    subtitle: 'Canje · 10 mar',
    amount: '-6 Créditos',
    tone: 'debit' as const,
    icon: 'arrow-up-outline',
  },
  {
    title: 'Reintegro por cancelación',
    subtitle: 'Banco Galicia · 01 mar',
    amount: '+3 Créditos',
    tone: 'credit' as const,
    icon: 'swap-vertical-outline',
  },
  {
    title: 'Escalada indoor Palermo',
    subtitle: 'Canje parcial · 22 feb',
    amount: '-5 Créditos',
    tone: 'debit' as const,
    icon: 'arrow-up-outline',
  },
] as const;

const fullMovements = [
  ...movements,
  {
    title: 'Carga trimestral',
    subtitle: 'Banco Galicia · 18 feb',
    amount: '+20 Créditos',
    tone: 'credit' as const,
    icon: 'add-outline',
  },
  {
    title: 'Senderismo Bariloche',
    subtitle: 'Canje · 14 feb',
    amount: '-4 Créditos',
    tone: 'debit' as const,
    icon: 'arrow-up-outline',
  },
  {
    title: 'Crédito por desempeño',
    subtitle: 'Banco Galicia · 08 feb',
    amount: '+10 Créditos',
    tone: 'credit' as const,
    icon: 'sparkles-outline',
  },
  {
    title: 'Surftrip Brasil',
    subtitle: 'Canje · 02 feb',
    amount: '-7 Créditos',
    tone: 'debit' as const,
    icon: 'arrow-up-outline',
  },
  {
    title: 'Retorno por vencimiento',
    subtitle: 'Banco Galicia · 31 ene',
    amount: '+2 Créditos',
    tone: 'credit' as const,
    icon: 'refresh-outline',
  },
  {
    title: 'Snowhike',
    subtitle: 'Canje · 26 ene',
    amount: '-5 Créditos',
    tone: 'debit' as const,
    icon: 'arrow-up-outline',
  },
] as const;

export default function Wallet() {
  const insets = useSafeAreaInsets();
  const [showAllMovements, setShowAllMovements] = React.useState(false);
  const topPadding =
    Platform.OS === 'web' ? spacing[6] : insets.top + spacing[4];
  const modalTopPadding =
    Platform.OS === 'web' ? spacing[6] : insets.top + spacing[3];

  const { data: upcomingActivitiesData, isPending: upcomingLoading } = useQuery(
    {
      queryKey: getActivityControllerFindUpcomingActivitiesQueryKey(),
      queryFn: () => activityControllerFindUpcomingActivities(),
    },
  );

  const suggestedActivities =
    upcomingActivitiesData?.activities?.slice(0, 4) ?? [];

  return (
    <View style={[styles.container, { paddingTop: topPadding }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <View style={styles.balanceRow}>
            <Text variant="h0" color="inverse" style={styles.balanceValue}>
              {balance}
            </Text>
            <Text variant="h1" color="inverse" style={styles.balanceUnit}>
              Créditos
            </Text>
          </View>

          <Text variant="body2" color="muted" style={styles.expiryLine}>
            {expiringCredits} Créditos vencen el {expiryDate}
          </Text>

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
          <View style={styles.movementList}>
            {movements.map((movement, index) => {
              const isLastVisible = index === movements.length - 1;

              return (
                <View
                  key={`${movement.title}-${movement.subtitle}`}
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
                      name={movement.icon as any}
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
              );
            })}
          </View>
          <View style={styles.fade} pointerEvents="none" />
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

        {upcomingLoading ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color={colors.primary[500]} />
            <Text variant="body2" color="muted">
              Cargando actividades...
            </Text>
          </View>
        ) : null}

        <View style={styles.activityGrid}>
          {suggestedActivities.map((activity: any) => {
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
            {fullMovements.slice(0, 10).map((movement) => (
              <View
                key={`${movement.title}-${movement.subtitle}`}
                style={styles.movementRow}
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
                    name={movement.icon as any}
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
            ))}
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
  balanceUnit: {
    marginBottom: spacing[1.5],
    letterSpacing: -1.2,
    fontSize: 30,
    lineHeight: 32,
  },
  expiryLine: {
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
    maxHeight: 238,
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
    height: 34,
    backgroundColor: 'rgba(10, 10, 10, 0.95)',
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
