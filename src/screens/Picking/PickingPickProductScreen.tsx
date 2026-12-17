import * as React from 'react';
import { ScrollView, View } from 'react-native';
import { Divider, Paragraph, Subheading } from 'react-native-paper';

import { ProductDetails } from '../../components/ProductDetails';
import { ScanErrorText } from '../../components/ScanErrorText';
import { ScannerInput } from '../../components/ScannerInput';
import { SearchButton } from '../../components/SearchButton';
import { useSearchButton } from '../../components/SearchButton/useSearchButton';
import { EMPTY_STRING, HYPHEN } from '../../constants';
import { useProductLookup } from '../../hooks/useProductLookup';
import { useScanField } from '../../hooks/useScanField';
import { navigate } from '../../NavigationService';
import { parseFromISODateToLocaleString } from '../../utils/utils';
import { CustomerDetails } from './CustomerDetails';
import { HandlingInstructions } from './HandlingInstructions';
import { OrderCommentsItem } from './OrderComments';
import { orderStagedAtItems } from './lib';
import { usePickingContext } from './PickingContext';
import styles from './styles';

export default function PickingPickProductScreen() {
  const { currentTask, currentTaskIndex, allTasksCount } = usePickingContext();
  const productScan = useScanField();
  const { lookup, cancel } = useProductLookup();
  const productScanOnChange = productScan.onChange;
  // A changed or cleared input abandons the scan still being looked up, so its late result can't act on the screen
  const handleProductChange = React.useCallback(
    (text: string) => {
      cancel();
      productScanOnChange(text);
    },
    [cancel, productScanOnChange]
  );
  const { isSearchOpen, searchButtonProps } = useSearchButton({ onSelect: handleProductChange, onOpen: cancel });

  if (!currentTask) {
    return null;
  }

  function handleScan(scannedBarcode: string) {
    const expectedProduct = currentTask?.product;

    lookup(scannedBarcode, ({ productIds, error }) => {
      if (error) {
        productScan.fail(error);
        return;
      }

      if (!expectedProduct?.id || !productIds?.includes(expectedProduct.id)) {
        productScan.fail(`Incorrect product scanned (${scannedBarcode}). Expected: ${expectedProduct?.productCode}.`);
        return;
      }

      productScan.pass();
      navigate('PickingPickQuantity');

      productScan.setValue(EMPTY_STRING);
    });
  }

  return (
    <ScrollView style={styles.flex1} keyboardShouldPersistTaps="handled">
      <ProductDetails.Provider product={currentTask.product} status={currentTask.status}>
        <ProductDetails.Root>
          <ProductDetails.Header>
            <ProductDetails.Badge icon="navigation" label="Pick Task">
              {`${currentTaskIndex + 1} / ${allTasksCount}`}
            </ProductDetails.Badge>
          </ProductDetails.Header>

          <ProductDetails.Separator />
          <ProductDetails.Title isActive />
          <ProductDetails.Caption
            title={currentTask.inventoryItem.lotNumber}
            subtitle={parseFromISODateToLocaleString(currentTask.inventoryItem.expirationDate)}
          />

          <ProductDetails.List
            items={[
              {
                icon: 'identifier',
                label: 'Order Number',
                value: currentTask.requisitionNumber || HYPHEN
              }
            ]}
          />
          <CustomerDetails
            name={currentTask.destination}
            locationType={currentTask.destinationLocationType}
            address={currentTask.destinationAddress}
          />
          <HandlingInstructions
            requirements={currentTask.handlingRequirements}
            requisitionNumber={currentTask.requisitionNumber}
          />
          <ProductDetails.List
            items={[
              {
                icon: 'account',
                label: 'Assignee',
                value: currentTask?.assignee
                  ? `${currentTask?.assignee?.firstName} ${currentTask?.assignee?.lastName}`.trim()
                  : HYPHEN
              },
              {
                icon: 'package',
                label: 'Quantity Picked',
                value: `${currentTask.quantityPicked || 0} / ${currentTask.quantityRequired}`
              },
              { icon: 'pin', label: 'Pick Location', value: currentTask.location?.name || 'Default' },
              ...orderStagedAtItems(currentTask)
            ]}
          />
        </ProductDetails.Root>

        <Divider />

        <View style={[styles.wrapperWithPadding]}>
          <Subheading style={styles.subheading}>Scan Product Barcode</Subheading>
          <Paragraph style={styles.paragraph}>
            Point your barcode scanner at the product barcode or use search to find it.
          </Paragraph>

          <View style={styles.scannerRow}>
            <ScannerInput
              style={styles.scannerInput}
              label="Product Barcode"
              value={productScan.value}
              isEnabled={!isSearchOpen}
              danger={!!productScan.error}
              onChange={handleProductChange}
              onSubmit={handleScan}
            />
            <SearchButton searchType="product" {...searchButtonProps} />
          </View>
          <ScanErrorText message={productScan.error} />
          <OrderCommentsItem comments={currentTask.comments} requisitionNumber={currentTask.requisitionNumber} />
        </View>
      </ProductDetails.Provider>
    </ScrollView>
  );
}
