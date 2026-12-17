import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useState } from 'react';
import { ScrollView, ToastAndroid, View } from 'react-native';
import { Divider } from 'react-native-paper';
import { useDispatch } from 'react-redux';

import CLEAR from '../../assets/images/icon_clear.png';
import SCAN from '../../assets/images/scan.jpg';
import TICK from '../../assets/images/tick.png';
import Button from '../../components/Button';
import InputBox from '../../components/InputBox';
import showPopup from '../../components/Popup';
import { updateContainerStatus } from '../../redux/actions/lpn';
import Theme from '../../utils/Theme';
import OrderDetailsSection from '../OutboundLoadingDetails/OrderDetailsSection';
import styles from '../OutboundStockDetails/styles';

// LPN loading
const OutboundLoadingContainer = () => {
  const dispatch = useDispatch();
  const route = useRoute();
  const { container, scanned, shipment }: any = route.params;
  const navigation = useNavigation<any>();

  const [scannedLPN, setScannedLPN] = useState<string>(scanned ? container?.containerNumber ?? '' : '');
  const [scannedLoadingLocation, setScannedLoadingLocation] = useState<string>(shipment?.loadingLocationNumber ?? '');

  const getIcon = (property: string, scannedValue: string) => {
    if (!property || (property && property === scannedValue)) {
      return TICK;
    }

    if (!scannedValue) {
      return SCAN;
    }

    return CLEAR;
  };

  const isPropertyValid = (property: string, scannedValue: string) => {
    if (!property && !scannedValue) {
      return true;
    }

    return property === scannedValue;
  };

  const loadContainer = () => {
    try {
      let errorTitle = '';
      let errorMessage = '';

      const loadingLocationNumber = shipment?.loadingLocationNumber;
      const scannedLPNValid = isPropertyValid(container?.containerNumber, scannedLPN);
      const scannedLoadingLocationValid = isPropertyValid(shipment?.loadingLocationNumber, scannedLoadingLocation);

      if (!scannedLPNValid) {
        errorTitle = 'LPN Container Number is invalid';
        errorMessage = 'Scan proper LPN Container Number';
      }

      if (loadingLocationNumber && !scannedLoadingLocationValid) {
        errorTitle = 'Loading Location is invalid';
        errorMessage = 'Scanned Loading Location is not for this load';
      }

      if (errorTitle != '') {
        showPopup({
          title: errorTitle,
          message: errorMessage
        });
        return Promise.resolve(null);
      }

      let payload;
      if (!loadingLocationNumber && scannedLoadingLocation) {
        payload = {
          status: 'LOADED',
          loadingLocation: scannedLoadingLocation
        };
      } else {
        payload = {
          status: 'LOADED'
        };
      }

      const actionCallback = (data: any) => {
        if (data?.error) {
          showPopup({
            title: data.errorMessage ? 'Failed to load container' : null,
            message: data.errorMessage || 'Failed to load container'
          });
          return;
        }

        ToastAndroid.show('Loaded container successfully!', ToastAndroid.SHORT);

        navigation.navigate('OutboundLoadingDetails', {
          shipmentId: shipment?.id,
          refetchShipment: true
        });
      };

      dispatch(updateContainerStatus(container?.id as string, payload, actionCallback));
    } catch (e) {
      const title = e.message ? 'Failed load container' : null;
      const message = e.message || 'Failed load container';
      showPopup({
        title: title,
        message: message,
        negativeButtonText: 'Cancel'
      });
      return Promise.resolve(null);
    }
  };

  return (
    <ScrollView>
      <View style={[styles.contentContainer, { backgroundColor: Theme.colors.surface }]}>
        <OrderDetailsSection shipment={shipment} isLoadingLocationActive={!!shipment?.loadingLocationNumber} />
      </View>
      <Divider />
      <View style={styles.contentContainer}>
        <InputBox
          value={scannedLPN}
          placeholder={container?.containerNumber || "LPN's Container Number"}
          label={"LPN's Container Number"}
          disabled={false}
          onEndEdit={(value: any) => setScannedLPN(value)}
          onChange={(value: any) => setScannedLPN(value)}
          editable
          icon={getIcon(container?.containerNumber, scannedLPN)}
          onIconClick={() => {
            if (scannedLPN && !isPropertyValid(container?.containerNumber, scannedLPN)) {
              setScannedLPN('');
              return;
            }
            showPopup({
              message: `Scan LPN's container number. Expected: ${
                container?.containerNumber || 'DEFAULT (empty)'
              }.\n\nTo validate LPN's container number click on this field and scan LPN's container number.`,
              positiveButton: {
                text: 'Ok'
              }
            });
          }}
        />
        <InputBox
          value={scannedLoadingLocation}
          placeholder={shipment?.loadingLocationNumber || 'Loading Location'}
          label={'Loading Location'}
          disabled={false}
          onEndEdit={(value: any) => setScannedLoadingLocation(value)}
          onChange={(value: any) => setScannedLoadingLocation(value)}
          editable
          icon={getIcon(shipment?.loadingLocationNumber, scannedLoadingLocation)}
          onIconClick={() => {
            if (scannedLoadingLocation && !isPropertyValid(shipment?.loadingLocationNumber, scannedLoadingLocation)) {
              setScannedLoadingLocation('');
              return;
            }
            showPopup({
              message: `Scan Loading Location Number. Expected: ${
                shipment?.loadingLocationNumber || 'DEFAULT (empty)'
              }.\n\nTo validate Loading Location Number click on this field and scan Loading Location Number.`,
              positiveButton: {
                text: 'Ok'
              }
            });
          }}
        />
        <Button
          title="Load Container"
          size="100%"
          onPress={() => loadContainer()}
          disabled={false}
          style={styles.loadButton}
        />
      </View>
    </ScrollView>
  );
};

export default OutboundLoadingContainer;
