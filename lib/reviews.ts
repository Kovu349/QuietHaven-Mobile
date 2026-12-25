import { getSignedInClient } from './reports';
import { getSupabase } from './supabase';

// Highlight chips offered in the write-a-review sheet. The database
// check constraint allows exactly these values (see the reviews
// migration), so keep the two lists in sync.
export const REVIEW_CHIPS = [
  'Quiet',
  'Good Wi-Fi',
  'Plenty of outlets',
  'Clean',
  'Friendly staff',
] as const;

export type Review = {
  id: string;
  location_slug: string;
  rating: number;
  body: string | null;
  chips: string[];
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  // True when the review belongs to the signed-in session. Computed
  // by the location_reviews view so raw user ids never reach clients.
  is_own: boolean;
};

export type ReviewInput = {
  locationSlug: string;
  rating: number;
  body?: string;
  chips?: string[];
};

/**
 * Approved reviews for a location, plus the signed-in user's own
 * pending ones (row level security allows both). Also returns the
 * current user's id so the UI can show Delete on their own reviews.
 * Returns an empty list when reviews are not configured yet (for
 * example before the migration has been applied).
 */
export async function fetchReviews(
  slug: string,
): Promise<{ reviews: Review[]; userId: string | null }> {
  const supabase = getSupabase();
  if (!supabase) return { reviews: [], userId: null };

  try {
    const { data: sessionData } = await supabase.auth.getSession();
    const userId = sessionData.session?.user.id ?? null;

    const { data, error } = await supabase
      .from('location_reviews')
      .select('*')
      .eq('location_slug', slug)
      .order('created_at', { ascending: false })
      .limit(100)
      .returns<Review[]>();

    if (error) return { reviews: [], userId };
    return { reviews: data ?? [], userId };
  } catch {
    return { reviews: [], userId: null };
  }
}

/**
 * Submits a review as the anonymous session user. New reviews always
 * start as 'pending' in the database and stay invisible until the
 * developer approves them in the Supabase table editor.
 */
export async function submitReview(input: ReviewInput): Promise<void> {
  const supabase = await getSignedInClient();

  const { error } = await supabase.from('reviews').insert({
    location_slug: input.locationSlug,
    rating: input.rating,
    body: input.body?.trim() ? input.body.trim() : null,
    chips: [...new Set(input.chips ?? [])],
  });

  if (error) throw error;
}

/** Deletes one of the current session's own reviews (enforced by RLS). */
export async function deleteMyReview(id: string): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) throw new Error('Reviews are not configured yet.');

  const { error } = await supabase.from('reviews').delete().eq('id', id);
  if (error) throw error;
}
