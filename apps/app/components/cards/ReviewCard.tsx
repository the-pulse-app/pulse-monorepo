import { View } from 'react-native';
import { spacing, Text } from '@/design-system';
import { getTimeAgo } from '../../utils/date';
import { reviewStyles } from '../../styles/reviewStyles';
import RayIcon from '../ui/RayIcon';
import { Avatar } from '../ui/Avatar';

type Props = {
    userName: string;
    rating: number;
    comment: string;
    createdAt: string;
    media?: string[];
    userAvatarUrl?: string | null;
};

export function ReviewCard({
    userName,
    rating,
    comment,
    createdAt,
    media,
    userAvatarUrl,
}: Props) {
    const timeAgo = getTimeAgo(createdAt);

    return (
        <View style={reviewStyles.card}>
            <View style={reviewStyles.header}>
                {/* Avatar */}
                {/* Columna con nombre + rayos */}
                    <View style={reviewStyles.userInfo}>
                        <Avatar
                            uri={userAvatarUrl ?? undefined}
                            size={40}
                            style={reviewStyles.avatar}
                        />
                        <View>
                            <View style={{ display: 'flex', flexDirection: 'row', gap: spacing[4], alignItems: 'center' }}>
                                <Text variant='h3' color='inverse' style={reviewStyles.userName}>{userName || 'Usuario'}</Text>
                                <Text variant='body2' color='muted'>{timeAgo}</Text>
                            </View>
                            <View style={reviewStyles.ratingRow}>
                                {Array.from({ length: 5 }).map((_, i) => (
                                    <RayIcon
                                        key={i}
                                        active={i < rating}
                                        style={[reviewStyles.ratingIconRow, i >= rating && { opacity: 0.4 }]}
                                    />
                                ))}
                            </View>
                        </View>
                    </View>
                </View>
            {/* Comentario */}
            <Text variant='body2' color='muted' style={reviewStyles.comment}>{comment}</Text>
        </View>
    );
}
