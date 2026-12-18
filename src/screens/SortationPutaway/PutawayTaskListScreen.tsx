import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { uniq } from 'lodash';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Button, Chip, Divider, Paragraph } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import Icon, { Name } from '../../components/Icon';
import PullToRefreshControl from '../../components/PullToRefreshControl';
import { ScanErrorText } from '../../components/ScanErrorText';
import { useScanFlash } from '../../components/ScanFlash';
import { ScannerInput } from '../../components/ScannerInput';
import { SearchButton } from '../../components/SearchButton';
import { useSearchButton } from '../../components/SearchButton/useSearchButton';
import { useProductLookup } from '../../hooks/useProductLookup';
import { getPutawayDetailsByContainerId } from '../../redux/actions/putaways';
import { RootState } from '../../redux/reducers';
import { SortationTask } from '../../types/sortation';
import { filterPutawayTasks } from './putawayTaskFilter';
import styles from './styles';

type RootStackParamList = {
  SortationPutawayLocationScan: {
    currentTaskIndex: number;
    task: SortationTask;
    isUserDirected?: boolean;
    containerId?: string;
    requiresValidationScan?: boolean;
  };
  SortationPutawayTaskList: {
    containerId: string;
  };
};

type NavigationProp = StackNavigationProp<RootStackParamList, any>;

type TaskRowProps = {
  task: SortationTask;
  onPress: () => void;
};

function TaskRow({ task, onPress }: TaskRowProps) {
  const productCode = task.inventoryItem?.product?.productCode || '-';
  const location = task.destination?.locationNumber || '-';
  const quantity = task.quantity || 0;

  return (
    <TouchableOpacity style={styles.taskRow} activeOpacity={0.7} onPress={onPress}>
      <View style={styles.taskRowContent}>
        <Text style={styles.taskRowProduct} numberOfLines={1}>
          {productCode}
        </Text>
        <Text style={styles.taskRowLocation} numberOfLines={1}>
          {location}
        </Text>
        <Text style={styles.taskRowQuantity}>{quantity}</Text>
      </View>
    </TouchableOpacity>
  );
}

type ZoneSectionProps = {
  zoneName: string;
  tasks: SortationTask[];
  onTaskPress: (index: number) => void;
  isExpanded: boolean;
  onToggle: () => void;
  taskCount: number;
};

function ZoneSection({ zoneName, tasks, onTaskPress, isExpanded, onToggle, taskCount }: ZoneSectionProps) {
  return (
    <View style={styles.zoneSection}>
      <TouchableOpacity style={styles.zoneHeader} activeOpacity={0.7} onPress={onToggle}>
        <View style={styles.zoneHeaderContent}>
          <Text style={styles.zoneHeaderLabel}>Zone</Text>
          <Text style={styles.zoneHeaderText}>
            {zoneName || 'Not Defined'} ({taskCount} Task{taskCount !== 1 ? 's' : ''})
          </Text>
        </View>
        <Icon name={isExpanded ? Name.ChevronUp : Name.ChevronDown} size={18} style={styles.zoneHeaderIcon} />
      </TouchableOpacity>
      {isExpanded &&
        tasks.map((task, index) => <TaskRow key={task.id} task={task} onPress={() => onTaskPress(index)} />)}
    </View>
  );
}

type PutawayTaskListScreenProps = {
  route: {
    params: {
      containerId: string;
    };
  };
};

