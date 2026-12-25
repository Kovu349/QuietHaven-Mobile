import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { Fonts } from '../constants/Typography';
import { useTheme } from '../hooks/useTheme';
import { openSupportEmail } from '../lib/email';
import { Icon } from './Icon';
import { Sheet } from './Sheet';

type ListingReportSheetProps = {
  visible: boolean;
  onClose: () => void;
  /** Set when reporting one specific listing; omitted in Settings. */
  locationName?: string;
  address?: string;
  /** Extra context lines included in the email body (e.g. review ID). */
  extraLines?: string[];
  /** Overrides so the same sheet can collect other kinds of report. */
  title?: string;
  subject?: string;
  intro?: string;
  placeholder?: string;
};

/**
 * Collects a report in a sheet, then hands it to the device's mail app
 * addressed to QuietHaven support.
 */
export function ListingReportSheet({
  visible,
  onClose,
  locationName,
  address,
  extraLines,
  title = 'Report a wrong listing',
  subject,
  intro,
  placeholder,
}: ListingReportSheetProps) {
  const theme = useTheme();
  const [text, setText] = useState('');

  const canSend = text.trim().length > 0;

  const close = () => {
    setText('');
    onClose();
  };

  const send = () => {
    if (!canSend) return;

    const mailSubject =
      subject ??
      (locationName
        ? `QuietHaven listing report: ${locationName}`
        : 'QuietHaven listing report');

    const lines = [
      locationName ? `Listing: ${locationName}` : 'Which listing is wrong?',
      ...(address ? [`Address: ${address}`] : []),
      ...(extraLines ?? []),
      '',
      text.trim(),
    ];

    openSupportEmail(mailSubject, lines.join('\n'));
    close();
  };

  return (
    <Sheet visible={visible} onClose={close}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>
          {title}
        </Text>
        <TouchableOpacity
          accessibilityLabel="Close listing report"
          onPress={close}
          style={styles.close}
        >
          <Icon name="x" size={18} color={theme.subtext} />
        </TouchableOpacity>
      </View>
      <Text style={[styles.sub, { color: theme.subtext }]}>
        {intro ??
          (locationName
            ? `Tell us what looks off at ${locationName}. We review every report.`
            : 'Tell us which listing is wrong and what looks off. We review every report.')}
      </Text>
      <TextInput
        value={text}
        onChangeText={setText}
        placeholder={
          placeholder ??
          (locationName
            ? 'e.g. The hours are wrong, or this place has closed.'
            : 'e.g. Which place, and what looks wrong?')
        }
        placeholderTextColor={theme.subtext}
        multiline
        style={[
          styles.textarea,
          {
            color: theme.text,
            borderColor: theme.border,
            backgroundColor: theme.background,
          },
        ]}
      />
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityState={{ disabled: !canSend }}
        onPress={send}
        style={[
          styles.primary,
          {
            backgroundColor: canSend ? theme.brand : theme.brandSoft,
          },
        ]}
      >
        <Text
          style={[
            styles.primaryText,
            { color: canSend ? theme.onBrand : theme.chipText },
          ]}
        >
          Send report
        </Text>
      </TouchableOpacity>
      <Text style={[styles.note, { color: theme.subtext }]}>
        By reporting you agree to the terms of use.
      </Text>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  title: {
    flex: 1,
    fontFamily: Fonts.displayBold,
    fontSize: 20.9,
    letterSpacing: -0.3,
  },
  close: {
    padding: 4,
  },
  sub: {
    fontFamily: Fonts.body,
    fontSize: 12.7,
    lineHeight: 18.7,
    marginTop: 5,
    marginBottom: 14,
  },
  textarea: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    minHeight: 120,
    fontFamily: Fonts.body,
    fontSize: 13.8,
  },
  primary: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 12,
    marginTop: 20,
  },
  primaryText: {
    fontFamily: Fonts.bold,
    fontSize: 14.3,
  },
  note: {
    fontFamily: Fonts.body,
    fontSize: 10.5,
    lineHeight: 15,
    textAlign: 'center',
    marginTop: 10,
  },
});
