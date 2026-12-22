import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FilterChip } from '../../components/FilterChip';
import { Icon, type IconName } from '../../components/Icon';
import { ListingReportSheet } from '../../components/ListingReportSheet';
import { Sheet } from '../../components/Sheet';
import { Fonts } from '../../constants/Typography';
import { termsOfUse } from '../../constants/Legal';
import { useTheme } from '../../hooks/useTheme';
import { useThemePreference } from '../../hooks/ThemeProvider';
import { openSupportEmail } from '../../lib/email';

const themeOptions = [
  ['system', 'System'],
  ['light', 'Light'],
  ['dark', 'Dark'],
] as const;

const placeTypes = ['Library', 'Coffee Shop', 'Academic Library'] as const;

export default function MoreScreen() {
  const [aboutVisible, setAboutVisible] = useState(false);
  const [verifyVisible, setVerifyVisible] = useState(false);
  const [suggestVisible, setSuggestVisible] = useState(false);
  const [listingVisible, setListingVisible] = useState(false);
  const [termsVisible, setTermsVisible] = useState(false);
  const [suggestName, setSuggestName] = useState('');
  const [suggestAddress, setSuggestAddress] = useState('');
  const [suggestCategory, setSuggestCategory] =
    useState<(typeof placeTypes)[number]>('Library');
  const [suggestWebsite, setSuggestWebsite] = useState('');
  const [suggestWhy, setSuggestWhy] = useState('');
  const theme = useTheme();
  const { preference, setPreference } = useThemePreference();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ sheet?: string }>();
  const showVerify = verifyVisible || params.sheet === 'verify';

  const closeVerify = () => {
    setVerifyVisible(false);
    if (params.sheet === 'verify') router.setParams({ sheet: '' });
  };

  const shareApp = async () => {
    try {
      await Share.share({
        message:
          'Check out QuietHaven! Find peaceful libraries, coffee shops, and study spaces near you: https://quiethaven.pages.dev',
      });
    } catch (error) {
      console.error('Error sharing app:', error);
    }
  };

  const reportListing = () => {
    setListingVisible(true);
  };

  const closeSuggest = () => {
    setSuggestVisible(false);
    setSuggestName('');
    setSuggestAddress('');
    setSuggestCategory('Library');
    setSuggestWebsite('');
    setSuggestWhy('');
  };

  const submitSuggestion = () => {
    const lines = [
      `Place: ${suggestName.trim()}`,
      `Type: ${suggestCategory}`,
      `Address or city: ${suggestAddress.trim()}`,
    ];

    if (suggestWebsite.trim()) {
      lines.push(`Website: ${suggestWebsite.trim()}`);
    }
    if (suggestWhy.trim()) lines.push('', `Why: ${suggestWhy.trim()}`);

    openSupportEmail('QuietHaven place suggestion', lines.join('\n'));
    closeSuggest();
  };

  const canSuggest = suggestName.trim().length > 0;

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
          Settings
        </Text>
        <Text style={[styles.headerSubtitle, { color: theme.subtext }]}>
          Manage QuietHaven and help us keep it accurate.
        </Text>
      </View>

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
          icon="shield"
          label="How we verify"
          onPress={() => setVerifyVisible(true)}
          theme={theme}
        />
        <Divider color={theme.border} />
        <ActionRow
          icon="flag"
          label="Report a wrong listing"
          onPress={reportListing}
          theme={theme}
        />
        <Divider color={theme.border} />
        <ActionRow
          icon="plus"
          label="Suggest a place"
          onPress={() => setSuggestVisible(true)}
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
          icon="share"
          label="Share QuietHaven"
          onPress={shareApp}
          theme={theme}
        />
        <Divider color={theme.border} />
        <ActionRow
          icon="mail"
          label="Send feedback"
          onPress={sendFeedback}
          theme={theme}
        />
        <Divider color={theme.border} />
        <ActionRow
          icon="info"
          label="About QuietHaven"
          onPress={() => setAboutVisible(true)}
          theme={theme}
        />
      </View>

      <Text style={[styles.sectionTitle, { color: theme.text }]}>
        Legal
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
          icon="shield"
          label="Privacy policy"
          onPress={() => router.push('/privacy')}
          theme={theme}
        />
        <Divider color={theme.border} />
        <ActionRow
          icon="book"
          label="Terms of use"
          onPress={() => setTermsVisible(true)}
          theme={theme}
        />
      </View>

      <Sheet visible={showVerify} onClose={closeVerify}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              How we verify
            </Text>
            <TouchableOpacity
              accessibilityLabel="Close How we verify"
              onPress={closeVerify}
              style={styles.closeIconButton}
            >
              <Icon name="x" size={24} color={theme.subtext} />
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
            style={[styles.closeButton, { backgroundColor: theme.brand }]}
            onPress={closeVerify}
          >
            <Text
              style={[styles.closeButtonText, { color: theme.onBrand }]}
            >
              Close
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </Sheet>

      <Sheet
        visible={aboutVisible}
        onClose={() => setAboutVisible(false)}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              About QuietHaven
            </Text>
            <TouchableOpacity
              accessibilityLabel="Close About QuietHaven"
              onPress={() => setAboutVisible(false)}
              style={styles.closeIconButton}
            >
              <Icon name="x" size={24} color={theme.subtext} />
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

          <Text style={[styles.versionText, { color: theme.subtext }]}>
            Version 1.0
          </Text>

          <TouchableOpacity
            style={[styles.closeButton, { backgroundColor: theme.brand }]}
            onPress={() => setAboutVisible(false)}
          >
            <Text
              style={[styles.closeButtonText, { color: theme.onBrand }]}
            >
              Close
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </Sheet>

      <Sheet visible={suggestVisible} onClose={closeSuggest}>
        <View style={styles.modalHeader}>
          <Text style={[styles.modalTitle, { color: theme.text }]}>
            Suggest a place
          </Text>
          <TouchableOpacity
            accessibilityLabel="Close Suggest a place"
            onPress={closeSuggest}
            style={styles.closeIconButton}
          >
            <Icon name="x" size={24} color={theme.subtext} />
          </TouchableOpacity>
        </View>

        <Text style={[styles.modalText, { color: theme.text }]}>
          Know a good study spot we&apos;re missing? Tell us about it.
        </Text>

        <TextInput
          value={suggestName}
          onChangeText={setSuggestName}
          placeholder="Place name"
          placeholderTextColor={theme.subtext}
          style={[
            styles.sheetInput,
            {
              color: theme.text,
              borderColor: theme.border,
              backgroundColor: theme.background,
            },
          ]}
        />
        <Text style={[styles.fieldLabel, { color: theme.subtext }]}>
          TYPE
        </Text>
        <View style={styles.chipRow}>
          {placeTypes.map((type) => (
            <FilterChip
              key={type}
              label={type}
              active={suggestCategory === type}
              onPress={() => setSuggestCategory(type)}
            />
          ))}
        </View>
        <TextInput
          value={suggestAddress}
          onChangeText={setSuggestAddress}
          placeholder="Address or city"
          placeholderTextColor={theme.subtext}
          style={[
            styles.sheetInput,
            {
              color: theme.text,
              borderColor: theme.border,
              backgroundColor: theme.background,
            },
          ]}
        />
        <TextInput
          value={suggestWebsite}
          onChangeText={setSuggestWebsite}
          placeholder="Website (optional)"
          placeholderTextColor={theme.subtext}
          autoCapitalize="none"
          keyboardType="url"
          style={[
            styles.sheetInput,
            {
              color: theme.text,
              borderColor: theme.border,
              backgroundColor: theme.background,
            },
          ]}
        />
        <TextInput
          value={suggestWhy}
          onChangeText={setSuggestWhy}
          placeholder="Why should we add it? (optional)"
          placeholderTextColor={theme.subtext}
          multiline
          style={[
            styles.sheetTextarea,
            {
              color: theme.text,
              borderColor: theme.border,
              backgroundColor: theme.background,
            },
          ]}
        />

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityState={{ disabled: !canSuggest }}
          style={[
            styles.closeButton,
            {
              backgroundColor: canSuggest
                ? theme.brand
                : theme.brandSoft,
            },
          ]}
          onPress={submitSuggestion}
        >
          <Text
            style={[
              styles.closeButtonText,
              {
                color: canSuggest
                  ? theme.onBrand
                  : theme.chipText,
              },
            ]}
          >
            Submit suggestion
          </Text>
        </TouchableOpacity>
      </Sheet>

      <Sheet visible={termsVisible} onClose={() => setTermsVisible(false)}>
        <View style={styles.modalHeader}>
          <Text style={[styles.modalTitle, { color: theme.text }]}>
            Terms of use
          </Text>
          <TouchableOpacity
            accessibilityLabel="Close Terms of use"
            onPress={() => setTermsVisible(false)}
            style={styles.closeIconButton}
          >
            <Icon name="x" size={24} color={theme.subtext} />
          </TouchableOpacity>
        </View>

        {termsOfUse.map((section, index) => (
          <View key={index} style={styles.legalSection}>
            {section.heading ? (
              <Text
                style={[styles.modalStrong, { color: theme.text }]}
              >
                {section.heading}
              </Text>
            ) : null}
            {section.text ? (
              <Text style={[styles.modalText, { color: theme.text }]}>
                {section.text}
              </Text>
            ) : null}
          </View>
        ))}

        <TouchableOpacity
          style={[styles.closeButton, { backgroundColor: theme.brand }]}
          onPress={() => setTermsVisible(false)}
        >
          <Text style={[styles.closeButtonText, { color: theme.onBrand }]}>
            Close
          </Text>
        </TouchableOpacity>
      </Sheet>

      <ListingReportSheet
        visible={listingVisible}
        onClose={() => setListingVisible(false)}
      />
    </ScrollView>
  );
}

