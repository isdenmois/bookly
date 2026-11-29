import { useEffect } from 'react';
import type { ViewStyle } from 'react-native';
import { Text, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { useCameraDevice, useCameraPermission } from 'react-native-vision-camera';
import { CodeScanner } from 'react-native-vision-camera-barcode-scanner';

interface Props {
  style?: ViewStyle;
  onScan: (code: string) => void;
}

export function BarcodeScanner({ style, onScan }: Props) {
  const device = useCameraDevice('back');
  const { hasPermission, canRequestPermission, requestPermission } = useCameraPermission();

  useEffect(() => {
    if (!hasPermission && canRequestPermission) {
      void requestPermission();
    }
  }, [hasPermission, canRequestPermission, requestPermission]);

  if (!device || !hasPermission) {
    return (
      <View style={[style, styles.placeholder]}>
        <Text style={styles.placeholderText}>camera.unavailable</Text>
      </View>
    );
  }

  return (
    <View style={style}>
      <CodeScanner
        style={StyleSheet.absoluteFill}
        isActive
        barcodeFormats={['ean-13', 'ean-8', 'upc-a']}
        onBarcodeScanned={barcodes => {
          const code = barcodes[0]?.rawValue;
          if (code) {
            onScan(code);
          }
        }}
        onError={error => console.error(error)}
      />
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    color: theme.colors.textSecondary,
  },
}));
