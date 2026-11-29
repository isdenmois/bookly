import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Dialog } from '@/components';
import { BarcodeScanner } from '@/components/barcode-scanner';
import type { ModalRoutes, ModalScreenProps } from '@/navigation/routes';
import { useEvent } from '@/utils/use-event';

type Props = ModalScreenProps<ModalRoutes.ScanIsbn>;

export function ScanIsbnModal({ navigation, route }: Props) {
  const onScan = useEvent((code: string) => {
    const emit: any = route.params?.onScan;
    if (!code || !emit || emit.e) return;

    emit.e = true;
    emit(code.replace(/-/g, ''));
    navigation.goBack();
  });

  return (
    <Dialog style={styles.d} title='modal.scan-isbn'>
      <View style={styles.cameraRow}>
        <BarcodeScanner style={styles.camera} onScan={onScan} />
      </View>
    </Dialog>
  );
}

const styles = StyleSheet.create({
  d: {
    paddingHorizontal: 20,
  },
  cameraRow: {
    height: 300,
    alignItems: 'center',
    justifyContent: 'center',
  },
  camera: {
    width: 200,
    height: 200,
  },
});
