import React from 'react';
import { Text, View } from 'react-native';

import { HYPHEN } from '../../constants';
import { scanHighlight } from '../../utils/scanHighlight';
import styles from './styles';
import { Props } from './types';

const LabeledData: React.FC<Props> = ({ style, label, value, defaultValue = HYPHEN, isActive }) => {
  const highlight = scanHighlight(isActive);
  return (
    <View style={[style]}>
      <View style={[isActive && styles.highlighted, highlight.row]}>
        <Text style={[styles.label, highlight.text]}>{label}</Text>
        <Text style={[styles.data, highlight.text]}>{value ?? defaultValue}</Text>
      </View>
    </View>
  );
};

export default LabeledData;
