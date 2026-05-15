import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  Pressable,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  useTheme,
  spacing,
  borderRadius,
  borderWidths,
} from '../../design-system';

interface FilterOption {
  id: string;
  label: string;
}

interface DropdownFilterProps {
  label: string;
  options: FilterOption[];
  selectedOptions: string[];
  onSelectionChange: (selectedIds: string[]) => void;
  loading?: boolean;
}

export default function DropdownFilter({
  label,
  options,
  selectedOptions,
  onSelectionChange,
  loading = false,
}: DropdownFilterProps) {
  const theme = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({
    top: 0,
    left: 0,
    width: 0,
  });
  const buttonRef = useRef<TouchableOpacity>(null);

  const handleOpenDropdown = useCallback(() => {
    if (buttonRef.current) {
      buttonRef.current.measure((fx, fy, width, height, px, py) => {
        const screenHeight = Dimensions.get('window').height;
        const dropdownHeight = Math.min(400, options.length * 50 + 100);

        // Calculate position - show below button if space, above if not
        const spaceBelow = screenHeight - (py + height);
        const showAbove = spaceBelow < dropdownHeight && py > dropdownHeight;

        setDropdownPosition({
          top: showAbove ? py - dropdownHeight : py + height + 8,
          left: Math.max(16, px),
          width: Math.max(250, width),
        });
        setIsOpen(true);
      });
    }
  }, [options.length]);

  const handleToggleOption = (optionId: string) => {
    if (selectedOptions.includes(optionId)) {
      onSelectionChange(selectedOptions.filter((id) => id !== optionId));
    } else {
      onSelectionChange([...selectedOptions, optionId]);
    }
  };

  const selectedCount = selectedOptions.length;

  return (
    <>
      <TouchableOpacity
        ref={buttonRef}
        style={[
          styles.button,
          {
            backgroundColor:
              selectedCount > 0 ? theme.colors.primary[500] : 'transparent',
            borderColor:
              selectedCount > 0
                ? theme.colors.primary[600]
                : theme.colors.neutral[300],
            borderWidth: 1,
          },
        ]}
        onPress={handleOpenDropdown}
        activeOpacity={0.7}
      >
        {selectedCount > 0 ? (
          <Pressable
            onPress={() => onSelectionChange([])}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`Quitar filtro ${label}`}
            style={styles.clearButton}
          >
            <Ionicons
              name="close"
              size={14}
              color={theme.colors.neutral[1000]}
            />
          </Pressable>
        ) : null}
        <Text
          style={[
            styles.buttonText,
            {
              color:
                selectedCount > 0
                  ? theme.colors.neutral[1000]
                  : theme.colors.neutral[300],
            },
          ]}
        >
          {label}
          {selectedCount > 0 && ` (${selectedCount})`}
        </Text>
        <Ionicons
          name={isOpen ? 'chevron-up' : 'chevron-down'}
          size={16}
          color={
            selectedCount > 0
              ? theme.colors.neutral[1000]
              : theme.colors.neutral[700]
          }
        />
      </TouchableOpacity>

      <Modal
        visible={isOpen}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsOpen(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setIsOpen(false)}>
          <View
            style={[
              styles.dropdown,
              {
                backgroundColor: theme.colors.neutral[1000],
                borderColor: theme.colors.neutral[700],
                borderWidth: 1,
                position: 'absolute',
                top: dropdownPosition.top,
                left: dropdownPosition.left,
                width: dropdownPosition.width,
                maxWidth: Dimensions.get('window').width - 32,
                ...theme.shadows.lg,
              },
            ]}
          >
            <ScrollView
              style={styles.optionsList}
              showsVerticalScrollIndicator={false}
            >
              {loading ? (
                <View style={styles.loadingContainer}>
                  <Text
                    style={[
                      styles.loadingText,
                      { color: theme.colors.neutral[500] },
                    ]}
                  >
                    Cargando...
                  </Text>
                </View>
              ) : (
                options.map((option) => (
                  <TouchableOpacity
                    key={option.id}
                    style={styles.optionItem}
                    onPress={() => handleToggleOption(option.id)}
                  >
                    <View
                      style={[
                        styles.checkbox,
                        {
                          borderColor: theme.colors.neutral[400],
                          backgroundColor: selectedOptions.includes(option.id)
                            ? theme.colors.primary[500]
                            : 'transparent',
                        },
                      ]}
                    >
                      {selectedOptions.includes(option.id) && (
                        <Ionicons
                          name="checkmark"
                          size={14}
                          color={theme.colors.neutral[1000]}
                        />
                      )}
                    </View>
                    <Text
                      style={[
                        styles.optionText,
                        { color: theme.colors.neutral[100] },
                      ]}
                    >
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[4],
    height: 36,
    borderRadius: 14,
    marginRight: spacing[2],
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '500',
    marginRight: spacing[1],
  },
  clearButton: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing[1.5],
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  dropdown: {
    maxHeight: 400,
    borderRadius: 14,
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[2],
  },
  optionsList: {
    flexGrow: 0,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[2],
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: borderWidths[1],
    marginRight: spacing[3],
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: {
    fontSize: 16,
  },
  loadingContainer: {
    padding: spacing[5],
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 14,
  },
});
