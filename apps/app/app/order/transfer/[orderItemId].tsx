import { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
  Modal,
  Image,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getOrderControllerGetMyActivitiesQueryKey,
  orderItemControllerTransferOrderItem,
} from '@pulse/api-client/react';

import {
  Text,
  TextInput,
  colors,
  spacing,
  borderRadius,
  fontWeights,
} from '@/design-system';
import { Avatar } from '../../../../app/components/ui/Avatar';
import { useAuth } from '../../../contexts/AuthContext';
import {
  useSearchUserByEmail,
  type SearchUserByEmailResult,
} from '@/hooks/useSearchUserByEmail';
import Button from '@/components/ui/Button';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export default function OrderItemIdScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const params = useLocalSearchParams<{
    orderItemId?: string;
    activityId?: string;
  }>();
  const orderItemId = params.orderItemId ?? '';
  const activityId = params.activityId ?? '';

  const [email, setEmail] = useState('');
  const [selectedUser, setSelectedUser] =
    useState<SearchUserByEmailResult | null>(null);
  const [stableUsers, setStableUsers] = useState<SearchUserByEmailResult[]>([]);
  const [hasBlurredEmail, setHasBlurredEmail] = useState(false);
  const [searchEnabled, setSearchEnabled] = useState(true);
  const [sheetStep, setSheetStep] = useState<'actions' | 'confirm'>('actions');
  const [successState, setSuccessState] = useState<{
    open: boolean;
    message?: string;
  }>({
    open: false,
  });
  const refreshPromiseRef = useRef<Promise<void> | null>(null);

  useEffect(() => {
    if (!selectedUser) return;
    setSheetStep('actions');
  }, [selectedUser]);

  const {
    users,
    isLoading,
    isError,
    error,
    hasSearched,
    minCharsReached,
    isSelfSearch,
  } = useSearchUserByEmail(email, searchEnabled);

  useEffect(() => {
    if (!searchEnabled || isLoading || isError) return;
    setStableUsers(users);
  }, [searchEnabled, isLoading, isError, users]);

  const transferMutation = useMutation({
    mutationFn: (recipientEmail: string) =>
      orderItemControllerTransferOrderItem(orderItemId, {
        email: recipientEmail,
      }),
  });

  const normalizedEmail = email.trim().toLowerCase();
  const currentUserEmail = user?.email?.trim().toLowerCase() ?? '';
  const isEmailFormatValid =
    normalizedEmail.length === 0 || EMAIL_REGEX.test(normalizedEmail);
  const shouldRunStrictEmailValidation =
    normalizedEmail.length >= 6 && normalizedEmail.includes('@');
  const showFormatError =
    hasBlurredEmail && shouldRunStrictEmailValidation && !isEmailFormatValid;

  const searchErrorMessage = useMemo(() => {
    const message =
      (error as any)?.response?.data?.message ??
      (error as any)?.message ??
      'No se pudo buscar usuarios.';
    return typeof message === 'string'
      ? message
      : 'No se pudo buscar usuarios.';
  }, [error]);

  const mapTransferError = (transferError: unknown) => {
    const status = (transferError as any)?.response?.status;
    const rawMessage =
      (transferError as any)?.response?.data?.message ??
      (transferError as any)?.message ??
      '';
    const message =
      typeof rawMessage === 'string' ? rawMessage.toLowerCase() : '';

    if (
      message.includes('recipient user not found') ||
      message.includes('no encontramos a la persona destinataria')
    ) {
      return 'No encontramos a la persona destinataria.';
    }
    if (
      message.includes('ticket already scanned') ||
      message.includes('ya fue escaneado')
    ) {
      return 'El ticket ya fue escaneado. No se puede transferir.';
    }
    if (
      message.includes('ticket does not belong') ||
      message.includes('no pertenece')
    ) {
      return 'Ya no sos el dueño del ticket.';
    }
    if (
      message.includes('cannot transfer ticket to yourself') ||
      message.includes('no te podés transferir') ||
      message.includes('no podes transferirte')
    ) {
      return 'No podés transferirte un ticket a vos mismo.';
    }
    if (status === 409 || status === 403) {
      return 'El ticket cambió de estado. Actualizá la lista y reintentá.';
    }

    return 'No pudimos transferir el ticket. Intentá de nuevo.';
  };

  const refreshTicketViews = async () => {
    await queryClient.invalidateQueries({
      predicate: (query) => {
        const firstKey = query.queryKey[0];
        return (
          typeof firstKey === 'string' &&
          (firstKey.startsWith('/order-items/') ||
            firstKey.startsWith('/tickets/'))
        );
      },
    });
    await queryClient.invalidateQueries({
      queryKey: getOrderControllerGetMyActivitiesQueryKey({ type: 'upcoming' }),
    });
    await queryClient.invalidateQueries({
      queryKey: getOrderControllerGetMyActivitiesQueryKey({ type: 'past' }),
    });
    await queryClient.invalidateQueries({
      queryKey: getOrderControllerGetMyActivitiesQueryKey(),
    });
    await queryClient.invalidateQueries({
      predicate: (query) => {
        const firstKey = query.queryKey[0];
        return typeof firstKey === 'string' && firstKey.startsWith('/orders/');
      },
    });
    await queryClient.refetchQueries({
      queryKey: getOrderControllerGetMyActivitiesQueryKey({ type: 'upcoming' }),
    });
    await queryClient.refetchQueries({
      queryKey: getOrderControllerGetMyActivitiesQueryKey({ type: 'past' }),
    });
  };

  const handleConfirmTransfer = async (recipient: SearchUserByEmailResult) => {
    if (!orderItemId) return;
    const recipientEmail = recipient.email?.trim().toLowerCase() ?? '';

    if (!recipientEmail) {
      Alert.alert('No se pudo transferir', 'Seleccioná un usuario válido.');
      return;
    }

    if (recipientEmail === currentUserEmail) {
      Alert.alert(
        'No se pudo transferir',
        'No podés transferirte un ticket a vos mismo.',
      );
      return;
    }

    try {
      await transferMutation.mutateAsync(recipientEmail);
      setSelectedUser(null);
      setSuccessState({
        open: true,
        message: 'Tu ticket fue transferido exitosamente.',
      });
      refreshPromiseRef.current = refreshTicketViews();
    } catch (transferError) {
      Alert.alert('No se pudo transferir', mapTransferError(transferError));
    }
  };

  const handleSelectUser = (u: SearchUserByEmailResult) => {
    setSearchEnabled(false);
    setEmail(u.email);
    setHasBlurredEmail(true);
    setSelectedUser(u);
  };

  const displayedUsers = searchEnabled ? users : stableUsers;

  const confirmationName =
    selectedUser &&
    typeof selectedUser.name === 'string' &&
    selectedUser.name.trim().length > 0
      ? selectedUser.name
      : (selectedUser?.email ?? '');

  const getUserAvatarUrl = (u: SearchUserByEmailResult) => {
    const rawAvatar =
      (u as any)?.avatar ??
      (u as any)?.avatarUrl ??
      (u as any)?.userAvatarUrl ??
      (u as any)?.avatar_url ??
      (u as any)?.profileImageUrl ??
      null;

    return typeof rawAvatar === 'string' && rawAvatar.trim().length > 0
      ? rawAvatar
      : undefined;
  };

  const handleSuccessContinue = async () => {
    setSuccessState({ open: false });
    if (refreshPromiseRef.current) {
      void refreshPromiseRef.current;
    }
    if (activityId) {
      router.replace(`/activity/${activityId}/items`);
      return;
    }
    router.replace('/(tabs)/activities');
  };

  return (
    <View style={styles.screen}>
      {/* Top nav */}
      <View style={styles.headerNav}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.closeButton}
        >
          <Ionicons name="close" size={22} color={colors.neutral[0]} />
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text variant="h1" style={styles.title}>
          Transferir entrada
        </Text>

        <Text variant="body2" style={styles.subtitle}>
          Escribí el email y elegí un usuario de la lista.
        </Text>

        <TextInput
          value={email}
          onChangeText={(value) => {
            setSearchEnabled(true);
            setEmail(value);
            setSelectedUser(null);
          }}
          onBlur={() => setHasBlurredEmail(true)}
          placeholder="Email del usuario"
          autoCapitalize="none"
          keyboardType="email-address"
          autoCorrect={false}
          error={
            showFormatError ? 'Ingresá un email con formato válido.' : undefined
          }
        />

        {!minCharsReached && normalizedEmail.length > 0 && (
          <Text variant="body2" style={styles.hintText}>
            Escribi al menos 3 caracteres para buscar.
          </Text>
        )}

        {isSelfSearch && (
          <Text variant="body2" style={styles.errorText}>
            No podes transferirte el ticket a vos mismo.
          </Text>
        )}

        {isLoading && (
          <View style={styles.stateRow}>
            <ActivityIndicator size="small" color={colors.primary[500]} />
            <Text style={styles.loadingText}>Cargando...</Text>
          </View>
        )}

        <ScrollView
          style={styles.resultsList}
          contentContainerStyle={styles.resultsContent}
          showsVerticalScrollIndicator={false}
        >
          {hasSearched &&
            !isLoading &&
            !isError &&
            !isSelfSearch &&
            displayedUsers.length === 0 && (
              <Text style={styles.hintText}>No se encontro ningun usuario</Text>
            )}

          {isError && (
            <Text variant="body2" style={styles.errorText}>
              {searchErrorMessage}
            </Text>
          )}

          {displayedUsers.map((u) => {
            const selected = selectedUser?.userId === u.userId;

            return (
              <Pressable
                key={u.userId}
                style={[styles.userRow, selected && styles.userRowSelected]}
                onPress={() => handleSelectUser(u)}
                disabled={transferMutation.isPending}
              >
                <Avatar uri={getUserAvatarUrl(u)} size={40} />
                <View style={styles.userInfo}>
                  <Text
                    style={[
                      styles.userName,
                      selected && styles.userNameSelected,
                    ]}
                  >
                    {typeof u.name === 'string' && u.name.trim().length > 0
                      ? u.name
                      : 'Sin nombre'}
                  </Text>
                  <Text
                    variant="body2"
                    style={[
                      styles.userEmail,
                      selected && styles.userEmailSelected,
                    ]}
                  >
                    {u.email}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/*aparece solo si hay usuario seleccionado */}
      {!!selectedUser && (
        <View style={styles.sheetLayer}>
          <Pressable
            style={styles.sheetBackdrop}
            onPress={() => {
              if (transferMutation.isPending) return;
              setSelectedUser(null);
            }}
          />

          <View style={styles.sheet}>
            {/* Usuario seleccionado */}
            <View style={styles.sheetUserRow}>
              <Avatar uri={getUserAvatarUrl(selectedUser)} size={44} />
              <View style={styles.sheetUserInfo}>
                <Text style={styles.sheetUserName}>
                  {typeof selectedUser.name === 'string' &&
                  selectedUser.name.trim().length > 0
                    ? selectedUser.name
                    : 'Sin nombre'}
                </Text>
                <Text variant="body2" style={styles.sheetUserEmail}>
                  {selectedUser.email}
                </Text>
              </View>
            </View>

            {/* Confirm */}
            {sheetStep === 'confirm' && (
              <Text style={styles.sheetConfirmText}>
                Confirmar transferencia a{' '}
                <Text style={styles.sheetConfirmUser}>{confirmationName}</Text>?
              </Text>
            )}

            {/* Loading */}
            {transferMutation.isPending && (
              <View style={styles.sheetLoadingRow}>
                <ActivityIndicator size="small" color={colors.primary[400]} />
                <Text style={styles.sheetLoadingText}>Transfiriendo...</Text>
              </View>
            )}

            {/* Acciones */}
            <View style={styles.sheetActions}>
              <Button
                title="Cancelar"
                variant="transparent"
                size="large"
                style={[styles.sheetActionButton, styles.cancelActionButton]}
                onPress={() => {
                  if (transferMutation.isPending) return;

                  // si está confirmando, vuelve al paso anterior
                  if (sheetStep === 'confirm') setSheetStep('actions');
                  else setSelectedUser(null);
                }}
                disabled={transferMutation.isPending}
              />

              {sheetStep === 'actions' ? (
                <Button
                  title="Transferir"
                  variant="primary"
                  size="large"
                  style={styles.sheetActionButton}
                  onPress={() => setSheetStep('confirm')}
                  disabled={transferMutation.isPending}
                />
              ) : (
                <Button
                  title="Confirmar"
                  variant="primary"
                  size="large"
                  style={[
                    styles.sheetActionButton,
                    transferMutation.isPending && styles.sheetPrimaryDisabled,
                  ]}
                  onPress={() => void handleConfirmTransfer(selectedUser)}
                  loading={transferMutation.isPending}
                  disabled={transferMutation.isPending}
                />
              )}
            </View>
          </View>
        </View>
      )}

      <Modal
        visible={successState.open}
        animationType="fade"
        transparent
        statusBarTranslucent
        onRequestClose={() => void handleSuccessContinue()}
      >
        <View style={styles.successModalOverlay}>
          <View style={styles.successModalContent}>
            <View style={styles.successBody}>
              <Image
                source={require('../../../assets/Group.png')}
                style={styles.successImage}
                resizeMode="contain"
              />
              <Text variant="h1" style={styles.successTitle}>
                Ticket transferido
              </Text>
              <Text variant="body1" style={styles.successSubtitle}>
                {successState.message}
              </Text>
            </View>

            <View style={styles.successFooter}>
              <Button
                title="Ver mis items"
                variant="primary"
                size="large"
                fullWidth
                onPress={() => void handleSuccessContinue()}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.neutral[1000],
  },

  headerNav: {
    paddingTop: spacing[14],
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[2],
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },

  closeButton: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.full,
    backgroundColor: colors.overlay.white.soft,
    justifyContent: 'center',
    alignItems: 'center',
  },

  content: {
    flex: 1,
    paddingHorizontal: spacing[6],
    paddingTop: spacing[2],
    paddingBottom: spacing[6],
  },

  title: { color: colors.neutral[0] },
  subtitle: {
    color: colors.neutral[400],
    marginTop: spacing[1],
    marginBottom: spacing[4],
  },

  hintText: { color: colors.neutral[400] },
  errorText: { color: colors.error[500] },

  stateRow: { flexDirection: 'row', alignItems: 'center', gap: spacing[2] },
  loadingText: { color: colors.neutral[200] },

  resultsList: { flex: 1, marginTop: spacing[3] },
  resultsContent: { gap: spacing[2], paddingBottom: spacing[12] },

  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[3],
    borderRadius: borderRadius['2xl'],
    backgroundColor: colors.neutral[900],
    borderWidth: 1,
    borderColor: colors.neutral[800],
  },

  userRowSelected: {
    backgroundColor: colors.primary[400],
    borderColor: colors.primary[500],
  },

  userInfo: { gap: 2, flex: 1 },
  userName: { color: colors.neutral[0] },
  userEmail: { color: colors.neutral[300] },
  userNameSelected: { color: colors.neutral[1000] },
  userEmailSelected: { color: colors.neutral[700] },

  sheetLayer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    backgroundColor: colors.overlay.black.strong,
  },
  sheetBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },

  sheet: {
    zIndex: 2,
    elevation: 2,
    paddingHorizontal: spacing[6],
    paddingTop: spacing[4],
    paddingBottom: spacing[8],
    backgroundColor: colors.neutral[900],
    borderTopLeftRadius: borderRadius['3xl'],
    borderTopRightRadius: borderRadius['3xl'],
    borderTopWidth: 1,
    borderColor: colors.neutral[800],
  },

  sheetUserRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    marginBottom: spacing[4],
  },

  sheetUserInfo: {
    flex: 1,
    gap: 2,
  },

  sheetUserName: {
    color: colors.neutral[0],
    fontWeight: fontWeights.bold,
  },

  sheetUserEmail: {
    color: colors.neutral[300],
  },

  sheetActions: {
    flexDirection: 'row',
    gap: spacing[3],
  },

  sheetActionButton: {
    flex: 1,
  },
  cancelActionButton: {
    backgroundColor: colors.neutral[800],
  },

  sheetConfirmText: {
    color: colors.neutral[200],
    marginBottom: spacing[4],
    lineHeight: 20,
  },

  sheetConfirmUser: {
    color: colors.primary[400], // lime suave
    fontWeight: fontWeights.bold,
  },

  sheetLoadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    marginBottom: spacing[3],
  },

  sheetLoadingText: {
    color: colors.neutral[200],
  },

  sheetPrimaryDisabled: {
    opacity: 0.6,
  },

  successModalOverlay: {
    flex: 1,
    backgroundColor: colors.primary[900],
  },
  successModalContent: {
    flex: 1,
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[8],
  },
  successBody: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  successImage: {
    width: 120,
    height: 120,
    marginBottom: spacing[6],
  },
  successTitle: {
    color: colors.neutral[50],
    marginBottom: spacing[2],
    textAlign: 'center',
  },
  successSubtitle: {
    color: colors.neutral[300],
    textAlign: 'center',
  },
  successFooter: {
    paddingBottom: spacing[4],
  },
});
