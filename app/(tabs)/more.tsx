import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Modal,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FilterChip } from '../../components/FilterChip';
import { Fonts } from '../../constants/Typography';
import { locations } from '../../data/locations';
import { useTheme } from '../../hooks/useTheme';
import { useThemePreference } from '../../hooks/ThemeProvider';
import { openSupportEmail } from '../../lib/email';
import { cityFromAddress } from '../../lib/format';

const themeOptions = [
  ['system', 'System'],
  ['light', 'Light'],
  ['dark', 'Dark'],
] as const;

export default function MoreScreen() {
  const [aboutVisible, setAboutVisible] = useState(false);
  const [verifyVisible, setVerifyVisible] = useState(false);
  const theme = useTheme();
  const { preference, setPreference } = useThemePreference();
  const insets = useSafeAreaInsets();

  const cityCounts = locations.reduce<Record<string, number>>(
    (counts, location) => {
      const city = cityFromAddress(location.address) || 'Other';
      counts[city] = (counts[city] ?? 0) + 1;
      return counts;
    },
    {}
  );

  const shareApp = async () => {
    try {
      await Share.share({
        message:
          'Check out QuietHaven! Find peaceful libraries, coffee shops, and study spaces near you.',
      });
    } catch (error) {
      console.error('Error sharing app:', error);
    }
  };

  const reportListing = () => {
    openSupportEmail(
      'QuietHaven listing report',
      'Which listing is wrong?\n\nWhat looks wrong?\n'
    );
  };

  const suggestPlace = () => {
    openSupportEmail(
      'QuietHaven place suggestion',
      'Place name:\n\nAddress or city:\n\nWhy should we add it?\n'
    );
  };

  const sendFeedback = () => {
    openSupportEmail('QuietHaven feedback');
  };

  return (
    <ScrollView
      style={[
        styles.screen,
        { backgroundColor: theme.background },
      ]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 16 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>
          More
        </Text>
        <Text style={[styles.headerSubtitle, { color: theme.subtext }]}>
          Help us keep QuietHaven accurate and useful.
        </Text>
      </View>

      <Text style={[styles.sectionTitle, { color: theme.text }]}>
        Trust & data
      </Text>

      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
          },
        ]}
      >
        <ActionRow
          icon="shield-outline"
          label="How we verify"
          onPress={() => setVerifyVisible(true)}
          theme={theme}
        />
        <Divider color={theme.border} />
        <ActionRow
          icon="flag-outline"
          label="Report a wrong listing"
          onPress={reportListing}
          theme={theme}
        />
        <Divider color={theme.border} />
        <ActionRow
          icon="add-circle-outline"
          label="Suggest a place"
          onPress={suggestPlace}
          theme={theme}
        />
      </View>

      <Text style={[styles.sectionTitle, { color: theme.text }]}>
        QuietHaven
      </Text>

      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
          },
        ]}
      >
        <ActionRow
          icon="share-outline"
          label="Share QuietHaven"
          onPress={shareApp}
          theme={theme}
        />
        <Divider color={theme.border} />
        <ActionRow
          icon="mail-outline"
          label="Send feedback"
          onPress={sendFeedback}
          theme={theme}
        />
        <Divider color={theme.border} />
        <ActionRow
          icon="information-circle-outline"
          label="About QuietHaven"
          onPress={() => setAboutVisible(true)}
          theme={theme}
        />
      </View>

      <View
        style={[
          styles.coverageCard,
          { backgroundColor: theme.brandSoft },
        ]}
      >
        <View style={styles.coverageTitle}>
          <Ionicons
            name="location-outline"
            size={12}
            color={theme.brand}
          />
          <Text
            style={[
              styles.coverageLabel,
              { color: theme.chipText },
            ]}
          >
            DALLAS–FORT WORTH
          </Text>
        </View>
        <Text style={[styles.coverageNumber, { color: theme.text }]}>
          {locations.length} places
        </Text>
        <Text
          style={[styles.coverageCities, { color: theme.subtext }]}
        >
          {Object.entries(cityCounts)
            .map(([city, count]) => `${city} ${count}`)
            .join(' · ')}
        </Text>
      </View>

      <Text style={[styles.screenVersion, { color: theme.subtext }]}>
        Version 1.0
      </Text>

      <Text style={[styles.sectionTitle, { color: theme.text }]}>
        Appearance
      </Text>

      <View
        style={[
          styles.card,
          styles.appearanceCard,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
          },
        ]}
      >
        <View style={styles.appearanceRow}>
          {themeOptions.map(([value, label]) => (
            <FilterChip
              key={value}
              label={label}
              active={preference === value}
              onPress={() => setPreference(value)}
            />
          ))}
        </View>
        <Text
          style={[styles.appearanceHint, { color: theme.subtext }]}
        >
          System follows your device&apos;s dark mode setting.
        </Text>
      </View>

      <Modal
        visible={verifyVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setVerifyVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
              },
            ]}
          >
            <ScrollView
              contentContainerStyle={styles.modalScrollContent}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: theme.text }]}>
                  How we verify
                </Text>
                <TouchableOpacity
                  accessibilityLabel="Close How we verify"
                  onPress={() => setVerifyVisible(false)}
                  style={styles.closeIconButton}
                >
                  <Ionicons
                    name="close"
                    size={24}
                    color={theme.subtext}
                  />
                </TouchableOpacity>
              </View>

              <Text style={[styles.modalText, { color: theme.text }]}>
                QuietHaven separates what we know from what people
                report.
              </Text>

              <Text style={[styles.modalText, { color: theme.text }]}>
                <Text style={styles.modalStrong}>Verified{'\n'}</Text>
                Checked against an official source or in person, with
                the date and source recorded.
              </Text>

              <Text style={[styles.modalText, { color: theme.text }]}>
                <Text style={styles.modalStrong}>
                  Not recently verified{'\n'}
                </Text>
                No recent check. Details may have changed since the
                last one.
              </Text>

              <Text style={[styles.modalText, { color: theme.text }]}>
                <Text style={styles.modalStrong}>
                  Community report{'\n'}
                </Text>
                What someone saw recently. Reports expire after a few
                hours so old conditions never look current.
              </Text>

              <Text style={[styles.modalText, { color: theme.text }]}>
                <Text style={styles.modalStrong}>Sponsored{'\n'}</Text>
                Paid placement, always labeled. It never changes
                whether a place is a good fit.
              </Text>

              <TouchableOpacity
                style={[
                  styles.closeButton,
                  { backgroundColor: theme.brand },
                ]}
                onPress={() => setVerifyVisible(false)}
              >
                <Text
                  style={[
                    styles.closeButtonText,
                    { color: theme.onBrand },
                  ]}
                >
                  Close
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        visible={aboutVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setAboutVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
              },
            ]}
          >
            <ScrollView
              contentContainerStyle={styles.modalScrollContent}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: theme.text }]}>
                  About QuietHaven
                </Text>
                <TouchableOpacity
                  accessibilityLabel="Close About QuietHaven"
                  onPress={() => setAboutVisible(false)}
                  style={styles.closeIconButton}
                >
                  <Ionicons
                    name="close"
                    size={24}
                    color={theme.subtext}
                  />
                </TouchableOpacity>
              </View>

              <Text style={[styles.modalText, { color: theme.text }]}>
                QuietHaven helps you decide where to study, work, read, or
                meet across Dallas–Fort Worth. It is built for students,
                remote workers, and anyone who needs a reliable place to
                focus.
              </Text>

              <Text style={[styles.modalText, { color: theme.text }]}>
                We separate what has been checked from what the community
                reports, and we say when we don&apos;t know instead of
                guessing.
              </Text>

              <Text style={[styles.modalText, { color: theme.text }]}>
                What&apos;s inside:{'\n'}
                • Libraries, coffee shops, and campus spaces{'\n'}
                • Weekly hours and reported amenities{'\n'}
                • How recently each listing was checked{'\n'}
                • Directions and official website links
              </Text>

              <Text style={[styles.modalText, { color: theme.subtext }]}>
                Saved places and community condition reports are coming next.
              </Text>

              <Text style={[styles.versionText, { color: theme.subtext }]}>
                Version 1.0
              </Text>

              <TouchableOpacity
                style={[
                  styles.closeButton,
                  { backgroundColor: theme.brand },
                ]}
                onPress={() => setAboutVisible(false)}
              >
                <Text
                  style={[
                    styles.closeButtonText,
                    { color: theme.onBrand },
                  ]}
                >
                  Close
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

