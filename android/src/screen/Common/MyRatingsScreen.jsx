import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    StatusBar,
    Image,
    Dimensions,
    Animated,
    Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';


const { width, height } = Dimensions.get('window');

const MyRatingsScreen = ({ navigation }) => {
    // States
    const [isLoading, setIsLoading] = useState(false);
    const [ratingData, setRatingData] = useState({
        averageRating: 0,
        totalReviews: 0,
        reviews: [],
    });

    // Animation values
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;

    const COLORS = {
        primary: '#D8B4FE',
        secondary: '#A855F7',
        primaryLight: '#E9D5FF',
        primaryDark: '#C084FC',
        primaryFade: 'rgba(216, 180, 254, 0.1)',
        white: '#FFFFFF',
        dark: '#2D1B4E',
        textLight: '#6B5B7A',
        lightBg: '#FAF5FF',
        border: '#EDE0FF',
        success: '#2ECC71',
        purple: '#A855F7',
        pink: '#D8B4FE',
        blue: '#A855F7',
        green: '#00B894',
        red: '#E17055',
        orange: '#FDCB6E',
        warning: '#F39C12',
        txtColor: '#2D1B4E',
    };

    // Sample rating data


    const starImages = {
        full: require('../../asset/star-fill.png'),
        half: require('../../asset/star-half.png'),
        empty: require('../../asset/star-outline.png'),
    };

    // Tips for being a 5-star customer
    const fiveStarTips = [
        {
            id: '1',
            icon: require('../../asset/heart.png'),
            title: 'Empathise',
            description: 'Understand that professionals work hard to serve you better. A little empathy goes a long way.',
            color: COLORS.pink,
        },
        {
            id: '2',
            icon: require('../../asset/bubble-chat.png'),
            title: 'Support',
            description: 'Communicate clearly and provide necessary information to help them complete the job efficiently.',
            color: COLORS.blue,
        },
        {
            id: '3',
            icon: require('../../asset/handshake.png'),
            title: 'Respect',
            description: 'Treat professionals with dignity and respect. A kind word can make their day.',
            color: COLORS.primary,
        },
    ];

    // How rating is calculated
    const ratingCalculation = [
        {
            id: '1',
            title: 'Service Quality',
            description: 'Quality of work delivered by the professional',
        },
        {
            id: '2',
            title: 'Punctuality',
            description: 'Timeliness and adherence to scheduled time',
        },
        {
            id: '3',
            title: 'Professionalism',
            description: 'Behavior, communication, and overall conduct',
        },
        {
            id: '4',
            title: 'Value for Money',
            description: 'Whether the service was worth the price paid',
        },
    ];

    useEffect(() => {

        fetchMyRatings();

        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 600,
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 600,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);



    const fetchMyRatings = async () => {
        try {
            setIsLoading(true);

            const token = await AsyncStorage.getItem('token');

            if (!token) {
                Alert.alert('Session expired', 'Please log in again.');
                return;
            }

            const response = await fetch(
                'https://www.geniushomehelp.com/api/Customer/my-ratings',
                {
                    method: 'GET',
                    headers: {
                        Accept: '*/*',
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (!response.ok) {
                throw new Error(`Request failed (${response.status})`);
            }

            const result = await response.json();

            setRatingData({
                averageRating: Number(result?.averageRating || 0),
                totalReviews: Number(result?.totalReviews || 0),
                reviews: Array.isArray(result?.reviews)
                    ? result.reviews
                    : [],
            });

        } catch (error) {
            console.log('My ratings API error:', error);
            Alert.alert('Error', 'Unable to load ratings. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const ratingBreakdown = [5, 4, 3, 2, 1].map((stars) => {
        const count = ratingData.reviews.filter(
            item => Number(item.rating) === stars
        ).length;

        const percentage = ratingData.totalReviews > 0
            ? (count / ratingData.totalReviews) * 100
            : 0;

        return {
            stars,
            count,
            percentage,
        };
    });

    const renderStars = (rating, size = 16) => {
        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;

        for (let i = 0; i < 5; i++) {
            let image = starImages.empty;
            let tintColor = '#DDD';

            if (i < fullStars) {
                image = starImages.full;
                tintColor = '#FFD700';
            } else if (i === fullStars && hasHalfStar) {
                image = starImages.half;
                tintColor = '#FFD700';
            }

            stars.push(
                <Image
                    key={i}
                    source={image}
                    style={{
                        width: 16,
                        height: 16,
                        tintColor, // Remove this if your PNGs are already colored
                        resizeMode: 'contain',
                        marginHorizontal: 1,
                    }}
                />
            );
        }
        return stars;
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#D8B4FE" />

            {/* Header - Left Aligned */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Image
                        source={require('../../asset/arrow-back.png')} // Update the path as needed
                        style={{
                            width: 24,
                            height: 24,
                            resizeMode: 'contain',
                            tintColor: COLORS.txtColor


                        }}
                    />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>My Ratings</Text>
            </View>

            <Animated.ScrollView
                style={[
                    styles.content,
                    {
                        opacity: fadeAnim,
                        transform: [{ translateY: slideAnim }],
                    }
                ]}
                showsVerticalScrollIndicator={false}
            >
                {/* Rating Summary */}
                <View style={styles.ratingSummaryCard}>
                    <View style={styles.ratingSummaryLeft}>
                        <Text style={styles.averageRating}>
                            {ratingData.averageRating.toFixed(1)}
                        </Text>

                        <View style={styles.starsContainer}>
                            {renderStars(ratingData.averageRating)}
                        </View>

                        <Text style={styles.totalRatings}>
                            {ratingData.totalReviews} Reviews
                        </Text>
                    </View>

                    <View style={styles.ratingSummaryRight}>
                        {ratingBreakdown.map((item) => (
                            <View key={item.stars} style={styles.ratingBarRow}>
                                <View style={styles.ratingBarLabel}>
                                    <Text style={styles.ratingBarStar}>
                                        {item.stars}
                                    </Text>

                                    <Image
                                        source={require('../../asset/star-fill.png')}
                                        style={{
                                            width: 12,
                                            height: 12,
                                            resizeMode: 'contain',
                                            tintColor: COLORS.orange,
                                        }}
                                    />
                                </View>

                                <View style={styles.ratingBarTrack}>
                                    <View
                                        style={[
                                            styles.ratingBarFill,
                                            { width: `${item.percentage}%` },
                                        ]}
                                    />
                                </View>

                                <Text style={styles.ratingBarCount}>
                                    {item.count}
                                </Text>
                            </View>
                        ))}
                    </View>
                </View>

                <View style={styles.reviewsContainer}>
                    <Text style={styles.reviewsTitle}>Reviews</Text>

                    {isLoading ? (
                        <Text style={styles.noReviewsText}>Loading reviews...</Text>
                    ) : ratingData.reviews.length > 0 ? (
                        ratingData.reviews.map((review) => (
                            <View
                                key={review.reviewId}
                                style={styles.reviewCard}
                            >
                                <View style={styles.reviewHeader}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.reviewServiceName}>
                                            {review.serviceName}
                                        </Text>

                                        <Text style={styles.reviewDate}>
                                            Service Date: {review.serviceDate || '--'}
                                        </Text>
                                    </View>

                                    <View style={styles.reviewRating}>
                                        <Image
                                            source={require('../../asset/star-fill.png')}
                                            style={styles.reviewStar}
                                        />

                                        <Text style={styles.reviewRatingText}>
                                            {review.rating}/5
                                        </Text>
                                    </View>
                                </View>

                                <Text style={styles.reviewComment}>
                                    {review.comment || 'No comments provided.'}
                                </Text>

                                <Text style={styles.reviewSubmittedDate}>
                                    Reviewed on: {
                                        review.reviewedDate
                                            ? new Date(review.reviewedDate).toLocaleDateString('en-IN')
                                            : '--'
                                    }
                                </Text>
                            </View>
                        ))
                    ) : (
                        <View style={styles.noReviewsContainer}>
                            <Text style={styles.noReviewsText}>
                                No reviews available yet.
                            </Text>
                        </View>
                    )}
                </View>

                {/* How Can I Be a 5 Star Customer? */}
                <View style={styles.tipsContainer}>
                    <Text style={styles.tipsTitle}>🌟 How Can I Be a 5 Star Customer?</Text>

                    {fiveStarTips.map((tip) => (
                        <View key={tip.id} style={styles.tipCard}>
                            <View style={[styles.tipIcon, { backgroundColor: tip.color + '15' }]}>

                                <Image
                                    source={tip.icon}
                                    style={{
                                        width: 24,
                                        height: 24,
                                        resizeMode: 'contain',
                                        tintColor: tip.color, // Remove if your PNGs are already colored
                                    }}
                                />
                            </View>
                            <View style={styles.tipContent}>
                                <Text style={styles.tipTitle}>{tip.title}</Text>
                                <Text style={styles.tipDescription}>{tip.description}</Text>
                            </View>
                        </View>
                    ))}
                </View>

                {/* How Rating is Calculated */}
                <View style={styles.calculationContainer}>
                    <Text style={styles.calculationTitle}>📊 How Rating is Calculated</Text>

                    {ratingCalculation.map((item, index) => (
                        <View key={item.id} style={styles.calculationItem}>
                            <View style={styles.calculationNumber}>
                                <Text style={styles.calculationNumberText}>{index + 1}</Text>
                            </View>
                            <View style={styles.calculationContent}>
                                <Text style={styles.calculationItemTitle}>{item.title}</Text>
                                <Text style={styles.calculationItemDescription}>{item.description}</Text>
                            </View>
                        </View>
                    ))}
                </View>

                <View style={styles.footerSpacer} />
            </Animated.ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FAF5FF',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 50,
        paddingBottom: 16,
        backgroundColor: '#D8B4FE',
        borderBottomWidth: 1,
        borderBottomColor: '#F0E6FF',
    },
    backButton: {
        padding: 4,
        marginRight: 12,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#2D1B4E',
        flex: 1,
    },
    content: {
        flex: 1,
        paddingHorizontal: 16,
        paddingTop: 16,
    },
    // Rating Summary Card
    ratingSummaryCard: {
        flexDirection: 'row',
        backgroundColor: '#FFFFFF',
        padding: 16,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#EDE0FF',
        shadowColor: 'rgba(0,0,0,0.04)',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    ratingSummaryLeft: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingRight: 16,
        borderRightWidth: 1,
        borderRightColor: '#EDE0FF',
    },
    averageRating: {
        fontSize: 40,
        fontWeight: '700',
        color: '#2D1B4E',
    },
    starsContainer: {
        flexDirection: 'row',
        marginTop: 4,
    },
    totalRatings: {
        fontSize: 13,
        color: '#6B5B7A',
        marginTop: 4,
    },
    ratingSummaryRight: {
        flex: 1.5,
        paddingLeft: 16,
        justifyContent: 'center',
    },
    ratingBarRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 2,
    },
    ratingBarLabel: {
        flexDirection: 'row',
        alignItems: 'center',
        width: 28,
    },
    ratingBarStar: {
        fontSize: 12,
        fontWeight: '600',
        color: '#2D1B4E',
        marginRight: 2,
    },
    ratingBarTrack: {
        flex: 1,
        height: 6,
        backgroundColor: '#EDE0FF',
        borderRadius: 3,
        marginHorizontal: 8,
        overflow: 'hidden',
    },
    ratingBarFill: {
        height: '100%',
        backgroundColor: '#A855F7',
        borderRadius: 3,
    },
    ratingBarCount: {
        fontSize: 12,
        color: '#6B5B7A',
        width: 20,
        textAlign: 'right',
    },
    // Tips Section
    tipsContainer: {
        marginTop: 20,
    },
    tipsTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: '#2D1B4E',
        marginBottom: 12,
    },
    tipCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        padding: 14,
        borderRadius: 12,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#EDE0FF',
    },
    tipIcon: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    tipContent: {
        flex: 1,
    },
    tipTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: '#2D1B4E',
    },
    tipDescription: {
        fontSize: 13,
        color: '#6B5B7A',
        marginTop: 2,
        lineHeight: 18,
    },
    // Calculation Section
    calculationContainer: {
        marginTop: 20,
    },
    calculationTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: '#2D1B4E',
        marginBottom: 12,
    },
    calculationItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        padding: 14,
        borderRadius: 12,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#EDE0FF',
    },
    calculationNumber: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#D8B4FE',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    calculationNumberText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    calculationContent: {
        flex: 1,
    },
    calculationItemTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#2D1B4E',
    },
    calculationItemDescription: {
        fontSize: 12,
        color: '#6B5B7A',
        marginTop: 2,
    },
    footerSpacer: {
        height: 20,
    },

    reviewsContainer: {
        marginTop: 22,
    },

    reviewsTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: '#2D1B4E',
        marginBottom: 12,
    },

    reviewCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        padding: 14,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#EDE0FF',
    },

    reviewHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    reviewServiceName: {
        fontSize: 15,
        fontWeight: '700',
        color: '#2D1B4E',
    },

    reviewDate: {
        fontSize: 11,
        color: '#8B7C9B',
        marginTop: 4,
    },

    reviewRating: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF8E5',
        paddingHorizontal: 9,
        paddingVertical: 5,
        borderRadius: 8,
    },

    reviewStar: {
        width: 14,
        height: 14,
        resizeMode: 'contain',
        tintColor: '#F5A623',
        marginRight: 4,
    },

    reviewRatingText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#2D1B4E',
    },

    reviewComment: {
        fontSize: 13,
        color: '#6B5B7A',
        marginTop: 12,
        lineHeight: 19,
    },

    reviewSubmittedDate: {
        fontSize: 11,
        color: '#9E8FB0',
        marginTop: 10,
    },

    noReviewsContainer: {
        backgroundColor: '#FFFFFF',
        padding: 20,
        borderRadius: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#EDE0FF',
    },

    noReviewsText: {
        fontSize: 13,
        color: '#8B7C9B',
    },
});

export default MyRatingsScreen;