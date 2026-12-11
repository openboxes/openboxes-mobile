import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Caption, Chip, Divider, Title } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

import { EMPTY_FALLBACK } from '../../constants';
import { SortationTask } from '../../types/sortation';
import { scanHighlight } from '../../utils/scanHighlight';
import Theme from '../../utils/Theme';
import styles from './styles';

type PutawayDetailsProps = {
  putawayDetails: SortationTask;
  taskIndex?: number;
  totalTasks?: number;
  showTaskCounter?: boolean;
  activeRow?: 'product' | 'destination' | 'quantity';
  onOverrideDestination?: () => void;
};

export default function PutawayDetails({
  putawayDetails,
  taskIndex,
  totalTasks,
  showTaskCounter = true,
  activeRow,
  onOverrideDestination
}: PutawayDetailsProps) {
  if (!putawayDetails) {
    return null;
  }

  const { inventoryItem, quantity, container, destination } = putawayDetails;
  const destinationName = destination?.name ?? EMPTY_FALLBACK;
  const productHighlight = scanHighlight(activeRow === 'product');
  const destinationHighlight = scanHighlight(activeRow === 'destination');
  const quantityHighlight = scanHighlight(activeRow === 'quantity');

  return (
    <View style={styles.productDetails}>
      {showTaskCounter && taskIndex !== undefined && totalTasks !== undefined && (
        <>
          <View style={styles.headerRow}>
            <Chip icon="navigation" style={styles.chipDefault} textStyle={styles.chipText}>
              Tasks:{' '}
              <Text style={styles.bold}>
                {taskIndex + 1} / {totalTasks}
              </Text>
            </Chip>
          </View>

          <Divider style={styles.contentDivider} />
        </>
      )}

      <View style={productHighlight.block}>
        <Title style={[styles.title, productHighlight.text]}>{inventoryItem?.product?.productCode}</Title>
        <Caption style={styles.caption}>{inventoryItem?.product?.name}</Caption>
      </View>

      <Chip icon="identifier" style={[styles.chipDefault, styles.topSpace]} textStyle={styles.chipText}>
        <Text>
          Putaway Container ID: <Text style={styles.bold}>{container?.locationNumber ?? EMPTY_FALLBACK}</Text>
        </Text>
      </Chip>

      {onOverrideDestination ? (
        <View style={[styles.chipDestination, styles.topSpace, destinationHighlight.chip]}>
          <MaterialCommunityIcons
            name="map-marker"
            size={16}
            color={destinationHighlight.color ?? Theme.colors.text}
            style={styles.chipDestinationIcon}
          />
          <Text style={[styles.chipText, styles.chipDestinationLabel, destinationHighlight.text]} numberOfLines={1}>
            Destination: <Text style={styles.bold}>{destinationName}</Text>
          </Text>
          <TouchableOpacity hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} onPress={onOverrideDestination}>
            <Text style={styles.overrideLink}>Override</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <Chip
          icon="map-marker"
          selectedColor={destinationHighlight.color}
          style={[styles.chipDefault, styles.topSpace, destinationHighlight.chip]}
          textStyle={[styles.chipText, destinationHighlight.text]}
        >
          <Text>
            Destination: <Text style={styles.bold}>{destinationName}</Text>
          </Text>
        </Chip>
      )}

      <Chip
        icon="cube"
        selectedColor={quantityHighlight.color}
        style={[styles.chipDefault, styles.topSpace, quantityHighlight.chip]}
        textStyle={[styles.chipText, quantityHighlight.text]}
      >
        <Text>
          Putaway Quantity: <Text style={styles.bold}>{quantity ?? EMPTY_FALLBACK}</Text>
        </Text>
      </Chip>
    </View>
  );
}
