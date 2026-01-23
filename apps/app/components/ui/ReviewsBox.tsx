import { useEffect, useMemo, useState } from 'react';
import { colors } from '@/design-system';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    LayoutAnimation,
} from 'react-native';

import { ReviewResponseDto } from '@pulse/api-client';
import { ReviewCard } from '../cards/ReviewCard';
import { reviewControllerFind } from '@pulse/api-client/react';

/**
 * Props del componente
 */
type ReviewsBoxProps = {
    activityId: string;
    variant?: 'vertical' | 'horizontal';
};

export function ReviewsBox({
    activityId,
    variant = 'vertical',
}: ReviewsBoxProps) {
    const [reviews, setReviews] = useState<ReviewResponseDto[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [showAllReviews, setShowAllReviews] = useState<boolean>(false);

    /**
     * Fetch de reviews (GET real)
     */
    useEffect(() => {
        const fetchReviews = async () => {
            try {
                setLoading(true);

                const response = await reviewControllerFind({
                    activityId,
                });

                setReviews(response.reviews ?? []);
            } catch (error) {
                console.error('Error loading reviews', error);
            } finally {
                setLoading(false);
            }
        };

        fetchReviews();
    }, [activityId]);

    /**
     * Ordenar por fecha (más recientes primero)
     */
    const sortedReviews = useMemo(() => {
        return [...reviews].sort(
            (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime(),
        );
    }, [reviews]);

    /**
     * Reviews visibles (solo aplica a variante vertical)
     */
    const visibleReviews = useMemo(() => {
        if (variant === 'horizontal') return sortedReviews;
        if (showAllReviews) return sortedReviews;
        return sortedReviews.slice(0, 2);
    }, [variant, showAllReviews, sortedReviews]);

    /**
     * Loading simple
     */
    if (loading) {
        return (
            <View style={{ padding: 16 }}>
                <Text>Cargando reviews...</Text>
            </View>
        );
    }

    /**
     * Sin reviews
     */
    if (sortedReviews.length === 0) {
        return (
            <View style={{ padding: 16 }}>
                <Text>No hay reviews para esta actividad</Text>
            </View>
        );
    }

    return (
        <View
            style={{
                paddingHorizontal: 20,
                marginBottom: 40,
            }}
        >
            {/* Header */}
            <View
                style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 16,
                }}
            >
                <Text style={{ fontSize: 20, fontWeight: '600', color: '#FFFFFF' }}>
                    Reviews
                </Text>

                {variant === 'vertical' && sortedReviews.length > 2 && (
                    <TouchableOpacity
                        onPress={() => {
                            LayoutAnimation.configureNext(
                                LayoutAnimation.Presets.easeInEaseOut,
                            );
                            setShowAllReviews((prev) => !prev);
                        }}
                    >
                        <Text style={{ fontSize: 14 , color: colors.neutral[400]}}>
                            {showAllReviews ? 'Ver menos' : 'Ver todas'}
                        </Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* Variante VERTICAL */}
            {variant === 'vertical' && (
                <View style={{ gap: 12 }}>
                    {visibleReviews.map((review) => (
                        <ReviewCard
                            key={review.id}
                            userName={review.userName}
                            rating={review.rating}
                            comment={review.comment}
                            createdAt={review.createdAt}
                            media={review.media}
                        />
                    ))}
                </View>
            )}

            {/* Variante HORIZONTAL */}
            {variant === 'horizontal' && (
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 12 }}
                >
                    {sortedReviews.map((review) => (
                        <View key={review.id} style={{ width: 280 }}>
                            <ReviewCard
                                userName={review.userName}
                                rating={review.rating}
                                comment={review.comment}
                                createdAt={review.createdAt}
                                media={review.media}
                            />
                        </View>
                    ))}
                </ScrollView>
            )}
        </View>
    );
}
