import React, { useEffect, useState } from 'react';
import { Text, View, ViewStyle } from 'react-native';
import { Camera, useCameraDevice, useCodeScanner } from 'react-native-vision-camera';
import { StyleSheet } from 'react-native-unistyles';

interface Props {
  style?: ViewStyle;
  onScan: (code: string) => void;
}

export function BarcodeScanner({ style, onScan }: Props) {
  const device = useCameraDevice('back');
  const [hasPermission, setHasPermission] = useState(false);

  useEffect(() => {
    (async () => {
      const status = await Camera.getCameraPermissionStatus();
      if (status === 'granted') {
        setHasPermission(true);

        return;
      }

      const request = await Camera.requestCameraPermission();
      setHasPermission(request === 'granted');
    })();
  }, []);

  const codeScanner = useCodeScanner({
    codeTypes: ['ean-13', 'ean-8', 'upc-a'],
    onCodeScanned: codes => {
      const code = codes[0]?.value;
      if (code) {
        onScan(code);
      }
    },
  });

  if (!device || !hasPermission) {
    return (
      <View style={[style, styles.placeholder]}>
        <Text style={styles.placeholderText}>camera.unavailable</Text>
      </View>
    );
  }

  return (
    <View style={style}>
      <Camera {...({ style: StyleSheet.absoluteFill } as any)} device={device} isActive codeScanner={codeScanner} />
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
