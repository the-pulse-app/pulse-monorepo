import { useEffect, useMemo, useState } from 'react';
import { colors } from '@/design-system';
import {
    View,
    ScrollView,
    TouchableOpacity,
    LayoutAnimation,
} from 'react-native';
import { Text } from '@/design-system';

import { ReviewCard } from '../cards/ReviewCard';
import { reviewControllerFind } from '@pulse/api-client/react';
import { useQuery } from '@tanstack/react-query';

/**
 * Props del componente
 */
type ReviewsBoxProps = {
    activityId: string;
};

export function ReviewsBox({
    activityId,
}: ReviewsBoxProps) {
    const [showAllReviews, setShowAllReviews] = useState<boolean>(false);


    const { data: reviews, isLoading } = useQuery({
        queryKey: ['reviews', activityId],
        queryFn: () => reviewControllerFind({ activityId }),
    });
    

    /**
     * Reviews visibles (solo aplica a variante vertical)
     */
    const visibleReviews = useMemo(() => {
        if (showAllReviews) return reviews?.reviews;
        return reviews?.reviews?.slice(0, 2);
    }, [showAllReviews, reviews]);

    /**
     * Loading simple
     */
    if (isLoading) {
        return (
            <View style={{ padding: 16 }}>
                <Text>Cargando reviews...</Text>
            </View>
        );
    }

    if (reviews?.reviews?.length === 0) {
        return (
            <></>
        );
    }

    return (
        <View>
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

                {reviews?.reviews?.length && reviews?.reviews?.length > 2 && (
                    <TouchableOpacity
                        onPress={() => {
                            LayoutAnimation.configureNext(
                                LayoutAnimation.Presets.easeInEaseOut,
                            );
                            setShowAllReviews((prev) => !prev);
                        }}
                    >
                        <Text variant='body2' color='inverse'>
                            {showAllReviews ? 'Ver menos' : 'Ver todas'}
                        </Text>
                    </TouchableOpacity>
                )}
            </View>
                <View style={{ gap: 12 }}>
                    {visibleReviews?.map((review) => (
                        <ReviewCard
                            key={review.id}
                            userName={review.userName}
                            rating={review.rating}
                            comment={review.comment}
                            createdAt={review.createdAt}
                            userAvatarUrl={
                                (review as { userAvatarUrl?: string | null }).userAvatarUrl ?? null
                            }
                        />
                    ))}
                </View>
        </View>
    );
}
