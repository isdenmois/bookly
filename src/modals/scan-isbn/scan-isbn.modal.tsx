import React, { useCallback } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { BarcodeScanner } from 'components/barcode-scanner';
import { Dialog } from 'components';
import { ModalRoutes, ModalScreenProps } from 'navigation/routes';

type Props = ModalScreenProps<ModalRoutes.ScanIsbn>;

export function ScanIsbnModal({ navigation, route }: Props) {
  const onScan = useCallback(
    (code: string) => {
      const emit: any = route.params?.onScan;
      if (!code || !emit || emit.e) return;

      emit.e = true;
      emit(code.replace(/-/g, ''));
      navigation.goBack();
    },
    [navigation, route.params],
  );

  return (
    <Dialog style={s.d} title='modal.scan-isbn'>
      <View style={s.cameraRow}>
        <BarcodeScanner style={s.camera} onScan={onScan} />
      </View>
    </Dialog>
  );
}

const s = StyleSheet.create({
  d: {
    paddingHorizontal: 20,
  } as ViewStyle,
  cameraRow: {
    height: 300,
    alignItems: 'center',
    justifyContent: 'center',
  } as ViewStyle,
  camera: {
    width: 200,
    height: 200,
  } as ViewStyle,
});