type Theme = ReturnType<typeof useTheme>;

type ActionRowProps = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  theme: Theme;
};

function ActionRow({
  icon,
  label,
  onPress,
  theme,
}: ActionRowProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={styles.actionRow}
      accessibilityRole="button"
    >
      <View style={styles.iconLabelGroup}>
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: theme.brandSoft },
          ]}
        >
          <Ionicons
            name={icon}
            size={20}
            color={theme.brand}
          />
        </View>
        <Text style={[styles.actionText, { color: theme.text }]}>
          {label}
        </Text>
      </View>
      <Ionicons
        name="chevron-forward"
        size={20}
        color={theme.subtext}
      />
    </TouchableOpacity>
  );
}

type DividerProps = {
  color: string;
};

function Divider({ color }: DividerProps) {
  return <View style={[styles.divider, { backgroundColor: color }]} />;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 32,
  },
  header: {
    marginBottom: 4,
  },
  headerTitle: {
    fontFamily: Fonts.displayBold,
    fontSize: 28,
  },
  headerSubtitle: {
    fontFamily: Fonts.body,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
  },
  sectionTitle: {
    fontFamily: Fonts.display,
    fontSize: 17,
    marginTop: 24,
    marginBottom: 12,
  },
  card: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 18,
  },
  appearanceCard: {
    paddingVertical: 16,
  },
  appearanceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  appearanceHint: {
    fontFamily: Fonts.body,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 10,
  },
  actionRow: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconLabelGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    borderRadius: 999,
    padding: 10,
  },
  actionText: {
    fontFamily: Fonts.semibold,
    fontSize: 16,
    marginLeft: 12,
  },
  divider: {
    height: 1,
  },
  coverageCard: {
    borderRadius: 16,
    padding: 16,
    marginTop: 22,
  },
  coverageTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  coverageLabel: {
    fontFamily: Fonts.semibold,
    fontSize: 10.5,
    letterSpacing: 0.6,
  },
  coverageNumber: {
    fontFamily: Fonts.displayBold,
    fontSize: 26,
    letterSpacing: -0.5,
    marginTop: 6,
  },
  coverageCities: {
    fontFamily: Fonts.body,
    fontSize: 10.5,
    lineHeight: 16,
    marginTop: 3,
  },
  screenVersion: {
    fontFamily: Fonts.body,
    textAlign: 'center',
    fontSize: 10.5,
    marginTop: 26,
  },
  modalStrong: {
    fontFamily: Fonts.semibold,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  modalContent: {
    width: '100%',
    maxHeight: '85%',
    borderWidth: 1,
    borderRadius: 20,
    overflow: 'hidden',
  },
  modalScrollContent: {
    padding: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  modalTitle: {
    flex: 1,
    fontFamily: Fonts.displayBold,
    fontSize: 22,
  },
  closeIconButton: {
    padding: 4,
    marginLeft: 12,
  },
  modalText: {
    fontFamily: Fonts.body,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 12,
  },
  versionText: {
    fontFamily: Fonts.body,
    fontSize: 14,
    marginBottom: 8,
  },
  closeButton: {
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  closeButtonText: {
    fontFamily: Fonts.bold,
  },
});
