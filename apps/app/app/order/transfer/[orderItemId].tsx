import { useEffect, useMemo, useState } from 'react';
import { BlurView } from 'expo-blur';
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
  getTicketControllerGetMyTicketsQueryKey,
  ticketControllerTransferTicket,
} from '@pulse/api-client/react';

import { Text, colors, spacing } from '@/design-system';
import { Avatar } from '../../../../app/components/ui/Avatar';
import { useAuth } from '../../../contexts/AuthContext';
import {
  useSearchUserByEmail,
  type SearchUserByEmailResult,
} from '@/hooks/useSearchUserByEmail';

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

  const invalidateTicketViews = async () => {
    await queryClient.invalidateQueries({
      queryKey: getTicketControllerGetMyTicketsQueryKey(),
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
  };

  const handleConfirmTransfer = async (recipient: SearchUserByEmailResult) => {
    if (!orderItemId) return;
    if (normalizedEmail === currentUserEmail) return;

    try {
      await transferMutation.mutateAsync(recipient.email);
      await invalidateTicketViews();

      Alert.alert(
        'Transferencia exitosa',
        'El ticket fue transferido correctamente.',
        [
          {
            text: 'Aceptar',
            onPress: () => router.back(),
          },
        ],
      );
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

  return (
    <Modal transparent animationType="fade" statusBarTranslucent>
      <View style={styles.modalRoot}>
        <BlurView
          intensity={20}
          tint="dark"
          style={StyleSheet.absoluteFillObject}
        />
        <View style={styles.floatingCard}>
          <View style={styles.header}>
            <Text variant="h1" color="inverse">
              Transferir entrada
            </Text>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.backButton}
            >
              <Ionicons name="close" size={20} />
            </TouchableOpacity>
          </View>

          <TextInput
            value={email}
            onChangeText={(value) => {
              setEmail(value);
              setSelectedUser(null);
            }}
            onBlur={() => setHasBlurredEmail(true)}
            placeholder="Email del usuario"
            autoCapitalize="none"
            keyboardType="email-address"
            autoCorrect={false}
            style={styles.input}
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
              <ActivityIndicator size="small" />
              <Text style = {styles.LoadingText}>Cargando...</Text>
            </View>
          )}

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

          <ScrollView
            style={styles.resultsList}
            contentContainerStyle={styles.resultsContent}
            showsVerticalScrollIndicator={false}
          >
            {users.map((u) => (
              <Pressable
                key={u.userId}
                style={[
                  styles.userRow,
                  selectedUser?.userId === u.userId && styles.userRowSelected,
                ]}
                onPress={() => handleSelectUser(u)}
                disabled={transferMutation.isPending}
              >
                <Avatar uri={getUserAvatarUrl(u)} size={40} />
                <View style={styles.userInfo}>
                  <Text
                    style={[
                      styles.userName,
                      selectedUser?.userId === u.userId &&
                        styles.userNameSelected,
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
                      selectedUser?.userId === u.userId &&
                        styles.userEmailSelected,
                    ]}
                  >
                    {u.email}
                  </Text>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <Modal
          visible={showConfirmModal}
          transparent
          animationType="fade"
          onRequestClose={() => {
            setShowConfirmModal(false);
            setPendingConfirmationUser(null);
          }}
        >
          <View style={styles.confirmBackdrop}>
            <BlurView
              intensity={20}
              tint="dark"
              style={StyleSheet.absoluteFillObject}
            />
            <View style={styles.confirmCard}>
              <Text variant="h2" style={styles.confirmTitle}>
                Confirmar transferencia
              </Text>
              <Text style={styles.confirmMessage}>
                Transferir ticket a{' '}
                <Text style={styles.confirmUser}>{confirmationName}</Text>?
              </Text>
              <View style={styles.confirmActions}>
                <TouchableOpacity
                  style={[styles.confirmButton, styles.cancelButton]}
                  onPress={() => {
                    setShowConfirmModal(false);
                    setPendingConfirmationUser(null);
                  }}
                >
                  <Text style={styles.cancelButtonText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.confirmButton, styles.transferButton]}
                  onPress={() => {
                    if (pendingConfirmationUser) {
                      void handleConfirmTransfer(pendingConfirmationUser);
                    }
                    setShowConfirmModal(false);
                    setPendingConfirmationUser(null);
                  }}
                >
                  <Text style={styles.transferButtonText}>Transferir</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  blurOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay.black.soft,
  },

  container: {
    width: '92%',
    maxWidth: 420,
    maxHeight: '80%',
    backgroundColor: colors.neutral[900], // sólido
    borderRadius: 16,
    padding: spacing[4],
    gap: spacing[3],
    borderWidth: 1,
    borderColor: colors.neutral[800],
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  backButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.neutral[800],
    justifyContent: 'center',
    alignItems: 'center',
  },

  input: {
    borderWidth: 1,
    borderColor: colors.neutral[700], // #404040
    backgroundColor: colors.neutral[800], // #262626
    padding: 12,
    borderRadius: 10,
    color: colors.neutral[0], // white text
  },

  inputError: {
    borderColor: colors.error[500],
  },

  stateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },

  resultsList: {
    maxHeight: 280,
  },

  resultsContent: {
    gap: spacing[2],
    paddingBottom: spacing[1],
  },

  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: colors.neutral[900],
  },

  userRowSelected: {
    backgroundColor: colors.primary[400], // #CDDC2A (lime soft)
    borderWidth: 1,
    borderColor: colors.primary[500], // #D5FF2C
  },

  userInfo: {
    gap: 2,
  },

  hintText: {
    color: colors.neutral[400], // #A3A3A3
  },

  errorText: {
    color: colors.error[500],
  },

  confirmBackdrop: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing[4],
  },

  confirmCard: {
    backgroundColor: colors.neutral[900],
    borderRadius: 16,
    padding: spacing[4],
    gap: spacing[3],
    borderWidth: 1,
    borderColor: colors.neutral[800],
    justifyContent: 'center',
    alignSelf: 'center',
    alignItems: 'center',
    width: '92%',
    maxWidth: 420,
    maxHeight: '80%',
  },

  confirmTitle: {
    color: colors.neutral[0],
  },

  confirmMessage: {
    color: colors.neutral[200],
  },

  confirmUser: {
    color: colors.primary[400],
  },

  confirmActions: {
    flexDirection: 'row',
    // justifyContent: 'flex-end',
    gap: spacing[2],
  },

  confirmButton: {
    borderRadius: 999,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    minHeight: 44,
    justifyContent: 'center',
  },

  cancelButton: {
    backgroundColor: colors.neutral[800],
    borderWidth: 1,
    borderColor: colors.primary[100],
  },

  transferButton: {
    backgroundColor: colors.primary[500], // main brand lime
  },

  cancelButtonText: {
    color: colors.neutral[0],
  },

  transferButtonText: {
    color: colors.primary[900], // black text on lime
  },

  userName: {
    color: colors.neutral[200], // blanco
  },

  userEmail: {
    color: colors.neutral[300], // gris claro
  },

  blurBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },

  userNameSelected: {
    color: colors.neutral[1000], // negro
  },

  userEmailSelected: {
    color: colors.neutral[700], // gris oscuro
  },

  LoadingText:{
    color: colors.neutral[200], // gris oscuro
  },
  floatingCard: {
    width: '92%',
    maxWidth: 420,
    maxHeight: '80%',
    backgroundColor: 'rgba(23,23,23,0.92)', // translúcido
    borderRadius: 20,
    padding: spacing[4],
    gap: spacing[3],

    // separación visual
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',

    // sombra (iOS)
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 20,

    // sombra (Android)
    elevation: 12,
  },
});
