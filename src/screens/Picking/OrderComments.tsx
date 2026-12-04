import React from 'react';
import { Modal, Pressable, ScrollView, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { Divider, Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { appConfig, DEFAULT_DATE_FORMAT_OPTIONS, HYPHEN } from '../../constants';
import { OrderComment } from '../../types/picking';
import dialogStyles from './customerDetailsStyles';
import styles from './orderCommentsStyles';

const LIST_MAX_HEIGHT_RATIO = 0.45;

export const ORDER_COMMENTS_ICON = 'message-outline';

type OrderCommentsProps = {
  comments?: OrderComment[] | null;
  requisitionNumber?: string;
  children: (open: () => void) => React.ReactNode;
};

function formatCommentDate(value?: string | null) {
  const date = value ? new Date(value) : null;
  return date && !isNaN(date.getTime())
    ? date.toLocaleString(appConfig.LOCALE, { ...DEFAULT_DATE_FORMAT_OPTIONS, hour: 'numeric', minute: '2-digit' })
    : null;
}

export function OrderComments({ comments, requisitionNumber, children }: OrderCommentsProps) {
  const [visible, setVisible] = React.useState(false);
  const { height: windowHeight } = useWindowDimensions();

  if (!comments?.length) {
    return null;
  }

  const close = () => setVisible(false);

  return (
    <>
      {children(() => setVisible(true))}

      <Modal transparent visible={visible} animationType="fade" onRequestClose={close}>
        <View style={styles.backdrop}>
          <Pressable style={styles.backdropTouchArea} accessibilityLabel="Close order comments" onPress={close} />

          <View style={styles.sheet}>
            <View style={styles.handle} />

            <View style={styles.sheetHeader}>
              <View style={styles.sheetHeaderText}>
                <Text style={styles.sheetTitle}>Comments</Text>
                {requisitionNumber ? (
                  <View style={styles.headerChip}>
                    <Text style={styles.headerChipText}>{requisitionNumber}</Text>
                  </View>
                ) : null}
              </View>
              <TouchableOpacity
                style={dialogStyles.closeButton}
                accessibilityRole="button"
                accessibilityLabel="Close order comments"
                onPress={close}
              >
                <Icon name="close" size={20} style={dialogStyles.closeIcon} />
              </TouchableOpacity>
            </View>

            <Divider />

            <ScrollView
              persistentScrollbar
              style={{ maxHeight: windowHeight * LIST_MAX_HEIGHT_RATIO }}
              contentContainerStyle={styles.sheetContent}
            >
              <Text style={styles.sectionLabel}>ORDER COMMENTS</Text>
              {comments.map((comment) => {
                const meta = [formatCommentDate(comment.dateCreated), comment.sender].filter(Boolean).join(' · ');
                return (
                  <View key={comment.id} style={styles.commentCard}>
                    <View style={styles.commentEyebrowRow}>
                      <Icon name={ORDER_COMMENTS_ICON} size={14} style={styles.commentEyebrowIcon} />
                      <Text style={styles.commentEyebrow}>COMMENT</Text>
                    </View>
                    <Text style={styles.commentText}>{comment.comment || HYPHEN}</Text>
                    {meta ? <Text style={styles.commentMeta}>{meta}</Text> : null}
                  </View>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

export function OrderCommentsItem({ comments, requisitionNumber }: Omit<OrderCommentsProps, 'children'>) {
  return (
    <OrderComments comments={comments} requisitionNumber={requisitionNumber}>
      {(open) => (
        <TouchableOpacity
          style={styles.row}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="View order comments"
          onPress={open}
        >
          <Icon name={ORDER_COMMENTS_ICON} size={20} style={styles.rowIcon} />
          <Text style={styles.rowLabel}>Comments</Text>
          <View style={styles.countPill}>
            <Text style={styles.countText}>{comments?.length ?? 0}</Text>
          </View>
          <Icon name="chevron-right" size={20} style={styles.rowChevron} />
        </TouchableOpacity>
      )}
    </OrderComments>
  );
}
