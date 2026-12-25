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
import { REVIEW_CHIPS, submitReview } from '../lib/reviews';
import { Icon } from './Icon';
import { Sheet } from './Sheet';

type WriteReviewSheetProps = {
  visible: boolean;
  onClose: () => void;
  locationName: string;
  locationSlug: string;
  /** Called after a successful submit so the page can refresh. */
  onSubmitted: () => void;
};

const RATING_WORDS = ['', 'Poor', 'Fair', 'Okay', 'Good', 'Excellent'];

/**
 * Write-a-review sheet: required star rating, optional highlight
 * chips and short text. Reviews are anonymous (the existing anonymous
 * session) and appear publicly only after approval.
 */
export function WriteReviewSheet({
  visible,
  onClose,
  locationName,
  locationSlug,
  onSubmitted,
}: WriteReviewSheetProps) {
  const theme = useTheme();
  const [rating, setRating] = useState(0);
  const [chips, setChips] = useState<string[]>([]);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSend = rating > 0 && !submitting;

  const close = () => {
    setRating(0);
    setChips([]);
    setText('');
    setError(null);
    onClose();
  };

  const toggleChip = (chip: string) => {
    setChips((current) =>
      current.includes(chip)
        ? current.filter((c) => c !== chip)
        : [...current, chip],
    );
  };

  const send = async () => {
    if (!canSend) return;
    setSubmitting(true);
    setError(null);
    try {
      await submitReview({
        locationSlug,
        rating,
        body: text,
        chips,
      });
      close();
      onSubmitted();
    } catch {
      setError('Could not submit your review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Sheet visible={visible} onClose={close}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>
          Review {locationName}
        </Text>
        <TouchableOpacity
          accessibilityLabel="Close review form"
          onPress={close}
          style={styles.close}
        >
          <Icon name="x" size={18} color={theme.subtext} />
        </TouchableOpacity>
      </View>
      <Text style={[styles.sub, { color: theme.subtext }]}>
        How was it to study or work here?
      </Text>

      <View style={styles.stars} accessibilityLabel={`Rating ${rating} of 5`}>
        {[1, 2, 3, 4, 5].map((value) => (
          <TouchableOpacity
            key={value}
            accessibilityRole="button"
            accessibilityLabel={`${value} star${value === 1 ? '' : 's'}`}
            onPress={() => setRating(value)}
            style={styles.starButton}
          >
            <Icon
              name={value <= rating ? 'starFilled' : 'star'}
              size={34}
              color={value <= rating ? theme.amber : theme.subtext}
            />
          </TouchableOpacity>
        ))}
        {rating > 0 && (
          <Text style={[styles.ratingWord, { color: theme.subtext }]}>
            {RATING_WORDS[rating]} · {rating} of 5
          </Text>
        )}
      </View>

      <Text style={[styles.label, { color: theme.text }]}>Highlights (optional)</Text>
      <View style={styles.chips}>
        {REVIEW_CHIPS.map((chip) => {
          const selected = chips.includes(chip);
          return (
            <TouchableOpacity
              key={chip}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => toggleChip(chip)}
              style={[
                styles.chip,
                {
                  backgroundColor: selected ? theme.brandSoft : theme.background,
                  borderColor: selected ? theme.brand : theme.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: selected ? theme.chipText : theme.subtext },
                ]}
              >
                {chip}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={[styles.label, { color: theme.text }]}>Your review (optional)</Text>
      <TextInput
        value={text}
        onChangeText={setText}
        placeholder="What was it like to study or work here?"
        placeholderTextColor={theme.subtext}
        multiline
        maxLength={280}
        style={[
          styles.textarea,
          {
            color: theme.text,
            borderColor: theme.border,
            backgroundColor: theme.background,
          },
        ]}
      />
      <Text style={[styles.counter, { color: theme.subtext }]}>
        {text.length} / 280
      </Text>

      <Text style={[styles.postingAs, { color: theme.subtext }]}>
        Posting as QuietHaven visitor
      </Text>

      {error && (
        <Text style={[styles.error, { color: theme.danger }]}>{error}</Text>
      )}

      <TouchableOpacity
        accessibilityRole="button"
        accessibilityState={{ disabled: !canSend }}
        onPress={send}
        style={[
          styles.primary,
          { backgroundColor: canSend ? theme.brand : theme.brandSoft },
        ]}
      >
        <Text
          style={[
            styles.primaryText,
            { color: canSend ? theme.onBrand : theme.chipText },
          ]}
        >
          {submitting ? 'Sending…' : 'Submit review'}
        </Text>
      </TouchableOpacity>
      <Text style={[styles.note, { color: theme.subtext }]}>
        Reviews appear after a quick check. You can delete your own anytime.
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
  stars: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  starButton: {
    padding: 4,
  },
  ratingWord: {
    fontFamily: Fonts.body,
    fontSize: 13,
    marginLeft: 8,
  },
  label: {
    fontFamily: Fonts.bold,
    fontSize: 13.8,
    marginTop: 18,
    marginBottom: 10,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 7,
    paddingHorizontal: 12,
  },
  chipText: {
    fontFamily: Fonts.body,
    fontSize: 12.7,
  },
  textarea: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    minHeight: 96,
    fontFamily: Fonts.body,
    fontSize: 13.8,
  },
  counter: {
    fontFamily: Fonts.body,
    fontSize: 11,
    textAlign: 'right',
    marginTop: 6,
  },
  postingAs: {
    fontFamily: Fonts.body,
    fontSize: 12.7,
    marginTop: 10,
  },
  error: {
    fontFamily: Fonts.body,
    fontSize: 12.7,
    marginTop: 10,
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
