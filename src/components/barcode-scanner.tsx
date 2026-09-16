import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Camera, useCameraDevice, useCodeScanner } from 'react-native-vision-camera';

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
      <View style={[style, s.placeholder]}>
        <Text style={s.placeholderText}>camera.unavailable</Text>
      </View>
    );
  }

  return (
    <View style={style}>
      <Camera {...({ style: StyleSheet.absoluteFill } as any)} device={device} isActive codeScanner={codeScanner} />
    </View>
  );
}

const s = StyleSheet.create({
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    color: '#757575',
  },
});