type Theme = ReturnType<typeof useTheme>;

type ActionRowProps = {
  icon: IconName;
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
          <Icon name={icon} size={20} color={theme.brand} />
        </View>
        <Text style={[styles.actionText, { color: theme.text }]}>
          {label}
        </Text>
      </View>
      <Icon
        name="chevronRight"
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
    fontSize: 33,
    lineHeight: 35.6,
    letterSpacing: -0.6,
  },
  headerSubtitle: {
    fontFamily: Fonts.body,
    fontSize: 14.9,
    lineHeight: 21.6,
    marginTop: 6,
  },
  sectionTitle: {
    fontFamily: Fonts.displayBold,
    fontSize: 18.7,
    letterSpacing: -0.2,
    marginTop: 23,
    marginBottom: 11,
  },
  card: {
    borderWidth: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  appearanceCard: {
    paddingVertical: 16,
    paddingHorizontal: 18,
  },
  appearanceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  appearanceHint: {
    fontFamily: Fonts.body,
    fontSize: 13.2,
    lineHeight: 18.7,
    marginTop: 10,
  },
  actionRow: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 13,
    paddingVertical: 12,
  },
  iconLabelGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    fontFamily: Fonts.semibold,
    fontSize: 14.3,
    marginLeft: 11,
  },
  divider: {
    height: 1,
  },
  modalStrong: {
    fontFamily: Fonts.semibold,
  },
  sheetInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 9,
    fontFamily: Fonts.body,
    fontSize: 13.8,
  },
  sheetTextarea: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    minHeight: 88,
    marginBottom: 9,
    fontFamily: Fonts.body,
    fontSize: 13.8,
  },
  fieldLabel: {
    fontFamily: Fonts.semibold,
    fontSize: 11.6,
    letterSpacing: 0.4,
    marginBottom: 6,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 9,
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
    fontSize: 20.9,
    letterSpacing: -0.3,
  },
  closeIconButton: {
    padding: 4,
    marginLeft: 12,
  },
  modalText: {
    fontFamily: Fonts.body,
    fontSize: 13.8,
    lineHeight: 20.6,
    marginBottom: 12,
  },
  legalSection: {
    marginBottom: 4,
  },
  versionText: {
    fontFamily: Fonts.body,
    fontSize: 11.6,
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
