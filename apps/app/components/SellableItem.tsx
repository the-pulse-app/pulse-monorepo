import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, Text, colors } from '../design-system';

interface SellableItemProps {
  sellable: {
    id: string;
    name: string;
    description?: string;
    price: number;
    minQuantity?: number;
    maxQuantity?: number;
    step?: number;
  };
  quantity?: number; // Current quantity in cart (0 if not in cart)
  onQuantityChange: (sellableId: string, newQuantity: number) => void;
  variant?: 'modal' | 'cart'; // Different layouts for modal vs cart
  disabled?: boolean;
  editable?: boolean;
}

export default function SellableItem({
  sellable,
  quantity = 0,
  onQuantityChange,
  variant = 'modal',
  disabled = false,
  editable = true,
}: SellableItemProps) {
  const theme = useTheme();

  const minQuantity = sellable.minQuantity || 1;
  const maxQuantity = sellable.maxQuantity || 2;
  const step = sellable.step || 1;

  const handleIncrease = () => {
    const newQuantity = quantity + step;
    if (newQuantity <= maxQuantity) {
      onQuantityChange(sellable.id, newQuantity);
    }
  };

  const handleDecrease = () => {
    const newQuantity = quantity - step;
    if (newQuantity >= minQuantity) {
      onQuantityChange(sellable.id, newQuantity);
    } else if (newQuantity < minQuantity && quantity > 0) {
      // Remove from cart if below minimum
      onQuantityChange(sellable.id, 0);
    }
  };

  const canDecrease =
    quantity > minQuantity || (quantity > 0 && quantity <= minQuantity);
  const canIncrease = quantity < maxQuantity;

  if (variant === 'modal') {
    return (
      <TouchableOpacity
        style={[
          styles.modalItem,
          { borderColor: theme.colors.neutral[700] },
          (disabled || !editable) && { opacity: 0.5 },
        ]}
        onPress={() => {
          if (!disabled && editable) {
            const newQuantity = quantity > 0 ? quantity + step : minQuantity;
            if (newQuantity <= maxQuantity) {
              onQuantityChange(sellable.id, newQuantity);
            }
          }
        }}
        disabled={disabled || !editable}
      >
        <View style={styles.sellableInfo}>
          <Text variant="body1" color="inverse" style={styles.sellableName}>
            {sellable.name}
          </Text>
          {sellable.description && (
            <Text
              variant="body2"
              color="inverse"
              style={styles.sellableDescription}
            >
              {sellable.description}
            </Text>
          )}
        </View>
        <View style={styles.sellablePrice}>
          <Text variant="h2" color="brand" style={styles.priceText}>
            ${sellable.price}
          </Text>
          {quantity > 0 && (
            <Text variant="body2" color="inverse" style={styles.quantityBadge}>
              {quantity} en carrito
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  }

  // Cart variant
  return (
    <View style={[styles.cartItem, { borderColor: theme.colors.neutral[700] }]}>
      <View style={styles.itemDetails}>
        <Text variant="body1" color="inverse" style={styles.itemName}>
          {sellable.name}
        </Text>
        {sellable.description && (
          <Text variant="body2" color="inverse" style={styles.itemDescription}>
            {sellable.description}
          </Text>
        )}
      </View>

      <View style={styles.itemPriceSection}>
        <Text variant="h2" color="brand" style={styles.itemPrice}>
          ${sellable.price * quantity}
        </Text>

        {/* Quantity Controls */}
        <View style={styles.quantityControls}>
          <TouchableOpacity
            style={[
              styles.quantityButton,
              { backgroundColor: theme.colors.neutral[800] },
              (!canDecrease || !editable) && { opacity: 0.5 },
            ]}
            onPress={handleDecrease}
            disabled={!canDecrease || !editable}
          >
            <Ionicons name="remove" size={16} color={theme.colors.neutral[0]} />
          </TouchableOpacity>
          <Text variant="body1" color="inverse" style={styles.quantityText}>
            {quantity}
          </Text>
          <TouchableOpacity
            style={[
              styles.quantityButton,
              { backgroundColor: theme.colors.neutral[800] },
              (!canIncrease || !editable) && { opacity: 0.5 },
            ]}
            onPress={handleIncrease}
            disabled={!canIncrease || !editable}
          >
            <Ionicons name="add" size={16} color={theme.colors.neutral[0]} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Modal variant styles
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderRadius: 12,
  },
  sellableInfo: {
    flex: 1,
  },
  sellableName: {
    fontWeight: '600',
    marginBottom: 4,
  },
  sellableDescription: {
    opacity: 0.7,
    fontSize: 12,
  },
  sellablePrice: {
    alignItems: 'flex-end',
  },
  priceText: {
    fontWeight: '700',
  },
  quantityBadge: {
    marginTop: 4,
    opacity: 0.7,
    fontSize: 11,
  },

  // Cart variant styles
  cartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderRadius: 12,
    backgroundColor: colors.overlay.white.subtle,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontWeight: '600',
    marginBottom: 2,
  },
  itemDescription: {
    opacity: 0.7,
    fontSize: 12,
  },
  itemPriceSection: {
    alignItems: 'center',
  },
  itemPrice: {
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityText: {
    marginHorizontal: 12,
    minWidth: 20,
    textAlign: 'center',
    fontWeight: '600',
  },
});