export default function PutawayTaskListScreen({ route }: PutawayTaskListScreenProps) {
  const { containerId } = route.params;
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useDispatch();
  const putawayTasks = useSelector((state: RootState) => state.putawayReducer.putawayTasks) as SortationTask[];
  const [searchTerm, setSearchTerm] = useState('');
  // Product ids a scan resolved to when it matched several tasks; while set, they filter the list instead of searchTerm.
  const [scanProductIds, setScanProductIds] = useState<string[] | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const { flash } = useScanFlash();
  const { lookup, cancel } = useProductLookup();
  const [expandedZones, setExpandedZones] = useState<{ [key: string]: boolean }>({});
  // A hardware scan fires onChange and onSubmit in the same tick, so state would still read its previous value here.
  const enteredManually = useRef(true);

  const resetFilters = () => {
    setSearchTerm('');
    setScanProductIds(null);
    enteredManually.current = true;
  };

  const navigateToTask = (task: SortationTask, requiresValidationScan: boolean) => {
    const globalIndex = putawayTasks.findIndex((t) => t.id === task.id);
    resetFilters();
    navigation.navigate('SortationPutawayLocationScan', {
      currentTaskIndex: globalIndex >= 0 ? globalIndex : 0,
      // An in-flight refresh can change the task at this index after navigation.
      task,
      isUserDirected: true,
      containerId,
      requiresValidationScan
    });
  };

  // Changing the input, clearing the filters or selecting a search result abandons the scan still being looked up,
  // so its late result can't navigate, re-apply a filter or clear the newer input.
  const handleScanChange = (text: string) => {
    cancel();
    setSearchTerm(text);
    setScanProductIds(null);
    setScanError(null);
    enteredManually.current = false;
  };

  const handleScan = (code: string) => {
    const trimmed = code.trim();
    if (!trimmed) {
      return;
    }
    const wasEnteredManually = enteredManually.current;

    lookup(trimmed, ({ productIds, error }) => {
      if (error) {
        resetFilters();
        setScanError(error);
        flash('fail');
        return;
      }

      const matches = (putawayTasks ?? []).filter((task) => {
        const productId = task.inventoryItem?.product?.id;
        return !!productId && !!productIds?.includes(productId);
      });

      if (matches.length === 1) {
        flash('pass');
        navigateToTask(matches[0], wasEnteredManually);
        return;
      }
      if (matches.length > 1) {
        // List every matching task, even across several products, and let the user choose.
        setSearchTerm(trimmed);
        setScanProductIds(uniq(matches.map((task) => task.inventoryItem.product.id)));
        return;
      }

      resetFilters();
      setScanError(`No putaway task found for the scanned product (${trimmed}).`);
      flash('fail');
    });
  };

  const handleSearchSelect = (productCode: string) => {
    cancel();
    const matches = (putawayTasks ?? []).filter((task) => task.inventoryItem?.product?.productCode === productCode);
    enteredManually.current = true;
    setScanProductIds(null);
    if (matches.length === 1) {
      navigateToTask(matches[0], true);
    } else {
      setSearchTerm(productCode);
    }
  };

  const { isSearchOpen, searchButtonProps } = useSearchButton({ onSelect: handleSearchSelect, onOpen: cancel });

  const fetchTasks = useCallback(
    (done?: () => void) => {
      dispatch(getPutawayDetailsByContainerId(containerId, done, !!done));
    },
    [dispatch, containerId]
  );

  useFocusEffect(
    useCallback(() => {
      fetchTasks();
    }, [fetchTasks])
  );

  const filteredTasks = useMemo(
    () => filterPutawayTasks(putawayTasks, searchTerm, scanProductIds),
    [searchTerm, scanProductIds, putawayTasks]
  );

  const groupedTasks = useMemo(() => {
    if (!filteredTasks) {
      return [];
    }
    const groups: { [key: string]: SortationTask[] } = {};

    filteredTasks.forEach((task) => {
      const zoneName = task.destination?.zoneName || 'Not Defined';
      if (!groups[zoneName]) {
        groups[zoneName] = [];
      }
      groups[zoneName].push(task);
    });

    return Object.entries(groups).map(([zoneName, tasks]) => ({
      zoneName,
      tasks
    }));
  }, [filteredTasks]);

  const isSearching = searchTerm.trim().length > 0;

  const isZoneExpanded = (zoneName: string) => {
    if (isSearching) {
      return true;
    }
    return expandedZones[zoneName] ?? true;
  };

  const toggleZone = (zoneName: string) => {
    setExpandedZones((prev) => ({
      ...prev,
      [zoneName]: !(prev[zoneName] ?? true)
    }));
  };

  const handleTaskPress = (zoneName: string, taskIndex: number) => {
    const zoneTasks = groupedTasks.find((g) => g.zoneName === zoneName);
    if (!zoneTasks) {
      return;
    }

    const selectedTask = zoneTasks.tasks[taskIndex];

    navigateToTask(selectedTask, enteredManually.current);
  };

  const handleClearSearch = () => {
    cancel();
    resetFilters();
  };

  return (
    <ScrollView
      keyboardShouldPersistTaps="always"
      style={styles.contentWrapper}
      contentContainerStyle={styles.contentContainer}
      refreshControl={<PullToRefreshControl onRefresh={fetchTasks} />}
    >
      <View style={styles.productDetails}>
        <View style={styles.headerRow}>
          <Chip icon="identifier" style={styles.chipDefault} textStyle={styles.chipText}>
            Container: <Text style={styles.bold}>{containerId}</Text>
          </Chip>
        </View>
        <View style={styles.scannerRow}>
          <ScannerInput
            value={searchTerm}
            label="Product"
            style={styles.scannerInput}
            isEnabled={!isSearchOpen}
            danger={!!scanError}
            onChange={handleScanChange}
            onSubmit={handleScan}
          />
          <SearchButton searchType="product" {...searchButtonProps} />
        </View>
        <ScanErrorText message={scanError} />
        {searchTerm.length > 0 && (
          <Button mode="contained" style={styles.clearButton} onPress={handleClearSearch}>
            Clear
          </Button>
        )}
      </View>

      <Divider />

      <View style={styles.formContainer}>
        <View style={styles.tableHeader}>
          <Text style={[styles.tableHeaderText, styles.tableHeaderProduct]}>Product</Text>
          <Text style={[styles.tableHeaderText, styles.tableHeaderLocation]}>Destination</Text>
          <Text style={[styles.tableHeaderText, styles.tableHeaderQty]}>Quantity</Text>
        </View>
        {groupedTasks.length === 0 ? (
          <View style={styles.emptyTableContent}>
            <Paragraph style={styles.emptyText}>No tasks found</Paragraph>
          </View>
        ) : (
          groupedTasks.map((group) => (
            <ZoneSection
              key={group.zoneName}
              zoneName={group.zoneName}
              tasks={group.tasks}
              taskCount={group.tasks.length}
              isExpanded={isZoneExpanded(group.zoneName)}
              onToggle={() => toggleZone(group.zoneName)}
              onTaskPress={(taskIndex) => handleTaskPress(group.zoneName, taskIndex)}
            />
          ))
        )}
      </View>
    </ScrollView>
  );
}
