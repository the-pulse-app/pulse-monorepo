import React, { useState } from 'react';
import {
  Alert,
  Linking,
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Markdown from 'react-native-markdown-display';
import {
  orderControllerGetBankTransferReceiptUrl,
  useOrderControllerUploadBankTransferReceipt,
} from '@pulse/api-client/react';
import { Text, spacing, colors, borderRadius } from '../design-system';

interface BankTransferDetailsProps {
  orderId: string;
  instructionsMarkdown?: string | null;
  hasReceipt: boolean;
  isPending: boolean;
  onUploaded?: () => Promise<void> | void;
}

export function BankTransferDetails({
  orderId,
  instructionsMarkdown,
  hasReceipt,
  isPending,
  onUploaded,
}: BankTransferDetailsProps) {
  const [isOpeningReceipt, setIsOpeningReceipt] = useState(false);
  const uploadReceiptMutation = useOrderControllerUploadBankTransferReceipt();

  const handleUploadReceipt = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      quality: 0.8,
      base64: false,
    });

    if (result.canceled || !result.assets[0]) {
      return;
    }

    const asset = result.assets[0];
    const fileObject = {
      uri: asset.uri,
      type: asset.mimeType || 'image/jpeg',
      name: asset.fileName || `receipt-${Date.now()}.jpg`,
    };

    let uploadFile: Blob;
    if (Platform.OS === 'web') {
      const webFile = (asset as ImagePicker.ImagePickerAsset & { file?: File })
        .file;
      if (webFile) {
        uploadFile = webFile;
      } else {
        const response = await fetch(asset.uri);
        const blob = await response.blob();
        uploadFile = new File([blob], fileObject.name, {
          type: fileObject.type,
        });
      }
    } else {
      uploadFile = fileObject as unknown as Blob;
    }

    try {
      await uploadReceiptMutation.mutateAsync({
        id: orderId,
        data: {
          file: uploadFile as File,
        },
      });
      await onUploaded?.();
    } catch (error) {
      Alert.alert('Error', 'No se pudo subir el comprobante.');
    }
  };

  const handleOpenReceipt = async () => {
    setIsOpeningReceipt(true);
    try {
      const response = await orderControllerGetBankTransferReceiptUrl(orderId);
      if (response.signedUrl) {
        await Linking.openURL(response.signedUrl);
      }
    } catch {
      Alert.alert('Error', 'No se pudo abrir el comprobante.');
    } finally {
      setIsOpeningReceipt(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text variant="h3" color="inverse">
        Transferencia bancaria
      </Text>
      {instructionsMarkdown ? (
        <Markdown style={markdownStyles}>{instructionsMarkdown}</Markdown>
      ) : (
        <Text variant="body2" color="muted">
          El organizador todavía no cargó instrucciones.
        </Text>
      )}

      <View style={styles.actions}>
        {isPending ? (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => void handleUploadReceipt()}
            disabled={uploadReceiptMutation.isPending}
          >
            <Text variant="body1" color="inverse">
              {uploadReceiptMutation.isPending
                ? 'Subiendo comprobante...'
                : hasReceipt
                  ? 'Reemplazar comprobante'
                  : 'Subir comprobante'}
            </Text>
          </TouchableOpacity>
        ) : null}

        {hasReceipt ? (
          <TouchableOpacity
            style={[styles.actionButton, styles.secondaryButton]}
            onPress={() => void handleOpenReceipt()}
            disabled={isOpeningReceipt}
          >
            <Text variant="body1" color="inverse">
              {isOpeningReceipt ? 'Abriendo...' : 'Ver comprobante'}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.neutral[900],
    borderRadius: borderRadius.xl,
    padding: spacing[4],
    gap: spacing[3],
  },
  actions: {
    gap: spacing[2],
  },
  actionButton: {
    borderRadius: borderRadius.lg,
    backgroundColor: 'transparent',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.neutral[0],
  },
  secondaryButton: {
    borderColor: colors.neutral[0],
  },
});

const markdownStyles = {
  body: {
    color: colors.neutral[0],
    fontSize: 15,
    lineHeight: 22,
  },
  paragraph: {
    marginTop: 0,
    marginBottom: spacing[2],
  },
  bullet_list: {
    marginBottom: spacing[2],
  },
  ordered_list: {
    marginBottom: spacing[2],
  },
  heading3: {
    color: colors.neutral[0],
  },
  strong: {
    color: colors.neutral[0],
    fontWeight: '700' as const,
  },
  em: {
    color: colors.neutral[100],
    fontStyle: 'italic' as const,
  },
  link: {
    color: colors.primary[400],
  },
  code_inline: {
    color: colors.neutral[0],
    backgroundColor: colors.neutral[800],
  },
};
