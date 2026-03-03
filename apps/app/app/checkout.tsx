import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Platform,
  Animated,
  Easing,
  ActivityIndicator,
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
} from '@pulse/api-client/react';
import type {
  ActivityServiceChargeResponseDto,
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

type Step = 'schedule' | 'sellables' | 'payment';

const stepLabels: Record<Step, string> = {
  schedule: 'Horario',
  sellables: 'Entradas',
  payment: 'Pago',
};

interface CheckoutData {
  activityId: string;
  activityTitle: string;
  activityBanner: string;
  activityLocation: string;
  activityDate: string;
  activityTime: string;
  organizerBankTransferEnabled: boolean;
  organizerBankTransferInstructionsMarkdown: string;
  serviceChargeByMethod: Partial<
    Record<
      CreateOrderRequestDtoPaymentMethod,
      ActivityServiceChargeResponseDto | null
    >
  >;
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
  const [selectedPaymentMethod, setSelectedPaymentMethod] =
    useState<CreateOrderRequestDtoPaymentMethod>(
      CreateOrderRequestDtoPaymentMethod.mercadopago,
    );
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
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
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
        const hasLinkedSellables = sellables.some(
          (sellable) => sellable.linkedToSchedules,
        );
        const hasSchedules = schedules.length > 0;
        setIsClaimMode(claimMode);

        setCheckoutData({
          ...parsed,
          sellables,
          schedules,
        });
        setNeedsScheduleSelection(
          claimMode ? hasSchedules : hasLinkedSellables,
        );
        setCurrentStep(
          (claimMode ? hasSchedules : hasLinkedSellables)
            ? 'schedule'
            : claimMode
              ? 'payment'
              : 'sellables',
        );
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
              linkedToSchedules: claimable.linkedToSchedules,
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
        } else {
          setShouldLoadFromAPI(true);
        }
      } catch (error) {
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

  const steps = useMemo<Step[]>(
    () =>
      isClaimMode
        ? needsScheduleSelection
          ? ['schedule', 'payment']
          : ['payment']
        : needsScheduleSelection
          ? ['schedule', 'sellables', 'payment']
          : ['sellables', 'payment'],
    [isClaimMode, needsScheduleSelection],
  );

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
        item.linkedToSchedules
          ? {
              ...item,
              scheduleSlotId: selectedScheduleSlot
                ? selectedScheduleSlot.id
                : undefined,
            }
          : item,
      ),
    );
  }, [selectedScheduleSlot]);

  const accessSellables = useMemo(
    () =>
      checkoutData?.sellables.filter(
        (sellable) => sellable.type === 'access',
      ) ?? [],
    [checkoutData],
  );

  const addonSellables = useMemo(
    () =>
      checkoutData?.sellables.filter(
        (sellable) => sellable.type !== 'access',
      ) ?? [],
    [checkoutData],
  );

  const subtotal = useMemo(
    () =>
      isClaimMode
        ? 0
        : cartItems.reduce(
            (total, item) => total + item.price * item.quantity,
            0,
          ),
    [cartItems, isClaimMode],
  );

  const serviceChargeData =
    checkoutData?.serviceChargeByMethod?.[selectedPaymentMethod] ?? null;
  const effectiveServiceRate = isClaimMode
    ? 0
    : (serviceChargeData?.appliedRate ?? 0);
  const getPriceWithService = (basePrice: number): number =>
    Math.round(basePrice * (1 + effectiveServiceRate));
  const service = useMemo(
    () => Math.round(subtotal * effectiveServiceRate),
    [subtotal, effectiveServiceRate],
  );
  const total = useMemo(() => subtotal + service, [subtotal, service]);
  const hasAccessInCart = useMemo(
    () => cartItems.some((item) => item.type === 'access' && item.quantity > 0),
    [cartItems],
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
  const isScheduleContinueDisabled =
    needsScheduleSelection && !selectedScheduleSlot;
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

    if (sellable.linkedToSchedules && !selectedScheduleSlot) {
      showError('Selecciona un horario antes de agregar este acceso.');
      return;
    }

    setCartItems((prevItems) => {
      if (newQuantity <= 0) {
        return prevItems.filter((item) => item.id !== sellableId);
      }

      const scheduleSlotId =
        sellable.linkedToSchedules && selectedScheduleSlot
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
          linkedToSchedules: sellable.linkedToSchedules,
          type: sellable.type,
          scheduleSlotId,
        },
      ];
    });
  };

  const handleProceedFromSchedule = () => {
    if (isScheduleContinueDisabled) {
      showError('Selecciona un horario para continuar.');
      return;
    }
    setCurrentStep(isClaimMode ? 'payment' : 'sellables');
  };

  const handleProceedFromSellables = () => {
    if (isClaimMode) {
      setCurrentStep('payment');
      return;
    }

    if (cartItems.length === 0) {
      showError('Agrega al menos un item al carrito.');
      return;
    }
    if (!hasAccessInCart) {
      showError('Selecciona al menos un acceso.');
      return;
    }
    setCurrentStep('payment');
  };

  const handlePayment = () => {
    if (!checkoutData) {
      showError('No encontramos los datos del checkout.');
      return;
    }

    if (cartItems.length === 0) {
      showError('Agrega al menos un item al carrito.');
      setCurrentStep(isClaimMode ? 'payment' : 'sellables');
      return;
    }

    if (!isClaimMode && !serviceChargeData) {
      showError('No se pudo obtener el cargo por servicio.');
      return;
    }

    if (needsScheduleSelection) {
      if (!selectedScheduleSlot) {
        showError('Selecciona un horario antes de pagar.');
        setCurrentStep('schedule');
        return;
      }

      const missingSlot = cartItems.some(
        (item) => item.linkedToSchedules && !item.scheduleSlotId,
      );
      if (missingSlot) {
        showError('Selecciona un horario para tus accesos.');
        setCurrentStep('schedule');
        return;
      }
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

        if (item.scheduleSlotId) {
          payload.scheduleSlotId = item.scheduleSlotId;
        }

        return payload;
      });
    });

    const orderRequest = {
      subtotal,
      service,
      total,
      paymentMethod: selectedPaymentMethod,
      items: orderItems,
    };

    createOrderMutation.mutate(orderRequest);
  };

  if (
    isLoadingProfile ||
    isApiProfileLoading ||
    (!isClaimMode && !checkoutData) ||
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
                price: isClaimMode ? 0 : getPriceWithService(item.price),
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

  const renderSellableSelection = () => (
    <>
      {renderCartSummary()}
      <View style={styles.section}>
        <Text variant="h2" color="inverse" style={styles.sectionTitle}>
          Selecciona tu acceso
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
                  price: getPriceWithService(sellable.price),
                  minQuantity: sellable.minQuantity,
                  maxQuantity: sellable.maxQuantity,
                  step: sellable.step,
                }}
                quantity={quantity}
                onQuantityChange={handleQuantityChange}
                variant="modal"
                disabled={
                  sellable.linkedToSchedules &&
                  needsScheduleSelection &&
                  !selectedScheduleSlot
                }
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
                Selecciona un horario
              </Text>
              <ScheduleSlotSelector
                schedules={checkoutData.schedules}
                selectedSlot={selectedScheduleSlot}
                onSelectSlot={(slot) => {
                  setSelectedScheduleSlot(slot);
                  setCurrentStep(isClaimMode ? 'payment' : 'sellables');
                }}
              />
            </View>
          )}

          {!isClaimMode &&
            currentStep === 'sellables' &&
            renderSellableSelection()}

          {currentStep === 'payment' && (
            <>
              {needsScheduleSelection && selectedScheduleSlot && (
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
              {renderCartSummary()}
            </>
          )}
        </Animated.View>
      </ScrollView>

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
          {currentStep === 'payment' && !isClaimMode ? (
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
                ? isProcessingPayment ||
                  cartItems.length === 0 ||
                  (!isClaimMode && !serviceChargeData)
                : currentStep === 'schedule'
                  ? isScheduleContinueDisabled
                  : isSellablesContinueDisabled
            }
            loading={currentStep === 'payment' ? isProcessingPayment : false}
            total={total}
            currency="$"
            subtotal={isClaimMode ? 0 : subtotal}
            service={isClaimMode ? 0 : service}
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
  sectionTitle: {
    marginBottom: 12,
  },
  selectedItemsSection: {
    paddingHorizontal: spacing[5],
    marginBottom: 24,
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
