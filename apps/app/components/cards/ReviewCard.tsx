import { View, Text } from 'react-native';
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
};

export function ReviewCard({
    userName,
    rating,
    comment,
    createdAt,
    media,
}: Props) {
    const timeAgo = getTimeAgo(createdAt);

    return (
        <View style={reviewStyles.card}>
            <View style={reviewStyles.header}>
                {/* Avatar */}
                <Avatar uri={media?.[0]} size={40} style={reviewStyles.avatar} />

                {/* Columna con nombre + rayos */}
                <View style={reviewStyles.userInfo}>
                    <Text style={reviewStyles.userName}>{userName || 'Usuario'}</Text>

                    <View style={reviewStyles.ratingRow}>
                        {Array.from({ length: 5 }).map((_, i) => (
                            <RayIcon
                                key={i}
                                active={i < rating}
                                style={[reviewStyles.rayWrapper, i >= rating && { opacity: 0.4 }]}
                            />
                        ))}
                        <Text style={reviewStyles.timeAgo}>{timeAgo}</Text>
                    </View>
                </View>
            </View>

            {/* Comentario */}
            <Text style={reviewStyles.comment}>{comment}</Text>
        </View>
    );
}
