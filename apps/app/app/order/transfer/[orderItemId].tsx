import { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  TextInput,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Alert,
  ScrollView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getOrderControllerGetMyActivitiesQueryKey,
  ticketControllerTransferTicket,
} from '@pulse/api-client/react';

import { Text, colors, spacing } from '@/design-system';
import { Avatar } from '../../../../app/components/ui/Avatar';
import { useAuth } from '../../../contexts/AuthContext';
import {
  useSearchUserByEmail,
  type SearchUserByEmailResult,
} from '@/hooks/useSearchUserByEmail';
import { Toast } from '../../../components/ui/Toast';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export default function OrderItemIdScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const params = useLocalSearchParams<{
    orderItemId?: string;
  }>();
  const orderItemId = params.orderItemId ?? '';

  const [email, setEmail] = useState('');
  const [selectedUser, setSelectedUser] =
    useState<SearchUserByEmailResult | null>(null);
  const [pendingConfirmationUser, setPendingConfirmationUser] =
    useState<SearchUserByEmailResult | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [hasBlurredEmail, setHasBlurredEmail] = useState(false);
  const [sheetStep, setSheetStep] = useState<'actions' | 'confirm'>('actions');
  const [toastState, setToastState] = useState<{ open: boolean; message?: string }>({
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
  } = useSearchUserByEmail(email, true);

  const transferMutation = useMutation({
    mutationFn: (recipientEmail: string) =>
      ticketControllerTransferTicket(orderItemId, { email: recipientEmail }),
  });

  const normalizedEmail = email.trim().toLowerCase();
  const currentUserEmail = user?.email?.trim().toLowerCase() ?? '';
  const isEmailFormatValid =
    normalizedEmail.length === 0 || EMAIL_REGEX.test(normalizedEmail);
  const showFormatError = hasBlurredEmail && !isEmailFormatValid;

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

    if (message.includes('recipient user not found')) {
      return 'Usuario no encontrado.';
    }
    if (message.includes('ticket already scanned')) {
      return 'Ticket ya escaneado. No se puede transferir.';
    }
    if (message.includes('ticket does not belong')) {
      return 'Ya no sos el dueño del ticket.';
    }
    if (message.includes('cannot transfer ticket to yourself')) {
      return 'No podes transferirte un ticket a vos mismo.';
    }
    if (status === 409 || status === 403) {
      return 'El ticket cambio de estado. Actualiza la lista y reintenta.';
    }

    return 'No pudimos transferir el ticket. Intenta de nuevo.';
  };

  const refreshTicketViews = async () => {
    await queryClient.invalidateQueries({
      predicate: (query) => {
        const firstKey = query.queryKey[0];
        return (
          typeof firstKey === 'string' &&
          (firstKey.startsWith('/order-items/') || firstKey.startsWith('/tickets/'))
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
    if (normalizedEmail === currentUserEmail) return;

    try {
      await transferMutation.mutateAsync(recipient.email);
      setToastState({
        open: true,
        message: 'Transferencia exitosa. El ticket fue transferido correctamente.',
      });
      refreshPromiseRef.current = refreshTicketViews();
    } catch (transferError) {
      Alert.alert('No se pudo transferir', mapTransferError(transferError));
    }
  };

  const handleSelectUser = (u: SearchUserByEmailResult) => {
    setEmail(u.email);
    setHasBlurredEmail(true);
    setSelectedUser(u);
    setPendingConfirmationUser(u);
    setShowConfirmModal(false);
  };

  useEffect(() => {
    if (!pendingConfirmationUser) return;

    const timer = setTimeout(() => {
      setShowConfirmModal(true);
    }, 1000);

    return () => clearTimeout(timer);
  }, [pendingConfirmationUser]);

  const confirmationName =
    pendingConfirmationUser &&
    typeof pendingConfirmationUser.name === 'string' &&
    pendingConfirmationUser.name.trim().length > 0
      ? pendingConfirmationUser.name
      : (pendingConfirmationUser?.email ?? '');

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

  const handleToastClose = async () => {
    setToastState({ open: false });
    if (refreshPromiseRef.current) {
      await refreshPromiseRef.current;
    }
    router.replace('/(tabs)/activities');
  };

  useEffect(() => {
    if (!toastState.open) return;
    const timer = setTimeout(() => {
      void handleToastClose();
    }, 3000);
    return () => clearTimeout(timer);
  }, [toastState.open]);

  return (
    <View style={styles.screen}>
      {/* Top nav */}
      <View style={styles.headerNav}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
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
            setEmail(value);
            setSelectedUser(null); 
          }}
          onBlur={() => setHasBlurredEmail(true)}
          placeholder="Email del usuario"
          placeholderTextColor={colors.neutral[500]}
          autoCapitalize="none"
          keyboardType="email-address"
          autoCorrect={false}
          style={[styles.input, showFormatError && styles.inputError]}
        />
  
        {showFormatError && (
          <Text variant="body2" style={styles.errorText}>
            Ingresa un email con formato valido.
          </Text>
        )}
  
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
            users.length === 0 && (
              <Text style={styles.hintText}>No se encontro ningun usuario</Text>
            )}
  
          {isError && (
            <Text variant="body2" style={styles.errorText}>
              {searchErrorMessage}
            </Text>
          )}
  
          {users.map((u) => {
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
                    style={[styles.userName, selected && styles.userNameSelected]}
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
            style={StyleSheet.absoluteFillObject}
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
              <TouchableOpacity
                style={[styles.sheetButton, styles.sheetCancel]}
                onPress={() => {
                  if (transferMutation.isPending) return;
  
                  // si está confirmando, vuelve al paso anterior
                  if (sheetStep === 'confirm') setSheetStep('actions');
                  else setSelectedUser(null);
                }}
                disabled={transferMutation.isPending}
              >
                <Text style={styles.sheetCancelText}>Cancelar</Text>
              </TouchableOpacity>
  
              {sheetStep === 'actions' ? (
                <TouchableOpacity
                  style={[styles.sheetButton, styles.sheetPrimary]}
                  onPress={() => setSheetStep('confirm')}
                  disabled={transferMutation.isPending}
                >
                  <Text style={styles.sheetPrimaryText}>Transferir</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={[
                    styles.sheetButton,
                    styles.sheetPrimary,
                    transferMutation.isPending && styles.sheetPrimaryDisabled,
                  ]}
                  onPress={() => void handleConfirmTransfer(selectedUser)}
                  disabled={transferMutation.isPending}
                >
                  <Text style={styles.sheetPrimaryText}>Confirmar</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      )}

      {toastState.open && (
        <Toast message={toastState.message} onClose={() => void handleToastClose()} />
      )}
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
    borderRadius: 20,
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

  input: {
    borderWidth: 1,
    borderColor: colors.neutral[700],
    backgroundColor: colors.neutral[900],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    borderRadius: 16,
    color: colors.neutral[0],
  },

  inputError: { borderColor: colors.error[500] },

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
    borderRadius: 16,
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

  sheetHeader: { gap: 4, marginBottom: spacing[4] },
  sheetTitle: { color: colors.neutral[400] },
  sheetSubtitle: { color: colors.neutral[0] },

  // Confirm modal
  confirmBackdrop: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing[4],
    backgroundColor: colors.overlay.black.stronger,
  },

  confirmCard: {
    backgroundColor: colors.neutral[900],
    borderRadius: 16,
    padding: spacing[4],
    gap: spacing[3],
    borderWidth: 1,
    borderColor: colors.neutral[800],
  },

  confirmTitle: { color: colors.neutral[0] },
  confirmMessage: { color: colors.neutral[200] },
  confirmUser: { color: colors.primary[500], fontWeight: '800' },

  confirmActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing[2] },
  confirmButton: { borderRadius: 999, paddingHorizontal: spacing[4], paddingVertical: spacing[2], minHeight: 44 },

  cancelButton: { backgroundColor: colors.neutral[800], borderWidth: 1, borderColor: colors.neutral[700] },
  transferButton: { backgroundColor: colors.primary[500] },

  cancelButtonText: { color: colors.neutral[0], fontWeight: '700' },
  transferButtonText: { color: colors.primary[900], fontWeight: '800' },

  sheetLayer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    backgroundColor: colors.overlay.black.strong, 
  },
  
  sheet: {
    paddingHorizontal: spacing[6],
    paddingTop: spacing[4],
    paddingBottom: spacing[8],
    backgroundColor: colors.neutral[900],
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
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
    fontWeight: '800',
  },
  
  sheetUserEmail: {
    color: colors.neutral[300],
  },
  
  sheetActions: {
    flexDirection: 'row',
    gap: spacing[3],
  },
  
  sheetButton: {
    flex: 1,
    height: 52,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  sheetCancel: {
    backgroundColor: colors.neutral[800],
    borderWidth: 1,
    borderColor: colors.neutral[700],
  },
  
  sheetCancelText: {
    color: colors.neutral[0],
    fontWeight: '700',
  },
  
  sheetPrimary: {
    backgroundColor: colors.primary[500],
  },
  
  sheetPrimaryText: {
    color: colors.primary[900],
    fontWeight: '800',
    letterSpacing: 0.3,
  },

  sheetConfirmText: {
    color: colors.neutral[200],
    marginBottom: spacing[4],
    lineHeight: 20,
  },
  
  sheetConfirmUser: {
    color: colors.primary[400], // lime suave
    fontWeight: '800',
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
});
