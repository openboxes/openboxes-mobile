import { Alert } from 'react-native';
import { ProductDetailsItem } from '../../components/ProductDetails';
import { navigate, resetToRoutes } from '../../NavigationService';
import { PickTask } from '../../types/picking';
import { locationNumbersOrNamesOf } from '../MoveToStaging/moveToStagingLib';

type PickingFlowNavigation = {
  currentTaskIndex: number;
  allTasksCount: number;
  goToNextTask: () => void;
  /** Screen the session started from, reset to when it ends so finished screens are unreachable */
  homeRoute: string;
  omitStagingLocationStep?: boolean;
};

export function orderStagedAtItems(task: PickTask): ProductDetailsItem[] {
  const locations = task.orderStagedLocations ?? [];
  if (locations.length === 0) {
    return [];
  }
  return [{ icon: 'map-marker-check-outline', label: 'Order Staged At', value: locationNumbersOrNamesOf(locations) }];
}

function returnHome(homeRoute: string) {
  resetToRoutes([{ name: 'Drawer', params: { screen: 'Dashboard' } }, { name: homeRoute }]);
}

function alertShortPickWithoutReasonCode(homeRoute: string) {
  Alert.alert(
    'Short Pick Without Reason Code',
    'You have completed all picks with a short pick without a reason code. This task will remain available to pick.',
    [
      {
        text: 'OK',
        onPress: () => returnHome(homeRoute)
      }
    ]
  );
}

export function proceedToNextOrComplete({
  currentTaskIndex,
  allTasksCount,
  goToNextTask,
  homeRoute,
  omitStagingLocationStep
}: PickingFlowNavigation) {
  if (currentTaskIndex + 1 < allTasksCount) {
    goToNextTask();
    navigate('PickingPickLocation');
    return;
  }

  if (omitStagingLocationStep) {
    alertShortPickWithoutReasonCode(homeRoute);
    return;
  }

  resetToRoutes([{ name: 'Drawer', params: { screen: 'Dashboard' } }, { name: homeRoute }, { name: 'PickComplete' }]);
}

export function revalidateTaskAndProceed({
  revalidateCurrentTask,
  currentTaskIndex,
  allTasksCount,
  goToNextTask,
  homeRoute,
  omitStagingLocationStep
}: PickingFlowNavigation & {
  revalidateCurrentTask: (callback: (revalidatedTask: PickTask | undefined, errorMessage?: string) => void) => void;
}) {
  revalidateCurrentTask((revalidatedTask, errorMessage) => {
    if (!revalidatedTask) {
      Alert.alert('Error', errorMessage ?? 'Failed to revalidate the current pick task after picking.');
      return;
    }

    const isLastTask = currentTaskIndex + 1 >= allTasksCount;

    if (isLastTask && omitStagingLocationStep) {
      alertShortPickWithoutReasonCode(homeRoute);
      return;
    }

    proceedToNextOrComplete({ currentTaskIndex, allTasksCount, goToNextTask, homeRoute });
  });
}
