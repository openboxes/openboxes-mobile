import React, { useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { Button, Divider, Paragraph, Subheading } from 'react-native-paper';

import EmptyView from '../../components/EmptyView';
import { ScanErrorText } from '../../components/ScanErrorText';
import { ScannerInput } from '../../components/ScannerInput';
import { SearchButton } from '../../components/SearchButton';
import { useSearchButton } from '../../components/SearchButton/useSearchButton';
import { EMPTY_STRING } from '../../constants';
import { useScanField } from '../../hooks/useScanField';
import { navigate } from '../../NavigationService';
import { useReplenishmentContext } from './ReplenishmentContext';
import { ReplenishmentTaskDetails } from './ReplenishmentTaskDetails';
import { useReplenishmentScanLog } from './scanLog';
import styles from './styles';

export function ReplenishmentLocationScreen() {
  const { currentList, currentTask, currentTaskIndex, tasksCount, openTasksCount, skipCurrentTask, startCurrentTask } =
    useReplenishmentContext();
  const locationScan = useScanField();
  const resetLocationScan = locationScan.setValue;
  const { isSearchOpen, searchButtonProps } = useSearchButton({ onSelect: locationScan.onChange });
  const logScan = useReplenishmentScanLog();
  // Starting the task and skipping it exclude each other: a skip confirmed while the start is in flight would bring
  // the next task into view, and the start would then open it without its location scanned. The refs refuse an action
  // in the same tick, the states disable the scanner and Skip.
  const starting = useRef(false);
  const [isStarting, setIsStarting] = useState(false);
  const skipConfirming = useRef(false);
  const [isSkipConfirming, setIsSkipConfirming] = useState(false);
  const currentTaskId = useRef(currentTask?.id);
  currentTaskId.current = currentTask?.id;

  // A skipped task brings another one into view, which needs a fresh scan
  useEffect(() => {
    resetLocationScan(EMPTY_STRING);
  }, [currentTask?.id, resetLocationScan]);

  if (!currentTask) {
    return (
      <View style={styles.flex1}>
        <EmptyView
          title="No Replenishment Task"
          description="There is no replenishment task to work on. Choose a replenishment list to start."
        />
        <Button mode="text" style={styles.marginBottom} onPress={() => navigate('ReplenishmentList')}>
          Back To List
        </Button>
      </View>
    );
  }

  const expectedLocation = currentTask.location?.locationNumber;

  function handleScan(locationBarcode: string) {
    if (starting.current || skipConfirming.current) {
      return;
    }
    if (!expectedLocation) {
      logScan('LOCATION', 'FAIL', locationBarcode);
      locationScan.fail('There is no pick location assigned to this task.');
      return;
    }

    if (locationBarcode !== expectedLocation) {
      logScan('LOCATION', 'FAIL', locationBarcode, expectedLocation);
      locationScan.fail(
        `Incorrect location for Picking. Please Scan Again (scanned ${locationBarcode}, expected ${expectedLocation}).`
      );
      return;
    }

    // The scan is the picker's first input on the task: it is assigned to them now, not when it is shown, so a task
    // that is only viewed or skipped stays free for other pickers
    const taskId = currentTask?.id;
    starting.current = true;
    setIsStarting(true);
    startCurrentTask(({ errorMessage }) => {
      starting.current = false;
      setIsStarting(false);
      if (currentTaskId.current !== taskId) {
        // Another task is in view by now: it needs its own location scan
        locationScan.setValue(EMPTY_STRING);
        return;
      }
      if (errorMessage) {
        logScan('LOCATION', 'FAIL', locationBarcode, expectedLocation, { message: errorMessage });
        locationScan.fail(`Unable to start this task: ${errorMessage}`);
        return;
      }
      logScan('LOCATION', 'PASS', locationBarcode, expectedLocation);
      locationScan.setValue(EMPTY_STRING);
      locationScan.pass();
      navigate('ReplenishmentProduct');
    });
  }

  function handleSkip() {
    if (starting.current || skipConfirming.current) {
      return;
    }
    const endConfirming = () => {
      skipConfirming.current = false;
      setIsSkipConfirming(false);
    };
    skipConfirming.current = true;
    setIsSkipConfirming(true);
    Alert.alert(
      'Skip Replenishment Task',
      'Are you sure you want to skip this task? It will be moved to the end of the list.',
      [
        { text: 'Cancel', style: 'cancel', onPress: endConfirming },
        {
          text: 'Skip',
          style: 'destructive',
          onPress: () => {
            endConfirming();
            skipCurrentTask();
          }
        }
      ],
      { cancelable: true, onDismiss: endConfirming }
    );
  }

  return (
    <ScrollView style={styles.flex1} keyboardShouldPersistTaps="handled">
      <ReplenishmentTaskDetails
        task={currentTask}
        list={currentList}
        taskIndex={currentTaskIndex}
        tasksCount={tasksCount}
      />

      <Divider />

      <View style={styles.wrapperWithPadding}>
        <Subheading style={styles.subheading}>Scan Pick Location Barcode</Subheading>
        <Paragraph style={styles.paragraph}>
          Point your barcode scanner at the pick location barcode or use search to find it.
        </Paragraph>

        <View style={styles.scannerRow}>
          <ScannerInput
            style={styles.scannerInput}
            label="Pick Location"
            value={locationScan.value}
            isEnabled={!isSearchOpen && !isStarting && !isSkipConfirming}
            danger={!!locationScan.error}
            onChange={locationScan.onChange}
            onSubmit={handleScan}
          />
          <SearchButton searchType="location" {...searchButtonProps} />
        </View>
        <ScanErrorText message={locationScan.error} />

        {openTasksCount > 1 && (
          <Button mode="text" style={styles.marginTop} disabled={isStarting} onPress={handleSkip}>
            Skip
          </Button>
        )}
      </View>
    </ScrollView>
  );
}
