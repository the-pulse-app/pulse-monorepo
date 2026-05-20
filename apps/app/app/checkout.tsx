import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Linking,
  Platform,
  Animated,
  Easing,
  ActivityIndicator,
  Modal,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  orderControllerCreateOrder,
  profileControllerGetMyProfile,
  getProfileControllerGetMyProfileQueryKey,
  orderControllerClaimFreeTicket,
  ledgerControllerGetMyLedger,
} from '@pulse/api-client/react';
import type {
  SellableResponseDto,
  ScheduleResponseDto,
  ScheduleSlotResponseDto,
} from '@pulse/api-client';
import { CreateOrderRequestDtoPaymentMethod } from '@pulse/api-client';
import {
  spacing,
  useTheme,
  Text,
  useSnackbar,
  shadows,
  borderRadius,
  colors,
} from '../design-system';
import PaymentMethod from '../components/checkout/PaymentMethod';
import PaymentButton from '../components/checkout/PaymentButton';
import SellableItem from '../components/SellableItem';
import ScheduleSlotSelector from '../components/checkout/ScheduleSlotSelector';
import ScheduleSlotSummary from '../components/checkout/ScheduleSlotSummary';
import {
  CREDIT_VALUE_IN_PESOS,
  creditsToPesos,
  formatCredits,
  pesosToCredits,
} from '../utils/credits';

type Step = 'schedule' | 'sellables' | 'payment';

const stepLabels: Record<Step, string> = {
  schedule: 'Horario',
  sellables: 'Entradas',
  payment: 'Pago',
};

const isCheckoutScheduleEligible = (item: {
  type: SellableResponseDto['type'];
  step?: number;
}) => item.type === 'access' && (item.step ?? 1) <= 1;

interface CheckoutData {
  activityId: string;
  activityTitle: string;
  activityBanner: string;
  activityLocation: string;
  activityDate: string;
  activityTime: string;
  organizerBankTransferEnabled: boolean;
  organizerBankTransferInstructionsMarkdown: string;
  hasLinkedMercadoPagoAccount: boolean;
  sellables: SellableResponseDto[];
  schedules: ScheduleResponseDto[];
  mode?: 'purchase' | 'claim-free';
}

interface CartItem {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  quantity: number;
  minQuantity?: number;
  maxQuantity?: number;
  step?: number;
  linkedToSchedules: boolean;
  type: SellableResponseDto['type'];
  scheduleSlotId?: string;
}

const getSellableDescription = (
  description: SellableResponseDto['description'],
): string => {
  if (typeof description === 'string') {
    return description;
  }
  return '';
};

const getSellableImage = (
  image: SellableResponseDto['image'],
): string | null =>
  typeof image === 'string' && image.length > 0 ? image : null;

const formatCurrency = (amount: number): string => `$${amount.toFixed(2)}`;
const PLATFORM_SERVICE_RATE = 0.15;
const MARKETPLACE_SERVICE_RATE = 0.05;
const BANK_TRANSFER_SERVICE_RATE = 0.03;

