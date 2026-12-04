import React, { useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { Button, Card, Chip, Divider, Paragraph, Subheading, Text } from 'react-native-paper';

import { LayoutStyle } from '../../assets/styles';
import EmptyView from '../../components/EmptyView';
import { ProductDetails } from '../../components/ProductDetails';
import { ScanErrorText } from '../../components/ScanErrorText';
import { ScannerInput } from '../../components/ScannerInput';
import { SearchButton } from '../../components/SearchButton';
import { useSearchButton } from '../../components/SearchButton/useSearchButton';
import { EMPTY_STRING, HYPHEN } from '../../constants';
import { useScanField } from '../../hooks/useScanField';
import { navigate, resetToRoutes } from '../../NavigationService';
import { ContainerToStage, sessionTitle, summarizeListTasks } from './lib';
import { useReplenishmentContext } from './ReplenishmentContext';
import { useReplenishmentScanLog } from './scanLog';
import styles from './styles';

/**
 * Stages the containers of the list (or of the sequential session) one by one: the picker scans a staging lane set aside for bin replenishment
 * (BIN_REPLENISHMENT activity), which the search lists, and the server rejects any other location.
 */
export function ReplenishmentStagingLocationScreen() {
  const {
    currentList,
    isSequential,
    listTasks,
    loadListTasks,
    dropContainerAtStagingLocation,
    resetReplenishmentSession
  } = useReplenishmentContext();
  const stagingScan = useScanField();
  const { isSearchOpen, searchButtonProps } = useSearchButton({ onSelect: stagingScan.onChange });
  const logScan = useReplenishmentScanLog();

  // Taken once, so staging a container does not shift the ones left
  const [containers, setContainers] = useState<ContainerToStage[] | undefined>(undefined);
  const [containerIndex, setContainerIndex] = useState(0);

  const hasRequestedTasks = useRef(false);
  // A drop in progress: another scan is refused until it reports back, or it would stage a container the server
  // has already staged. The ref refuses a scan in the same tick.
  const submitting = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasLoadedTasks, setHasLoadedTasks] = useState(false);

  useEffect(() => {
    if (containers) {
      return;
    }
    // The summary loads the tasks of the list before staging; load them here only when they are missing
    if (listTasks.length > 0 || hasLoadedTasks) {
      setContainers(summarizeListTasks(listTasks).containersToStage);
      return;
    }
    if (!hasRequestedTasks.current) {
      hasRequestedTasks.current = true;
      loadListTasks(() => setHasLoadedTasks(true));
    }
  }, [containers, listTasks, hasLoadedTasks, loadListTasks]);

  if (!containers) {
    return null;
  }

  const current = containers[containerIndex];

  if ((!currentList && !isSequential) || !current) {
    return (
      <View style={styles.flex1}>
        <EmptyView title="Replenishment Staging" description="There are no replenishment containers to stage." />
        <Button mode="text" style={styles.marginBottom} onPress={() => navigate('ReplenishmentList')}>
          Back To List
        </Button>
      </View>
    );
  }

  const containerNumber = current.container.locationNumber;

  function completeStaging() {
    const message = currentList
      ? `${currentList.orderNumber} is staged and ready for putaway.`
      : 'The containers are staged and ready for putaway.';
    Alert.alert('Staging Complete', message, [
      {
        text: 'OK',
        onPress: () => {
          resetReplenishmentSession();
          resetToRoutes([{ name: 'Drawer', params: { screen: 'Dashboard' } }]);
        }
      }
    ]);
  }

  function handleScan(stagingLocationId: string) {
    if (!stagingLocationId || submitting.current) {
      return;
    }

    submitting.current = true;
    setIsSubmitting(true);
    dropContainerAtStagingLocation(current.container.id, stagingLocationId, ({ errorMessage }) => {
      submitting.current = false;
      setIsSubmitting(false);
      if (errorMessage) {
        logScan('STAGING', 'FAIL', stagingLocationId, undefined, {
          message: `${containerNumber}: ${errorMessage}`
        });
        stagingScan.fail(errorMessage);
        return;
      }

      logScan('STAGING', 'PASS', stagingLocationId, undefined, {
        message: containerNumber
      });
      stagingScan.setValue(EMPTY_STRING);
      if (containerIndex + 1 < (containers?.length ?? 0)) {
        stagingScan.pass();
        setContainerIndex(containerIndex + 1);
        return;
      }
      stagingScan.pass(completeStaging);
    });
  }

  return (
    <ScrollView style={styles.flex1} keyboardShouldPersistTaps="handled">
      <Card style={LayoutStyle.listItemContainer}>
        <Card.Content>
          <View style={styles.headerRow}>
            <Chip icon="identifier" style={[styles.chipDefault, styles.orderNumberChip]}>
              <Text style={[styles.orderNumberText, styles.fontBold]}>
                {sessionTitle(currentList, listTasks) ?? HYPHEN}
              </Text>
            </Chip>
            <Chip icon="navigation" style={styles.chipDefault}>
              <Text style={styles.chipText}>
                Container:{' '}
                <Text style={[styles.chipText, styles.fontBold]}>{`${containerIndex + 1} / ${containers.length}`}</Text>
              </Text>
            </Chip>
          </View>

          <Divider style={styles.divider} />

          <ProductDetails.List
            items={[
              { icon: 'package-variant-closed', label: 'Replenishment Container ID', value: containerNumber },
              {
                icon: 'barcode',
                label: 'Products',
                value: current.tasks.map((task) => `${task.product?.productCode} (${task.quantityPicked})`).join(', ')
              }
            ]}
          />
        </Card.Content>
      </Card>

      <View style={styles.wrapperWithPadding}>
        <Subheading style={styles.subheading}>Scan Staging Location</Subheading>
        <Paragraph style={styles.paragraph}>
          Put the container in the staging location and scan its barcode, or use search to find it.
        </Paragraph>

        <View style={styles.scannerRow}>
          <ScannerInput
            style={styles.scannerInput}
            label="Staging Location ID"
            value={stagingScan.value}
            isEnabled={!isSearchOpen && !isSubmitting}
            danger={!!stagingScan.error}
            onChange={stagingScan.onChange}
            onSubmit={handleScan}
          />
          <SearchButton searchType="replenishmentStagingLocation" {...searchButtonProps} />
        </View>
        <ScanErrorText message={stagingScan.error} />
      </View>
    </ScrollView>
  );
}
