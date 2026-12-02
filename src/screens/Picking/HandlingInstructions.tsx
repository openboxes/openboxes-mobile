import React from 'react';
import { Modal, StyleProp, TouchableOpacity, View, ViewStyle } from 'react-native';
import { Divider, Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { HandlingInstructionCode } from '../../types/picking';
import dialogStyles from './customerDetailsStyles';
import styles from './handlingInstructionsStyles';

type HandlingInstruction = {
  icon: string;
  color: string;
  background: string;
  title: string;
  description: string;
};

const HANDLING_INSTRUCTIONS: Record<HandlingInstructionCode, HandlingInstruction> = {
  [HandlingInstructionCode.HOLD_UNTIL_COMPLETE]: {
    icon: 'pause-circle-outline',
    color: '#6F42C1',
    background: '#D9C9F5',
    title: 'Hold Until Complete',
    description: 'Keep this order in staging until every line is picked. Do not release a partial shipment.'
  }
};

const BADGE_HIT_SLOP = { top: 10, bottom: 10, left: 8, right: 8 };

type HandlingInstructionsProps = {
  codes?: string[] | null;
  requisitionNumber?: string;
};

function isKnownCode(code: string): code is HandlingInstructionCode {
  return code in HANDLING_INSTRUCTIONS;
}

function InstructionIcon({
  instruction,
  size,
  style
}: {
  instruction: HandlingInstruction;
  size: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      style={[
        styles.instructionIcon,
        style,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: instruction.background }
      ]}
    >
      <Icon name={instruction.icon} size={size * 0.6} color={instruction.color} />
    </View>
  );
}

function knownInstructions(codes?: string[] | null) {
  return (codes ?? []).filter(isKnownCode).map((code) => HANDLING_INSTRUCTIONS[code]);
}

function HandlingInstructionsDialog({
  visible,
  instructions,
  requisitionNumber,
  onClose
}: {
  visible: boolean;
  instructions: HandlingInstruction[];
  requisitionNumber?: string;
  onClose: () => void;
}) {
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <View style={dialogStyles.overlay}>
        <View style={dialogStyles.dialog}>
          <View style={dialogStyles.header}>
            <View style={dialogStyles.headerText}>
              <Text style={styles.dialogTitle}>Handling Instructions</Text>
              {requisitionNumber ? <Text style={styles.dialogSubtitle}>{requisitionNumber}</Text> : null}
            </View>
            <TouchableOpacity
              style={dialogStyles.closeButton}
              accessibilityRole="button"
              accessibilityLabel="Close handling instructions"
              onPress={onClose}
            >
              <Icon name="close" size={20} style={dialogStyles.closeIcon} />
            </TouchableOpacity>
          </View>

          <Divider />

          {instructions.map((instruction, index) => (
            <View key={instruction.title} style={[styles.instruction, index > 0 && styles.instructionSeparated]}>
              <InstructionIcon instruction={instruction} size={36} />
              <View style={styles.instructionText}>
                <Text style={styles.instructionTitle}>{instruction.title}</Text>
                <Text style={styles.instructionDescription}>{instruction.description}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </Modal>
  );
}

export function HandlingInstructions({ codes, requisitionNumber }: HandlingInstructionsProps) {
  const [visible, setVisible] = React.useState(false);
  const instructions = knownInstructions(codes);

  if (!instructions.length) {
    return null;
  }

  return (
    <>
      <TouchableOpacity
        style={styles.row}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel="View handling instructions"
        onPress={() => setVisible(true)}
      >
        <Icon name="alert-outline" size={18} style={styles.rowIcon} />
        <Text style={styles.rowLabel}>Handling</Text>
        <View style={styles.rowIcons}>
          {instructions.map((instruction) => (
            <InstructionIcon
              key={instruction.title}
              instruction={instruction}
              size={22}
              style={styles.rowInstructionIcon}
            />
          ))}
        </View>
        <Icon name="chevron-right" size={20} style={styles.rowChevron} />
      </TouchableOpacity>

      <HandlingInstructionsDialog
        visible={visible}
        instructions={instructions}
        requisitionNumber={requisitionNumber}
        onClose={() => setVisible(false)}
      />
    </>
  );
}

export function HandlingBadges({
  codes,
  requisitionNumber,
  size,
  style
}: HandlingInstructionsProps & { size: number; style?: StyleProp<ViewStyle> }) {
  const [visible, setVisible] = React.useState(false);
  const instructions = knownInstructions(codes);

  if (!instructions.length) {
    return null;
  }

  return (
    <>
      <TouchableOpacity
        style={[styles.badges, style]}
        hitSlop={BADGE_HIT_SLOP}
        accessibilityRole="button"
        accessibilityLabel={`Handling instructions: ${instructions.map((instruction) => instruction.title).join(', ')}`}
        onPress={() => setVisible(true)}
      >
        {instructions.map((instruction, index) => (
          <InstructionIcon
            key={instruction.title}
            instruction={instruction}
            size={size}
            style={index > 0 && styles.badgeSpacing}
          />
        ))}
      </TouchableOpacity>

      <HandlingInstructionsDialog
        visible={visible}
        instructions={instructions}
        requisitionNumber={requisitionNumber}
        onClose={() => setVisible(false)}
      />
    </>
  );
}