export default function Checkout() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<Step>('schedule');
  const [selectedScheduleSlot, setSelectedScheduleSlot] =
    useState<ScheduleSlotResponseDto | null>(null);
  const [needsScheduleSelection, setNeedsScheduleSelection] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [checkoutData, setCheckoutData] = useState<CheckoutData | null>(null);
  const [isClaimMode, setIsClaimMode] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isMerchModalVisible, setIsMerchModalVisible] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] =
    useState<CreateOrderRequestDtoPaymentMethod>(
      CreateOrderRequestDtoPaymentMethod.mercadopago,
    );
  const [applyCredits, setApplyCredits] = useState(false);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [shouldLoadFromAPI, setShouldLoadFromAPI] = useState(false);
  const theme = useTheme();
  const { showError, showSuccess } = useSnackbar();
  const [stepperWidth, setStepperWidth] = useState(0);
  const stepperAnim = useRef(new Animated.Value(0)).current;
  const contentTranslateX = useRef(new Animated.Value(0)).current;
  const contentOpacity = useRef(new Animated.Value(1)).current;
  const paymentMethodTranslateY = useRef(new Animated.Value(24)).current;
  const paymentMethodOpacity = useRef(new Animated.Value(0)).current;
  const previousStepIndex = useRef(0);

  const {
    data: apiUserProfile,
    isPending: isApiProfileLoading,
    error: apiProfileError,
  } = useQuery({
    queryKey: getProfileControllerGetMyProfileQueryKey(),
    queryFn: () => profileControllerGetMyProfile(),
    enabled: shouldLoadFromAPI,
  });
  const hasActiveLedger = Boolean(
    userProfile?.ledgerId && !userProfile?.unassignedAt,
  );
  const { data: ledgerData, isPending: isLedgerLoading } = useQuery({
    queryKey: ['checkout-ledger-balance'],
    queryFn: () => ledgerControllerGetMyLedger(),
    enabled: !isClaimMode && hasActiveLedger,
  });
  const createOrderMutation = useMutation({
    mutationFn: (orderRequest: any) => orderControllerCreateOrder(orderRequest),
    onSuccess: async (response: any) => {
      setIsProcessingPayment(false);

      if (response.isError) {
        const errorMessage =
          response.error?.message || 'Error al procesar la orden';
        showError(errorMessage, {
          action: {
            label: 'Reintentar',
            onPress: () => {},
          },
        });
        return;
      }

      if (response.order.paymentUrl) {
        if (Platform.OS === 'web') {
          try {
            if (typeof window !== 'undefined') {
              window.location.assign(response.order.paymentUrl);
            }
          } catch (err) {
            console.error('Failed to open payment URL on web:', err);
            showError('No se pudo abrir el enlace de pago');
          }
        } else {
          await Linking.openURL(response.order.paymentUrl).catch((err) => {
            console.error('Failed to open payment URL:', err);
            showError('No se pudo abrir el enlace de pago');
          });
        }
        // Payment flow continues externally; API will redirect back to the app.
        return;
      }

      showSuccess('¡Orden creada exitosamente!');
      router.replace(
        `/feedback?orderId=${response.order.id}&paymentMethod=${selectedPaymentMethod}`,
      );
    },
    onError: (error) => {
      setIsProcessingPayment(false);

      const typedError = error as any;
      const errorMessage =
        typedError?.response?.data?.message ||
        typedError?.message ||
        'Error del servidor. Por favor intenta de nuevo.';
      console.log(errorMessage);
      showError(errorMessage, {
        action: {
          label: 'Reintentar',
          onPress: () => {},
        },
      });
    },
  });

  const claimFreeTicketMutation = useMutation({
    mutationFn: (claimRequest: {
      sellableId: string;
      scheduleSlotId?: string;
    }) => orderControllerClaimFreeTicket(claimRequest),
    onSuccess: (response: any) => {
      setIsProcessingPayment(false);
      showSuccess('¡Acceso reclamado exitosamente!');
      router.replace(`/feedback?orderId=${response.order.id}`);
    },
    onError: (error) => {
      setIsProcessingPayment(false);
      const typedError = error as any;
      const errorMessage =
        typedError?.response?.data?.message ||
        typedError?.message ||
        'Error del servidor. Por favor intenta de nuevo.';
      showError(errorMessage, {
        action: {
          label: 'Reintentar',
          onPress: () => {},
        },
      });
    },
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const storedCheckoutData = await AsyncStorage.getItem('checkoutData');
        if (!storedCheckoutData) {
          router.back();
          return;
        }

        const parsed: CheckoutData = JSON.parse(storedCheckoutData);
        const claimMode = parsed.mode === 'claim-free';
        const sellables = claimMode
          ? (parsed.sellables || []).filter(
              (sellable) => sellable.isClaimableFree,
            )
          : (parsed.sellables || []).filter(
              (sellable) => !sellable.isClaimableFree,
            );
        const schedules = parsed.schedules || [];
        const hasSchedules = schedules.length > 0;
        setIsClaimMode(claimMode);

        setCheckoutData({
          ...parsed,
          sellables,
          schedules,
        });
        setNeedsScheduleSelection(hasSchedules);
        setCurrentStep(claimMode && hasSchedules ? 'schedule' : 'sellables');
        setSelectedScheduleSlot(null);
        if (claimMode && sellables[0]) {
          const claimable = sellables[0];
          setCartItems([
            {
              id: claimable.id,
              name: claimable.name,
              description: getSellableDescription(claimable.description),
              price: claimable.price,
              quantity: 1,
              minQuantity: 1,
              maxQuantity: 1,
              step: 1,
              linkedToSchedules: hasSchedules,
              type: claimable.type,
            },
          ]);
        } else {
          setCartItems([]);
        }

        const storedProfile = await AsyncStorage.getItem('userProfile');
        if (storedProfile) {
          const profile = JSON.parse(storedProfile);
          setUserProfile(profile);
          setIsLoadingProfile(false);
          if (profile?.ledgerId) {
            setShouldLoadFromAPI(true);
          }
        } else {
          setShouldLoadFromAPI(true);
        }
      } catch {
        showError('Error al cargar los datos. Por favor intenta de nuevo.');
        router.back();
      }
    };

    loadData();
  }, [router, showError]);

  useEffect(() => {
    if (shouldLoadFromAPI) {
      if (apiUserProfile) {
        setUserProfile(apiUserProfile);
        AsyncStorage.setItem('userProfile', JSON.stringify(apiUserProfile));
        setIsLoadingProfile(false);
        setShouldLoadFromAPI(false);
      } else if (apiProfileError) {
        showError(
          'No se pudo cargar el perfil de usuario. Por favor inicia sesión nuevamente.',
        );
        router.back();
      }
    }
  }, [apiUserProfile, apiProfileError, shouldLoadFromAPI, router, showError]);

  const steps = useMemo<Step[]>(() => {
    const canChooseScheduleNow =
      needsScheduleSelection &&
      (isClaimMode || cartItems.some(isCheckoutScheduleEligible));

    if (isClaimMode) {
      return canChooseScheduleNow ? ['schedule', 'payment'] : ['payment'];
    }

    return canChooseScheduleNow
      ? ['sellables', 'schedule', 'payment']
      : ['sellables', 'payment'];
  }, [cartItems, isClaimMode, needsScheduleSelection]);

  useEffect(() => {
    if (!needsScheduleSelection && currentStep === 'schedule') {
      setCurrentStep(isClaimMode ? 'payment' : 'sellables');
    }
  }, [isClaimMode, needsScheduleSelection, currentStep]);

  useEffect(() => {
    if (steps.length > 0 && steps.indexOf(currentStep) === -1) {
      setCurrentStep(steps[0]);
    }
  }, [steps, currentStep]);

  useEffect(() => {
    setCartItems((prev) =>
      prev.map((item) =>
        isCheckoutScheduleEligible(item) && needsScheduleSelection
          ? {
              ...item,
              scheduleSlotId: selectedScheduleSlot
                ? selectedScheduleSlot.id
                : undefined,
            }
          : { ...item, scheduleSlotId: undefined },
      ),
    );
  }, [needsScheduleSelection, selectedScheduleSlot]);

  const accessSellables = useMemo(
    () =>
      checkoutData?.sellables.filter(
        (sellable) => sellable.type === 'access',
      ) ?? [],
    [checkoutData],
  );

  const merchSellables = useMemo(
    () =>
      checkoutData?.sellables.filter((sellable) => sellable.type === 'merch') ??
      [],
    [checkoutData],
  );
  const merchPreviewSellables = merchSellables.slice(0, 4);

  const grossTotal = useMemo(
    () =>
      isClaimMode
        ? 0
        : cartItems.reduce(
            (total, item) => total + item.price * item.quantity,
            0,
          ),
    [cartItems, isClaimMode],
  );
  const creditBalance = Math.max(ledgerData?.balance ?? 0, 0);
  const maxApplicableCredits = useMemo(
    () => Math.min(creditBalance, pesosToCredits(grossTotal, 'floor')),
    [creditBalance, grossTotal],
  );
  const canApplyCredits =
    !isClaimMode &&
    grossTotal >= CREDIT_VALUE_IN_PESOS &&
    creditBalance > 0 &&
    maxApplicableCredits > 0;

  useEffect(() => {
    if (!canApplyCredits && applyCredits) {
      setApplyCredits(false);
    }
  }, [applyCredits, canApplyCredits]);

  const creditsUsed = useMemo(() => {
    if (isClaimMode || !applyCredits) {
      return 0;
    }

    return maxApplicableCredits;
  }, [applyCredits, isClaimMode, maxApplicableCredits]);
  const remainingCreditBalance = useMemo(
    () => Math.max(creditBalance - creditsUsed, 0),
    [creditBalance, creditsUsed],
  );
  const externalTotal = useMemo(
    () => Math.max(grossTotal - creditsToPesos(creditsUsed), 0),
    [creditsUsed, grossTotal],
  );
  const pricingPaymentMethod =
    externalTotal > 0
      ? selectedPaymentMethod
      : CreateOrderRequestDtoPaymentMethod.mercadopago;
  const effectiveServiceRate = useMemo(() => {
    if (isClaimMode) {
      return 0;
    }

    if (
      pricingPaymentMethod === CreateOrderRequestDtoPaymentMethod.bank_transfer
    ) {
      return BANK_TRANSFER_SERVICE_RATE;
    }

    return checkoutData?.hasLinkedMercadoPagoAccount
      ? MARKETPLACE_SERVICE_RATE
      : PLATFORM_SERVICE_RATE;
  }, [
    checkoutData?.hasLinkedMercadoPagoAccount,
    isClaimMode,
    pricingPaymentMethod,
  ]);
  const getDisplayedSellablePrice = (basePrice: number): number => {
    return basePrice;
  };
  const total = grossTotal;
  const service = useMemo(
    () => Math.round(total * effectiveServiceRate),
    [effectiveServiceRate, total],
  );
  const subtotal = useMemo(
    () => Math.max(total - service, 0),
    [service, total],
  );
  const hasAccessInCart = useMemo(
    () => cartItems.some((item) => item.type === 'access' && item.quantity > 0),
    [cartItems],
  );
  const hasAssignedScheduleItems = useMemo(
    () =>
      cartItems.some(
        (item) =>
          item.quantity > 0 &&
          isCheckoutScheduleEligible(item) &&
          Boolean(item.scheduleSlotId),
      ),
    [cartItems],
  );
  const hasDeferredScheduleItems = useMemo(
    () =>
      needsScheduleSelection &&
      cartItems.some(
        (item) =>
          item.quantity > 0 &&
          isCheckoutScheduleEligible(item) &&
          !item.scheduleSlotId,
      ),
    [cartItems, needsScheduleSelection],
  );

  const AnimatedCartItem = ({ children }: { children: React.ReactNode }) => {
    const opacity = useRef(new Animated.Value(0)).current;
    const translateY = useRef(new Animated.Value(8)).current;

    useEffect(() => {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 450,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 450,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    }, [opacity, translateY]);

    return (
      <Animated.View style={{ opacity, transform: [{ translateY }] }}>
        {children}
      </Animated.View>
    );
  };

  const selectedSchedule = useMemo(() => {
    if (!checkoutData?.schedules || !selectedScheduleSlot) {
      return null;
    }
    return (
      checkoutData.schedules.find(
        (schedule) => schedule.id === selectedScheduleSlot.scheduleId,
      ) || null
    );
  }, [checkoutData, selectedScheduleSlot]);

  const currentStepIndex = Math.max(steps.indexOf(currentStep), 0);
  const indicatorWidth =
    steps.length > 0 ? stepperWidth / steps.length : stepperWidth;
  const progressWidth = Animated.multiply(
    Animated.add(stepperAnim, 1),
    indicatorWidth || 0,
  );

  useEffect(() => {
    Animated.spring(stepperAnim, {
      toValue: currentStepIndex,
      damping: 16,
      stiffness: 180,
      mass: 0.8,
      useNativeDriver: false,
    }).start();
  }, [currentStepIndex, stepperAnim]);

  useEffect(() => {
    const direction = currentStepIndex >= previousStepIndex.current ? 1 : -1;
    contentTranslateX.setValue(direction * 24);
    contentOpacity.setValue(0);

    Animated.parallel([
      Animated.timing(contentTranslateX, {
        toValue: 0,
        duration: 540,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(contentOpacity, {
        toValue: 1,
        duration: 480,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();

    previousStepIndex.current = currentStepIndex;
  }, [currentStepIndex, contentOpacity, contentTranslateX]);

  useEffect(() => {
    if (currentStep === 'payment') {
      Animated.parallel([
        Animated.timing(paymentMethodTranslateY, {
          toValue: 0,
          duration: 450,
          useNativeDriver: true,
        }),
        Animated.timing(paymentMethodOpacity, {
          toValue: 1,
          duration: 450,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      paymentMethodTranslateY.setValue(24);
      paymentMethodOpacity.setValue(0);
    }
  }, [currentStep, paymentMethodOpacity, paymentMethodTranslateY]);
  const isScheduleContinueDisabled = false;
  const isSellablesContinueDisabled =
    cartItems.length === 0 || !hasAccessInCart;

  const handleQuantityChange = (sellableId: string, newQuantity: number) => {
    if (!checkoutData) {
      return;
    }

    const sellable = checkoutData.sellables.find(
      (item) => item.id === sellableId,
    );
    if (!sellable) {
      return;
    }

    const canUseCheckoutSchedule =
      needsScheduleSelection && isCheckoutScheduleEligible(sellable);

    setCartItems((prevItems) => {
      if (newQuantity <= 0) {
        return prevItems.filter((item) => item.id !== sellableId);
      }

      const scheduleSlotId =
        canUseCheckoutSchedule && selectedScheduleSlot
          ? selectedScheduleSlot.id
          : undefined;

      const existing = prevItems.find((item) => item.id === sellableId);
      if (existing) {
        return prevItems.map((item) =>
          item.id === sellableId
            ? {
                ...item,
                quantity: newQuantity,
                scheduleSlotId: scheduleSlotId ?? item.scheduleSlotId,
              }
            : item,
        );
      }

      return [
        ...prevItems,
        {
          id: sellable.id,
          name: sellable.name,
          description: getSellableDescription(sellable.description),
          price: sellable.price,
          quantity: newQuantity,
          minQuantity: sellable.minQuantity,
          maxQuantity: sellable.maxQuantity,
          step: sellable.step,
          linkedToSchedules: canUseCheckoutSchedule,
          type: sellable.type,
          scheduleSlotId,
        },
      ];
    });
  };

  const handleProceedFromSchedule = () => {
    setCurrentStep('payment');
  };

  const handleProceedFromSellables = () => {
    if (isClaimMode) {
      setCurrentStep('payment');
      return;
    }

    if (cartItems.length === 0) {
      showError('Agregá al menos un item al carrito.');
      return;
    }
    if (!hasAccessInCart) {
      showError('Seleccioná al menos un acceso.');
      return;
    }
    setCurrentStep(steps.includes('schedule') ? 'schedule' : 'payment');
  };

  const handlePayment = () => {
    if (!checkoutData) {
      showError('No encontramos los datos del checkout.');
      return;
    }

    if (cartItems.length === 0) {
      showError('Agregá al menos un item al carrito.');
      setCurrentStep(isClaimMode ? 'payment' : 'sellables');
      return;
    }

    setIsProcessingPayment(true);

    if (isClaimMode) {
      const claimableItem = cartItems[0];
      if (!claimableItem) {
        setIsProcessingPayment(false);
        showError('No encontramos el acceso a reclamar.');
        return;
      }

      claimFreeTicketMutation.mutate({
        sellableId: claimableItem.id,
        ...(selectedScheduleSlot
          ? { scheduleSlotId: selectedScheduleSlot.id }
          : {}),
      });
      return;
    }

    const orderItems = cartItems.flatMap((item) => {
      return Array.from({ length: item.quantity }, () => {
        const payload: {
          sellableId: string;
          quantity: number;
          scheduleSlotId?: string;
        } = {
          sellableId: item.id,
          quantity: 1,
        };

        if (item.scheduleSlotId && isCheckoutScheduleEligible(item)) {
          payload.scheduleSlotId = item.scheduleSlotId;
        }

        return payload;
      });
    });

    const orderRequest = {
      subtotal,
      service,
      total,
      creditsUsed: creditsUsed > 0 ? creditsUsed : undefined,
      paymentMethod: externalTotal > 0 ? selectedPaymentMethod : undefined,
      items: orderItems,
    };

    createOrderMutation.mutate(orderRequest);
  };

  if (
    isLoadingProfile ||
    isApiProfileLoading ||
    !checkoutData ||
    (needsScheduleSelection && checkoutData.schedules.length === 0) ||
    !userProfile
  ) {
    return (
      <View
        style={[
          styles.container,
          { backgroundColor: theme.colors.neutral[1000] },
        ]}
      >
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary[500]} />
        </View>
      </View>
    );
  }

  const renderCartSummary = () => (
    <View style={styles.selectedItemsSection}>
      <Text variant="h2" color="inverse" style={styles.sectionTitle}>
        {isClaimMode ? 'Tu reclamo' : 'Tu compra'}
      </Text>
      {cartItems.length === 0 ? (
        <Text variant="body2" color="muted" style={styles.emptyCartText}>
          Aún no agregaste productos.
        </Text>
      ) : (
        cartItems.map((item) => (
          <AnimatedCartItem key={item.id}>
            <SellableItem
              sellable={{
                id: item.id,
                name: item.name,
                description: item.description || undefined,
                price: isClaimMode ? 0 : getDisplayedSellablePrice(item.price),
                minQuantity: item.minQuantity,
                maxQuantity: item.maxQuantity,
                step: item.step,
              }}
              quantity={item.quantity}
              onQuantityChange={handleQuantityChange}
              variant="cart"
              allowZero={
                !isClaimMode &&
                !(currentStep === 'payment' && item.type === 'access')
              }
            />
          </AnimatedCartItem>
        ))
      )}
    </View>
  );

  const renderCreditsSection = () => {
    if (isClaimMode || !hasActiveLedger) {
      return null;
    }

    return (
      <View style={styles.selectedItemsSection}>
        <View
          style={[
            styles.creditSummaryCard,
            { backgroundColor: theme.colors.neutral[900] },
          ]}
        >
          <View style={styles.creditSummaryRow}>
            <View style={styles.creditSummaryCopy}>
              <Text
                variant="label-medium"
                color="muted"
                style={styles.creditSummaryLabel}
              >
                Creditos disponibles
              </Text>
              <Text variant="h3" color="inverse">
                {isLedgerLoading
                  ? 'Cargando...'
                  : formatCredits(remainingCreditBalance)}
              </Text>
            </View>
            <TouchableOpacity
              style={[
                styles.creditToggleButton,
                {
                  backgroundColor: applyCredits
                    ? theme.colors.primary[500]
                    : theme.colors.neutral[1000],
                  borderColor: applyCredits
                    ? theme.colors.primary[500]
                    : theme.colors.neutral[800],
                  opacity: canApplyCredits ? 1 : 0.5,
                },
              ]}
              onPress={() => {
                if (!canApplyCredits) {
                  return;
                }
                setApplyCredits((current) => !current);
              }}
              disabled={!canApplyCredits}
            >
              <Text
                variant="label-medium"
                color={applyCredits ? 'primary' : 'inverse'}
              >
                {applyCredits ? 'Quitar' : 'Aplicar'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const renderSellableSelection = () => (
    <>
      {renderCartSummary()}
      <View style={styles.section}>
        <Text variant="h2" color="inverse" style={styles.sectionTitle}>
          Seleccioná tu acceso
        </Text>
        {accessSellables.length === 0 ? (
          <Text variant="body2" color="muted" style={styles.emptyCartText}>
            No hay accesos disponibles para este evento.
          </Text>
        ) : (
          accessSellables.map((sellable) => {
            const quantity =
              cartItems.find((item) => item.id === sellable.id)?.quantity || 0;
            return (
              <SellableItem
                key={sellable.id}
                sellable={{
                  id: sellable.id,
                  name: sellable.name,
                  description: getSellableDescription(sellable.description),
                  price: getDisplayedSellablePrice(sellable.price),
                  minQuantity: sellable.minQuantity,
                  maxQuantity: sellable.maxQuantity,
                  step: sellable.step,
                }}
                quantity={quantity}
                onQuantityChange={handleQuantityChange}
                variant="modal"
                disabled={false}
              />
            );
          })
        )}
      </View>

      {/* {addonSellables.length > 0 && (
        <View style={styles.section}>
          <Text variant="h2" color="inverse" style={styles.sectionTitle}>
            Agrega complementos
          </Text>
          {addonSellables.map((sellable) => {
            const quantity =
              cartItems.find((item) => item.id === sellable.id)?.quantity || 0;
            return (
              <SellableItem
                key={sellable.id}
                sellable={{
                  id: sellable.id,
                  name: sellable.name,
                  description: getSellableDescription(sellable.description),
                  price: sellable.price,
                  minQuantity: sellable.minQuantity,
                  maxQuantity: sellable.maxQuantity,
                  step: sellable.step,
                }}
                quantity={quantity}
                onQuantityChange={handleQuantityChange}
                variant="modal"
              />
            );
          })}
        </View>
      )} */}
    </>
  );

  const renderMerchUpsellSection = () => {
    if (isClaimMode || merchSellables.length === 0) {
      return null;
    }

    return (
      <View style={styles.section}>
        <View style={styles.sectionHeaderRow}>
          <View style={styles.sectionHeaderText}>
            <Text variant="h2" color="inverse" style={styles.sectionTitle}>
              Llevá tu merch!
            </Text>
            <Text variant="body2" color="muted">
              Agrégalo antes de terminar tu compra.
            </Text>
          </View>
          {merchSellables.length > 4 && (
            <TouchableOpacity onPress={() => setIsMerchModalVisible(true)}>
              <Text variant="label-medium" color="brand">
                Ver más
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.merchGrid}>
          {merchPreviewSellables.map((sellable) => {
            const quantity =
              cartItems.find((item) => item.id === sellable.id)?.quantity || 0;
            const sellableImage = getSellableImage(sellable.image);

            return (
              <TouchableOpacity
                key={sellable.id}
                style={[
                  styles.merchCard,
                  {
                    backgroundColor: theme.colors.neutral[900],
                    borderColor:
                      quantity > 0
                        ? theme.colors.primary[500]
                        : theme.colors.neutral[800],
                  },
                ]}
                onPress={() => setIsMerchModalVisible(true)}
              >
                {sellableImage ? (
                  <Image
                    source={{ uri: sellableImage }}
                    style={styles.merchImage}
                    resizeMode="cover"
                  />
                ) : (
                  <View
                    style={[
                      styles.merchImageFallback,
                      { backgroundColor: theme.colors.neutral[800] },
                    ]}
                  >
                    <Ionicons
                      name="shirt-outline"
                      size={20}
                      color={theme.colors.neutral[0]}
                    />
                  </View>
                )}
                <View style={styles.merchCardBody}>
                  <Text
                    variant="label-large"
                    color="inverse"
                    style={styles.merchCardTitle}
                  >
                    {sellable.name}
                  </Text>
                  {!!sellable.description && (
                    <Text
                      variant="body2"
                      color="muted"
                      style={styles.merchCardDescription}
                    >
                      {getSellableDescription(sellable.description)}
                    </Text>
                  )}
                  <View style={styles.merchCardFooter}>
                    <Text variant="label-large" color="inverse">
                      {formatCurrency(
                        getDisplayedSellablePrice(sellable.price),
                      )}
                    </Text>
                    {quantity > 0 && (
                      <View
                        style={[
                          styles.merchQuantityBadge,
                          { backgroundColor: theme.colors.primary[500] },
                        ]}
                      >
                        <Text variant="label-small" color="inverse">
                          {quantity}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  const renderMerchModal = () => (
    <Modal
      visible={isMerchModalVisible}
      animationType="slide"
      transparent
      onRequestClose={() => setIsMerchModalVisible(false)}
    >
      <Pressable
        style={styles.merchModalBackdrop}
        onPress={() => setIsMerchModalVisible(false)}
      />
      <View
        style={[
          styles.merchModalSheet,
          { backgroundColor: theme.colors.neutral[1000] },
        ]}
      >
        <View style={styles.merchModalHeader}>
          <View>
            <Text variant="h2" color="inverse">
              Merch
            </Text>
            <Text variant="body2" color="muted">
              Agrega productos a tu compra.
            </Text>
          </View>
          <TouchableOpacity onPress={() => setIsMerchModalVisible(false)}>
            <Ionicons name="close" size={24} color={theme.colors.neutral[0]} />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.merchModalContent}
          contentContainerStyle={styles.merchModalContentContainer}
          showsVerticalScrollIndicator={false}
        >
          {merchSellables.map((sellable) => {
            const quantity =
              cartItems.find((item) => item.id === sellable.id)?.quantity || 0;
            const sellableImage = getSellableImage(sellable.image);
            const minQuantity = sellable.minQuantity || 1;
            const maxQuantity = sellable.maxQuantity || 2;
            const step = sellable.step || 1;
            const canIncrease = quantity < maxQuantity;
            const canDecrease =
              quantity > minQuantity ||
              (quantity > 0 && quantity <= minQuantity);

            return (
              <TouchableOpacity
                key={sellable.id}
                style={[
                  styles.merchModalCard,
                  {
                    backgroundColor: theme.colors.neutral[900],
                    borderColor:
                      quantity > 0
                        ? theme.colors.primary[500]
                        : theme.colors.neutral[800],
                  },
                ]}
                activeOpacity={0.9}
                onPress={() => {
                  const nextQuantity =
                    quantity > 0 ? quantity + step : minQuantity;
                  if (nextQuantity <= maxQuantity) {
                    handleQuantityChange(sellable.id, nextQuantity);
                  }
                }}
              >
                {sellableImage ? (
                  <Image
                    source={{ uri: sellableImage }}
                    style={styles.merchModalImage}
                    resizeMode="cover"
                  />
                ) : (
                  <View
                    style={[
                      styles.merchModalImageFallback,
                      { backgroundColor: theme.colors.neutral[800] },
                    ]}
                  >
                    <Ionicons
                      name="shirt-outline"
                      size={24}
                      color={theme.colors.neutral[0]}
                    />
                  </View>
                )}
                <View style={styles.merchModalCardBody}>
                  <View style={styles.merchModalCardHeader}>
                    <View style={styles.merchModalCardInfo}>
                      <Text
                        variant="label-large"
                        color="inverse"
                        style={styles.merchCardTitle}
                      >
                        {sellable.name}
                      </Text>
                      {!!sellable.description && (
                        <Text
                          variant="body2"
                          color="muted"
                          style={styles.merchModalCardDescription}
                          numberOfLines={3}
                        >
                          {getSellableDescription(sellable.description)}
                        </Text>
                      )}
                    </View>
                    <View style={styles.merchModalCardMeta}>
                      <Text
                        variant="label-large"
                        color="inverse"
                        style={styles.merchModalPrice}
                      >
                        {formatCurrency(
                          getDisplayedSellablePrice(sellable.price),
                        )}
                      </Text>
                      <View style={styles.merchModalQuantityControls}>
                        <TouchableOpacity
                          style={[
                            styles.merchModalQuantityButton,
                            {
                              backgroundColor: theme.colors.neutral[800],
                              opacity: canDecrease ? 1 : 0.4,
                            },
                          ]}
                          disabled={!canDecrease}
                          onPress={(event) => {
                            event.stopPropagation?.();
                            if (!canDecrease) {
                              return;
                            }

                            const nextQuantity = quantity - step;
                            if (nextQuantity >= minQuantity) {
                              handleQuantityChange(sellable.id, nextQuantity);
                            } else if (quantity > 0) {
                              handleQuantityChange(sellable.id, 0);
                            }
                          }}
                        >
                          <Ionicons
                            name="remove"
                            size={16}
                            color={theme.colors.neutral[0]}
                          />
                        </TouchableOpacity>
                        <Text
                          variant="label-medium"
                          color="inverse"
                          style={styles.merchModalQuantityValue}
                        >
                          {quantity}
                        </Text>
                        <TouchableOpacity
                          style={[
                            styles.merchModalQuantityButton,
                            {
                              backgroundColor: theme.colors.neutral[800],
                              opacity: canIncrease ? 1 : 0.4,
                            },
                          ]}
                          disabled={!canIncrease}
                          onPress={(event) => {
                            event.stopPropagation?.();
                            if (!canIncrease) {
                              return;
                            }

                            const nextQuantity =
                              quantity > 0 ? quantity + step : minQuantity;
                            if (nextQuantity <= maxQuantity) {
                              handleQuantityChange(sellable.id, nextQuantity);
                            }
                          }}
                        >
                          <Ionicons
                            name="add"
                            size={16}
                            color={theme.colors.neutral[0]}
                          />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    </Modal>
  );

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.colors.neutral[1000] },
      ]}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{
          paddingBottom: spacing[32],
        }}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Ionicons
              name="chevron-back"
              size={24}
              color={theme.colors.neutral[0]}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.stepperWrapper}>
          <View
            style={styles.stepperTrackWrapper}
            onLayout={(event) =>
              setStepperWidth(event.nativeEvent.layout.width)
            }
          >
            <View
              style={[
                styles.stepperTrack,
                { backgroundColor: theme.colors.neutral[200] },
              ]}
            />
            <Animated.View
              style={[
                styles.stepperIndicator,
                {
                  width: progressWidth,
                  backgroundColor: theme.colors.primary[500],
                },
              ]}
            />
          </View>
          <View style={styles.stepperLabels}>
            {steps.map((step, index) => {
              const isActive = currentStep === step;
              const isCompleted = currentStepIndex > index;
              const isPressable = index < currentStepIndex;
              const labelColor: 'primary' | 'brand' | 'muted' = isActive
                ? 'brand'
                : isCompleted
                  ? 'brand'
                  : 'muted';

              return (
                <TouchableOpacity
                  key={step}
                  onPress={() => {
                    if (isPressable) {
                      setCurrentStep(step);
                    }
                  }}
                  disabled={!isPressable && !isActive}
                  style={styles.stepperLabelButton}
                >
                  <Text variant="label-medium" color={labelColor}>
                    {stepLabels[step]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <Animated.View
          style={[
            styles.stepContent,
            {
              opacity: contentOpacity,
              transform: [{ translateX: contentTranslateX }],
            },
          ]}
        >
          {needsScheduleSelection && currentStep === 'schedule' && (
            <View style={styles.section}>
              <Text variant="h2" color="inverse" style={styles.sectionTitle}>
                Seleccioná un horario
              </Text>
              <Text variant="body2" color="muted" style={styles.scheduleHint}>
                Podés elegirlo ahora para tus entradas individuales u omitirlo y
                seleccionarlo más adelante desde Mis actividades.
              </Text>
              <ScheduleSlotSelector
                schedules={checkoutData.schedules}
                selectedSlot={selectedScheduleSlot}
                onSelectSlot={(slot) => {
                  setSelectedScheduleSlot(slot);
                  setCurrentStep('payment');
                }}
              />
              <TouchableOpacity
                style={[
                  styles.omitScheduleButton,
                  { borderColor: theme.colors.neutral[800] },
                ]}
                onPress={() => {
                  setSelectedScheduleSlot(null);
                  setCurrentStep('payment');
                }}
              >
                <Text variant="label-large" color="inverse">
                  Omitir por ahora
                </Text>
                <Text variant="body2" color="muted" style={styles.omitCopy}>
                  Vas a poder elegir un horario antes de usar tus entradas.
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {!isClaimMode &&
            currentStep === 'sellables' &&
            renderSellableSelection()}

          {currentStep === 'payment' && (
            <>
              {needsScheduleSelection &&
                selectedScheduleSlot &&
                hasAssignedScheduleItems && (
                  <View style={styles.section}>
                    <Text
                      variant="h2"
                      color="inverse"
                      style={styles.sectionTitle}
                    >
                      Horario seleccionado
                    </Text>
                    <ScheduleSlotSummary
                      slot={selectedScheduleSlot}
                      schedule={selectedSchedule}
                      onEdit={() => setCurrentStep('schedule')}
                    />
                  </View>
                )}
              {hasDeferredScheduleItems && (
                <View style={styles.section}>
                  <View
                    style={[
                      styles.pendingScheduleCard,
                      { backgroundColor: theme.colors.neutral[900] },
                    ]}
                  >
                    <Text variant="h3" color="inverse">
                      Horario pendiente
                    </Text>
                    <Text
                      variant="body2"
                      color="muted"
                      style={styles.pendingScheduleCopy}
                    >
                      Vas a poder elegirlo más adelante desde Mis actividades
                      antes de usar tus entradas.
                    </Text>
                    {steps.includes('schedule') && (
                      <TouchableOpacity
                        onPress={() => setCurrentStep('schedule')}
                        style={styles.pendingScheduleAction}
                      >
                        <Text variant="label-medium" color="brand">
                          Elegir ahora
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              )}
              {renderCartSummary()}
              {renderCreditsSection()}
              {renderMerchUpsellSection()}
            </>
          )}
        </Animated.View>
      </ScrollView>
      {renderMerchModal()}

      <View
        style={[
          styles.footer,
          {
            backgroundColor: theme.colors.neutral[0],
            borderTopColor: theme.colors.neutral[200],
          },
        ]}
      >
        <View style={styles.primaryButton}>
          {currentStep === 'payment' &&
          !isClaimMode &&
          hasActiveLedger &&
          externalTotal > 0 ? (
            <Animated.View
              style={{
                transform: [{ translateY: paymentMethodTranslateY }],
                opacity: paymentMethodOpacity,
              }}
            >
              <PaymentMethod
                value={selectedPaymentMethod}
                onChange={setSelectedPaymentMethod}
                bankTransferEnabled={
                  checkoutData?.organizerBankTransferEnabled || false
                }
              />
            </Animated.View>
          ) : null}
          <PaymentButton
            title={
              currentStep === 'payment'
                ? isProcessingPayment
                  ? 'PROCESANDO...'
                  : isClaimMode
                    ? 'RECLAMAR'
                    : externalTotal === 0
                      ? 'CANJEAR'
                      : 'PAGAR'
                : currentStep === 'schedule'
                  ? 'CONTINUAR'
                  : isClaimMode
                    ? 'CONTINUAR'
                    : 'IR A PAGAR'
            }
            onPress={
              currentStep === 'payment'
                ? handlePayment
                : currentStep === 'schedule'
                  ? handleProceedFromSchedule
                  : handleProceedFromSellables
            }
            disabled={
              currentStep === 'payment'
                ? isProcessingPayment || cartItems.length === 0
                : currentStep === 'schedule'
                  ? isScheduleContinueDisabled
                  : isSellablesContinueDisabled
            }
            loading={currentStep === 'payment' ? isProcessingPayment : false}
            total={
              currentStep === 'payment' && !isClaimMode
                ? externalTotal === 0
                  ? total
                  : externalTotal
                : total
            }
            currency="$"
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: spacing[14],
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing[4],
  },
  backButton: {
    padding: spacing[2],
    alignSelf: 'flex-start',
  },
  stepperWrapper: {
    paddingHorizontal: spacing[6],
    paddingTop: spacing[3],
    paddingBottom: spacing[4],
  },
  stepperTrackWrapper: {
    position: 'relative',
  },
  stepperTrack: {
    height: 4,
    borderRadius: 999,
  },
  stepperIndicator: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: 4,
    borderRadius: 999,
  },
  stepperLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing[3],
  },
  stepperLabelButton: {
    flex: 1,
    alignItems: 'center',
  },
  stepContent: {
    flex: 1,
  },
  section: {
    paddingHorizontal: spacing[5],
    marginBottom: 24,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing[3],
    marginBottom: spacing[4],
  },
  sectionHeaderText: {
    flex: 1,
  },
  sectionTitle: {
    marginBottom: 12,
  },
  scheduleHint: {
    marginBottom: spacing[4],
  },
  omitScheduleButton: {
    borderWidth: 1,
    borderRadius: borderRadius.xl,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    marginTop: spacing[2],
  },
  omitCopy: {
    marginTop: spacing[1],
  },
  pendingScheduleCard: {
    borderRadius: borderRadius.xl,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
  },
  pendingScheduleCopy: {
    marginTop: spacing[2],
  },
  pendingScheduleAction: {
    alignSelf: 'flex-start',
    marginTop: spacing[3],
  },
  creditSummaryCard: {
    borderRadius: borderRadius.xl,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
  },
  creditSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[3],
  },
  creditSummaryCopy: {
    flex: 1,
    gap: spacing[1],
  },
  creditSummaryLabel: {
    letterSpacing: 0.4,
  },
  creditToggleButton: {
    borderWidth: 1,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  selectedItemsSection: {
    paddingHorizontal: spacing[5],
    marginBottom: 24,
  },
  merchGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[3],
  },
  merchCard: {
    width: '48%',
    borderRadius: borderRadius['2xl'],
    overflow: 'hidden',
    borderWidth: 1,
  },
  merchImage: {
    width: '100%',
    height: 112,
  },
  merchImageFallback: {
    width: '100%',
    height: 112,
    alignItems: 'center',
    justifyContent: 'center',
  },
  merchCardBody: {
    padding: spacing[3],
    gap: spacing[2],
  },
  merchCardTitle: {
    fontWeight: '600',
  },
  merchCardDescription: {
    minHeight: 32,
  },
  merchCardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  merchQuantityBadge: {
    minWidth: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[2],
  },
  merchModalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  merchModalSheet: {
    maxHeight: '80%',
    borderTopLeftRadius: borderRadius['3xl'],
    borderTopRightRadius: borderRadius['3xl'],
    paddingTop: spacing[5],
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[8],
  },
  merchModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing[4],
  },
  merchModalContent: {
    flexGrow: 0,
  },
  merchModalContentContainer: {
    paddingBottom: spacing[6],
  },
  merchModalCard: {
    marginBottom: spacing[4],
    borderRadius: borderRadius['2xl'],
    overflow: 'hidden',
    borderWidth: 1,
  },
  merchModalImage: {
    width: '100%',
    height: 180,
  },
  merchModalImageFallback: {
    width: '100%',
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },
  merchModalCardBody: {
    padding: spacing[4],
  },
  merchModalCardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing[3],
  },
  merchModalCardInfo: {
    flex: 1,
    maxWidth: '56%',
    gap: spacing[1],
  },
  merchModalCardDescription: {
    minHeight: 0,
  },
  merchModalCardMeta: {
    width: 108,
    alignItems: 'flex-end',
    gap: spacing[1],
  },
  merchModalPrice: {
    textAlign: 'right',
  },
  merchModalQuantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing[2],
    marginTop: spacing[1],
  },
  merchModalQuantityButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  merchModalQuantityValue: {
    minWidth: 18,
    textAlign: 'center',
  },
  emptyCartText: {
    opacity: 0.7,
  },
  footer: {
    paddingHorizontal: spacing[6],
    paddingTop: spacing[4],
    paddingBottom: spacing[6],
    borderTopEndRadius: borderRadius.xl,
    borderTopStartRadius: borderRadius.xl,
    borderTopWidth: 1,
    ...shadows.lg,
  },
  primaryButton: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[8],
    paddingTop: spacing[4],
    backgroundColor: colors.neutral[0],
    borderTopEndRadius: borderRadius.xl,
    borderTopStartRadius: borderRadius.xl,
    ...shadows.lg,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing[5],
  },
});
