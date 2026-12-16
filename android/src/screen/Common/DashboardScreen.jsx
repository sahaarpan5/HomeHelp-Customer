import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    StatusBar,
    ScrollView,
    Animated,
    Dimensions,
    Image,
    FlatList,
    Modal,
    TouchableWithoutFeedback,
    RefreshControl,
} from 'react-native';
import Video from 'react-native-video';
import API from '../../util/API';
import Loader from '../../util/Loader';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import CachedImage from '../../util/CachedImage';
import ServiceOrbitLoader from '../../util/ServiceOrbitLoader';
import Geolocation from '@react-native-community/geolocation';
import { PermissionsAndroid, Platform } from 'react-native';



import {
    initializeCartNotifications,
    scheduleCartReminder,
    cancelCartReminder,
} from '../../util/CartNotification';



const { width, height } = Dimensions.get('window');

const DashboardScreen = ({ navigation }) => {
    // States
    const [searchText, setSearchText] = useState('');
    const [isSearchFocused, setIsSearchFocused] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [showAllServices, setShowAllServices] = useState(false);
    const [isAllServicesModalVisible, setIsAllServicesModalVisible] = useState(false);
    const [currentOfferIndex, setCurrentOfferIndex] = useState(0);
    const [currentThoughtfulIndex, setCurrentThoughtfulIndex] = useState(0);
    const [availableLocations, setAvailableLocations] = useState([]);

    const [isLoading, setIsLoading] = useState(false);
    const [imagesLoading, setImagesLoading] = useState(0);
    const [profileImage, setProfileImage] = useState(null);

    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [phone, setPhone] = useState('');

    const [allServices, setAllServices] = useState([]);
    const [offers, setOffers] = useState([]);
    const [selectedServices, setSelectedServices] = useState([]);
    const [showCart, setShowCart] = useState(false);

    const [popularServices, setPopularServices] = useState([]);
    const [loadingPopularServices, setLoadingPopularServices] = useState(false);
    const [onTheSpotServices, setOnTheSpotServices] = useState([]);
    const [rebookServices, setRebookServices] = useState([]);



    const [savedLocations, setSavedLocations] = useState([]);
    const [currentLocation, setCurrentLocation] = useState('');
    const [currentCoordinates, setCurrentCoordinates] = useState(null);
    const [showLocationDropdown, setShowLocationDropdown] = useState(false);
    const [selectedAddress, setSelectedAddress] = useState('');
    const [pincode, setPincode] = useState('');

    const [showLocationModal, setShowLocationModal] = useState(false);

    const [isPincodeServiceable, setIsPincodeServiceable] = useState(null);
    const [pincodeMessage, setPincodeMessage] = useState('');
    const [checkingPincode, setCheckingPincode] = useState(false);

    const [selectedState, setSelectedState] = useState(null);
    const [selectedCity, setSelectedCity] = useState(null);


    const filteredSearchServices = searchText.trim().length > 0
        ? allServices.filter(item =>
            item.name?.toLowerCase().includes(searchText.trim().toLowerCase())
        )
        : [];

    const serviceAreas = [
        {
            state: 'West Bengal',
            cities: [
                {
                    city: 'Kolkata',
                    areas: ['Shyamazar', 'Sovabazar', 'Behala', 'Salt Lake'],
                },
                {
                    city: 'North 24 Pgs',
                    areas: ['Sodepur', 'Belghoria', 'Barrackpore', 'Dunlop'],
                },
                {
                    city: 'Howrah',
                    areas: ['Shibpur', 'Bally', 'Liluah'],
                },
            ],
        },
        {
            state: 'Maharashtra',
            cities: [
                {
                    city: 'Mumbai',
                    areas: ['Andheri', 'Borivali', 'Dadar'],
                },
                {
                    city: 'Pune',
                    areas: ['Kothrud', 'Hinjewadi', 'Baner'],
                },
            ],
        },
    ];


    // Animation values
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    const sidebarAnim = useRef(new Animated.Value(-width)).current;
    const searchBarAnim = useRef(new Animated.Value(0)).current;
    const searchHintAnim = useRef(new Animated.Value(0)).current;
    const modalSlideAnim = useRef(new Animated.Value(height)).current;


    const GOOGLE_MAPS_API_KEY =
        'AIzaSyBuxUn1s4S2yv8fqwd0wGUTFegxNyASL1g'


    const tabIcons = [
        require('../../asset/person-outline.png'),
        require('../../asset/calendar-outline.png'),
        require('../../asset/heart.png'),
        // require('../../asset/monthly-subscription.png'),
        require('../../asset/person-outline.png'),
        require('../../asset/gift.png'),
        require('../../asset/information.png'),
    ];

    const COLORS = {
        gold: '#D8B4FE',                            // was '#d6bceb'  → primary
        goldLight: '#A855F7',                       // was '#76577F'  → secondary
        goldDark: '#A855F7',                        // was '#C4B0D3'  → secondary
        goldFade: 'rgba(216, 180, 254, 0.1)',       // was 'rgba(179, 154, 199, 0.1)'
        goldFadeStrong: 'rgba(216, 180, 254, 0.2)', // was 'rgba(179, 154, 199, 0.2)'
        white: '#FFFFFF',                           // unchanged
        dark: '#2D1B4E',                            // was '#1A1A1A'
        textLight: '#6B5B7A',                       // was '#666666'
        lightBg: '#FAF5FF',                         // was '#F8F6F0'
        border: '#EDE0FF',                          // was '#E8E3D8'
        success: '#2ECC71',                         // unchanged (functional)
        purple: '#A855F7',                          // was '#6C5CE7'  → secondary
        pink: '#D8B4FE',                            // was '#FD79A8'  → primary
        blue: '#A855F7',                            // was '#0984E3'  → secondary
        green: '#00B894',                           // unchanged
        red: '#E17055',                             // unchanged (functional)
        orange: '#FDCB6E',                          // unchanged (functional)
        teal: '#00CEC9',                            // unchanged
        indigo: '#A855F7',                          // was '#6C5CE7'  → secondary
        coral: '#D8B4FE',                           // was '#FF6B6B'  → primary
        mint: '#00B894',                            // unchanged
        lavender: '#D8B4FE',                        // was '#A29BFE'  → primary
        peach: '#A855F7',                           // was '#FD79A8'  → secondary
    };
    const offerListRef = useRef(null);

    // Sample user data




    // Popular Services (Only 3)




    // Rebook Services




    const thoughtfulCreations = [
        {
            id: '1',
            title: 'Professional Cleaning',
            description: 'Experience the best cleaning services',
            video: require('../../asset/videos/pr-2.mp4'),
            cta: 'Book Now',
        },
        {
            id: '2',
            title: 'Sofa Cleaning',
            description: 'Professional sofa cleaning service',
            video: require('../../asset/videos/demo1.mp4'),
            cta: 'Explore',
        },
    ];

    // Quick Actions - 3 Options
    const quickActions = [
        {
            id: '1',
            name: 'My Bookings',
            icon: require('../../asset/calendar-outline.png'),
            color: COLORS.coral,
            bg: COLORS.goldFade,
        },
        {
            id: '2',
            name: 'My Favorites Services',
            icon: require('../../asset/heart.png'),
            color: COLORS.pink,
            bg: COLORS.pink + '15',
        },
        {
            id: '3',
            name: 'My Account',
            icon: require('../../asset/person-outline.png'),
            color: COLORS.purple,
            bg: COLORS.purple + '15',
        },
    ];

    // Why choose HomeHelp
    const whyChoose = [
        {
            id: '1',
            text: 'Verified & Trusted Professionals',
            icon: require('../../asset/shield.png'),
            color: COLORS.purple,
        },
        {
            id: '2',
            text: '100% Satisfaction Guarantee',
            icon: require('../../asset/rating.png'),
            color: COLORS.gold,
        },
        {
            id: '3',
            text: 'Transparent Pricing',
            icon: require('../../asset/rupee.png'),
            color: COLORS.green,
        },
        {
            id: '4',
            text: 'Same-Day Service Available',
            icon: require('../../asset/time-outline.png'),
            color: COLORS.blue,
        },
    ];

    // Search hints
    const searchHints = [
        'Search for Home Cleaning Services...',
        'Search for Bathroom Cleaning...',
        'Search for Kitchen & Utensil cleaning...',
        'Search for Washing & Ironing cloths...',
    ];

    // FlatList refs
    const flatListRef = useRef(null);
    const offersFlatListRef = useRef(null);
    const thoughtfulFlatListRef = useRef(null);

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 8000,
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 6000,
                useNativeDriver: true,
            }),
        ]).start();





        const thoughtfulInterval = setInterval(() => {
            if (thoughtfulCreations.length > 0) {
                setCurrentThoughtfulIndex((prev) => (prev + 1) % thoughtfulCreations.length);
            }
        }, 10000);

        Animated.loop(
            Animated.sequence([
                Animated.timing(searchHintAnim, {
                    toValue: 1,
                    duration: 200,
                    useNativeDriver: true,
                }),
                Animated.delay(2000),
                Animated.timing(searchHintAnim, {
                    toValue: 0,
                    duration: 200,
                    useNativeDriver: true,
                }),
                Animated.delay(200),
            ])
        ).start();

        return () => {
            // clearInterval(interval);
            clearInterval(thoughtfulInterval);
        };
    }, []);

    useEffect(() => {
        if (isSearchFocused) {
            Animated.spring(searchBarAnim, {
                toValue: 1,
                friction: 5,
                tension: 40,
                useNativeDriver: true,
            }).start();
        } else {
            Animated.spring(searchBarAnim, {
                toValue: 0,
                friction: 5,
                tension: 40,
                useNativeDriver: true,
            }).start();
        }
    }, [isSearchFocused]);

    useEffect(() => {
        if (offersFlatListRef.current && offers.length > 0) {
            offersFlatListRef.current.scrollToIndex({
                index: currentOfferIndex,
                animated: true,
            });
        }
    }, [currentOfferIndex]);

    useEffect(() => {

        if (thoughtfulFlatListRef.current && thoughtfulCreations.length > 0) {
            thoughtfulFlatListRef.current.scrollToIndex({
                index: currentThoughtfulIndex,
                animated: true,
            });
        }

    }, [currentThoughtfulIndex]);

    useFocusEffect(
        useCallback(() => {
            fetchProfile();
            fetchServices();
            fetchCustomerDashboard();
            handleUseCurrentLocation();
            fetchAddresses();
        }, [])
    );


    useEffect(() => {
        initializeCartNotifications();
    }, []);




    useEffect(() => {
        if (offers.length <= 1) {
            return;
        }

        const interval = setInterval(() => {
            setCurrentOfferIndex((prevIndex) => {
                const nextIndex =
                    prevIndex + 1 >= offers.length
                        ? 0
                        : prevIndex + 1;

                offerListRef.current?.scrollToIndex({
                    index: nextIndex,
                    animated: true,
                });

                return nextIndex;
            });
        }, 3000);

        return () => clearInterval(interval);
    }, [offers]);


    useFocusEffect(
        useCallback(() => {
            loadCart();
        }, [])
    );



    const renderUnavailableScreen = () => (
        <View style={styles.unavailableContainer}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.unavailableScrollContent}
            >
                {/* Hero Illustration Card */}
                <View style={styles.unavailableHeroCard}>
                    <View style={styles.unavailableHeroGlow} />

                    <View style={styles.unavailableIllustration}>
                        <Image
                            source={require('../../asset/coming-soon.png')}
                            style={styles.unavailableManImage}
                            resizeMode="contain"
                        />

                        <View style={styles.unavailableComingSoonBadge}>
                            <View style={styles.unavailablePulseDot} />
                            <Text style={styles.unavailableComingSoonText}>
                                We're Coming Soon!
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Message */}
                <Text style={styles.unavailableTitle}>
                    Sorry, Not Available Yet!
                </Text>

                <Text style={styles.unavailableMessage}>
                    {pincodeMessage ||
                        'Sorry, we are not available in this area yet. We are expanding soon.'}
                </Text>

                {/* Info Chips */}
                {/* Available Locations */}

                {/* Available Locations */}
                <View style={styles.availableHeader}>
                    <View style={styles.availableHeaderLeft}>
                        <View style={styles.availableAccent} />
                        <View>
                            <Text style={styles.availableTitle}>
                                We're Available In
                            </Text>
                            <Text style={styles.availableSubtitle}>
                                Select your state, city & area
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Step indicator */}
                <View style={styles.stepRow}>
                    <View style={[styles.stepDot, selectedState && styles.stepDotActive]} />
                    <View style={styles.stepLine} />
                    <View style={[styles.stepDot, selectedCity && styles.stepDotActive]} />
                    <View style={styles.stepLine} />
                    <View style={[styles.stepDot, selectedCity && styles.stepDotActive]} />
                </View>

                <View style={styles.availableLocationsCard}>
                    {/* STEP 1: STATES */}
                    <Text style={styles.stepLabel}>1. Select State</Text>
                    <View style={styles.chipsWrap}>
                        {serviceAreas.map((s, i) => {
                            const isActive = selectedState === s.state;
                            return (
                                <TouchableOpacity
                                    key={s.state + i}
                                    style={[
                                        styles.stateChip,
                                        isActive && styles.stateChipActive,
                                    ]}
                                    onPress={() => {
                                        setSelectedState(s.state);
                                        setSelectedCity(null);
                                    }}
                                    activeOpacity={0.8}
                                >
                                    <Text
                                        style={[
                                            styles.stateChipText,
                                            isActive && styles.stateChipTextActive,
                                        ]}
                                    >
                                        {s.state}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>

                    {/* STEP 2: CITIES */}
                    {selectedState && (
                        <>
                            <Text style={styles.stepLabel}>2. Select City</Text>
                            <View style={styles.chipsWrap}>
                                {serviceAreas
                                    .find(s => s.state === selectedState)
                                    ?.cities.map((c, i) => {
                                        const isActive = selectedCity === c.city;
                                        return (
                                            <TouchableOpacity
                                                key={c.city + i}
                                                style={[
                                                    styles.cityChip,
                                                    isActive && styles.cityChipActive,
                                                ]}
                                                onPress={() => setSelectedCity(c.city)}
                                                activeOpacity={0.8}
                                            >
                                                <Text
                                                    style={[
                                                        styles.cityChipText,
                                                        isActive && styles.cityChipTextActive,
                                                    ]}
                                                >
                                                    {c.city}
                                                </Text>
                                            </TouchableOpacity>
                                        );
                                    })}
                            </View>
                        </>
                    )}

                    {/* STEP 3: SERVICE LOCATIONS (AREAS) */}
                    {selectedState && selectedCity && (
                        <>
                            <Text style={styles.stepLabel}>
                                3. Service Locations in {selectedCity}
                            </Text>
                            <View style={styles.areasWrap}>
                                {serviceAreas
                                    .find(s => s.state === selectedState)
                                    ?.cities.find(c => c.city === selectedCity)
                                    ?.areas.map((area, i) => (
                                        <View
                                            key={area + i}
                                            style={styles.availableAreaChip}
                                        >
                                            <Text style={styles.availableAreaPin}>📍</Text>
                                            <Text style={styles.availableAreaChipText}>
                                                {area}
                                            </Text>
                                        </View>
                                    ))}
                            </View>
                        </>
                    )}
                </View>

                {/* All services */}
                <View style={styles.unavailableServicesHeader}>
                    <View style={styles.unavailableServicesHeaderLeft}>
                        <View style={styles.unavailableServicesAccent} />
                        <View>
                            <Text style={styles.unavailableServicesTitle}>
                                Our Services
                            </Text>
                            <Text style={styles.unavailableServicesSubtitle}>
                                Explore the services coming to your area.
                            </Text>
                        </View>
                    </View>

                    <View style={styles.unavailableServicesCountBadge}>
                        <Text style={styles.unavailableServicesCountText}>
                            {allServices.length}
                        </Text>
                    </View>
                </View>

                <View style={styles.unavailableServicesGrid}>
                    {allServices.map((item, index) => {
                        const tint =
                            typeof item.color === 'string' && item.color.startsWith('#')
                                ? item.color + '1A'
                                : '#F1E7FF';

                        const solid =
                            typeof item.color === 'string' && item.color.startsWith('#')
                                ? item.color
                                : '#A855F7';

                        return (
                            <View
                                key={String(item.id || index)}
                                style={styles.unavailableServiceCard}
                            >
                                <View
                                    style={[
                                        styles.unavailableServiceIcon,
                                        { backgroundColor: tint },
                                    ]}
                                >
                                    <Image
                                        source={item.icon}
                                        style={[
                                            styles.unavailableServiceImage,
                                            { tintColor: solid },
                                        ]}
                                        resizeMode="contain"
                                    />
                                </View>

                                <Text
                                    style={styles.unavailableServiceName}
                                    numberOfLines={2}
                                >
                                    {item.name}
                                </Text>

                                <View style={styles.unavailableServiceTag}>
                                    <Text style={styles.unavailableServiceTagText}>
                                        Coming Soon
                                    </Text>
                                </View>
                            </View>
                        );
                    })}
                </View>

                {/* Bottom Note */}
                <View style={styles.unavailableFooterNote}>
                    <Text style={styles.unavailableFooterNoteText}>
                        We're working hard to bring HomeHelp to your doorstep soon. 💜
                    </Text>
                </View>
            </ScrollView>
        </View>
    );


    const requestLocationPermission = async () => {
        if (Platform.OS !== 'android') {
            return true;
        }

        try {
            const granted = await PermissionsAndroid.request(
                PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
                {
                    title: 'Location Permission',
                    message:
                        'HomeHelp Partner needs your location to find nearby opportunities and set your service location.',
                    buttonPositive: 'Allow',
                    buttonNegative: 'Cancel',
                }
            );

            return granted === PermissionsAndroid.RESULTS.GRANTED;
        } catch (error) {
            console.log('Permission error:', error);
            return false;
        }
    };

    const checkPincodeAvailability = async (pinCode) => {
        if (!pinCode || String(pinCode).trim().length !== 6) {
            setIsPincodeServiceable(null);
            setPincodeMessage('');
            return;
        }

        try {
            setCheckingPincode(true);

            const token = await AsyncStorage.getItem('token');

            const response = await axios.get(
                `https://www.geniushomehelp.com/api/Customer/checkPincodeAvailability`,
                {
                    params: {
                        pinCode: String(pinCode).trim(),
                    },
                    headers: {
                        Accept: '*/*',
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            console.log('Pincode Availability:', response.data);

            const data = response.data;

            setIsPincodeServiceable(data?.isServiceable === true);
            setPincodeMessage(
                data?.message ||
                'Sorry, we are not available in this area yet. We are expanding soon.'
            );

        } catch (error) {
            console.log(
                'Pincode Availability Error:',
                error?.response?.data || error.message
            );

            // Do not mark an area unavailable just because the API failed.
            setIsPincodeServiceable(null);
        } finally {
            setCheckingPincode(false);
        }
    };


    const fetchAddresses = async () => {
        try {
            const token = await AsyncStorage.getItem('token');

            if (!token) {
                console.log('Authentication token not found');
                return;
            }

            const response = await axios.get(
                API.CUSTOMER_ADDRESSES,
                {
                    headers: {
                        Accept: '*/*',
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            console.log('Customer Addresses:', response.data);

            if (response.data?.success === true) {
                const apiAddresses = response.data?.addresses || [];

                const formattedAddresses = apiAddresses.map(item => ({
                    id: item.addressId,
                    type: item.addressTitle,
                    address: item.addressLine1,
                    addressLine2: item.addressLine2,
                    pinCode: item.pinCode,
                    city: item.city,
                    state: item.state,
                    latitude: item.latitude,
                    longitude: item.longitude,
                    landmark: item.landMark,
                    isDefault: item.isDefault,
                }));

                setSavedLocations(formattedAddresses);
            } else {
                setSavedLocations([]);
            }
        } catch (error) {
            console.log(
                'Fetch addresses error:',
                error.response?.data || error.message
            );
            setSavedLocations([]);
        }
    };


    const handleUseCurrentLocation = async () => {
        setIsLoading(true);

        const hasPermission = await requestLocationPermission();

        if (!hasPermission) {
            setIsLoading(false);

            Alert.alert(
                'Location Permission Required',
                'Please allow location permission from your phone settings to continue.'
            );

            return;
        }

        Geolocation.getCurrentPosition(
            async (position) => {
                console.log('Current position:', position);

                const { latitude, longitude } = position.coords;



                try {
                    const response = await fetch(
                        `https://maps.googleapis.com/maps/api/geocode/json?` +
                        `latlng=${latitude},${longitude}` +
                        `&key=${GOOGLE_MAPS_API_KEY}`
                    );

                    const data = await response.json();

                    console.log('Google Address:', data);

                    if (
                        data.status === 'OK' &&
                        data.results?.length > 0
                    ) {
                        const result = data.results[0];

                        const components = result.address_components || [];

                        // Full address
                        const address = result.formatted_address || '';

                        // Area
                        const areaComponent = components.find(component =>
                            component.types?.includes('sublocality_level_1')
                        ) || components.find(component =>
                            component.types?.includes('sublocality')
                        ) || components.find(component =>
                            component.types?.includes('neighborhood')
                        ) || components.find(component =>
                            component.types?.includes('locality')
                        );

                        // PIN Code
                        const pincodeComponent = components.find(component =>
                            component.types?.includes('postal_code')
                        );


                        // City
                        const cityComponent =
                            components.find(component =>
                                component.types?.includes('locality')
                            ) ||
                            components.find(component =>
                                component.types?.includes('administrative_area_level_2')
                            );

                        // State
                        const stateComponent = components.find(component =>
                            component.types?.includes('administrative_area_level_1')
                        );

                        // Landmark
                        const landmarkComponent =
                            components.find(component =>
                                component.types?.includes('point_of_interest')
                            ) ||
                            components.find(component =>
                                component.types?.includes('establishment')
                            ) ||
                            components.find(component =>
                                component.types?.includes('neighborhood')
                            ) ||
                            components.find(component =>
                                component.types?.includes('sublocality_level_1')
                            );

                        const selectedArea =
                            areaComponent?.long_name || '';

                        const selectedPincode =
                            pincodeComponent?.long_name || '';


                        const city = cityComponent?.long_name || '';
                        const state = stateComponent?.long_name || '';
                        const landmark = landmarkComponent?.long_name || '';

                        console.log('Address:', address);
                        console.log('Area:', selectedArea);
                        console.log('Pincode:', selectedPincode);
                        console.log('Latitude:', latitude);
                        console.log('Longitude:', longitude);
                        console.log('City:', "ok");
                        console.log('State:', state);
                        console.log('Landmark:', landmark);

                        setSelectedAddress(address);

                        setPincode(selectedPincode);

                        if (selectedPincode) {
                            checkPincodeAvailability(selectedPincode);
                        } else {
                            setIsPincodeServiceable(null);
                        }

                        // setLandmark(landmark);

                    } else {
                        console.log(
                            'Google Geocoding Error:',
                            data.status,
                            data.error_message
                        );

                        setSelectedAddress(
                            `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
                        );
                    }

                } catch (error) {
                    console.log(
                        'Google Address Error:',
                        error
                    );

                    setSelectedAddress(
                        `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
                    );
                }

                setIsLoading(false);
            },

            (error) => {
                console.log('Location error:', error);

                setIsLoading(false);

                if (error.code === 3) {
                    Alert.alert(
                        'Location Timeout',
                        'Unable to get your current location. Please make sure GPS/Location is turned on and try again.'
                    );
                } else if (error.code === 1) {
                    Alert.alert(
                        'Permission Denied',
                        'Please allow location permission to continue.'
                    );
                } else {
                    Alert.alert(
                        'Location Error',
                        'Unable to determine your current location. Please try again.'
                    );
                }
            },

            {
                enableHighAccuracy: false,
                timeout: 30000,
                maximumAge: 60000,
                distanceFilter: 10,
            }
        );
    };


    const fetchCustomerDashboard = async () => {
        try {
            setLoadingPopularServices(true);

            const token = await AsyncStorage.getItem('token');

            const response = await axios.get(API.CUSTOMER_DASHBOARD, {
                headers: {
                    Accept: '*/*',
                    Authorization: `Bearer ${token}`,
                },
            });
            console.log('Customer Dashboard API Response:', response.data);

            if (response.status === 200) {
                const data = response.data;

                setPopularServices(data?.popularServices || []);
                setOnTheSpotServices(data?.spotlightServices || []);
                setRebookServices(data?.rebookingServices || []);
            }
        } catch (error) {
            console.log(
                'Customer Dashboard API Error:',
                error?.response?.data || error.message
            );
            setPopularServices([]);
            setOnTheSpotServices([]);
            setRebookServices([]);
        } finally {
            setLoadingPopularServices(false);
        }
    };


    const loadCart = async () => {
        try {
            const savedCart = await AsyncStorage.getItem('selectedServices');

            if (savedCart) {
                const cart = JSON.parse(savedCart);

                // Remove duplicate services by service ID
                const uniqueCart = cart.filter(
                    (item, index, self) =>
                        index === self.findIndex(
                            service => service.id === item.id
                        )
                );

                setSelectedServices(uniqueCart);

                // Save cleaned cart back to local storage
                await AsyncStorage.setItem(
                    'selectedServices',
                    JSON.stringify(uniqueCart)
                );
            }
        } catch (error) {
            console.log('Load Cart Error:', error);
        }
    };

    const openCart = () => {
        setShowCart(true);

    };
    const closeCart = () => {
        setShowCart(false);
    };

    const removeFromCart = async (serviceName) => {
        const updatedCart = selectedServices.filter(
            item =>
                item.name?.trim().toLowerCase() !==
                serviceName?.trim().toLowerCase()
        );

        setSelectedServices(updatedCart);

        try {
            await AsyncStorage.setItem(
                'selectedServices',
                JSON.stringify(updatedCart)
            );
        } catch (error) {
            console.log('Remove Cart Error:', error);
        }

        if (updatedCart.length === 0) {
            await cancelCartReminder();
            closeCart();
        } else {
            // Reschedule based on remaining items
            await scheduleCartReminder(
                updatedCart
            );
        }
    };



    const fetchProfile = async () => {
        try {


            const token = await AsyncStorage.getItem('token');

            console.log('TOKEN:', token ? 'Token Found' : 'Token Not Found');
            console.log('PROFILE API URL:', API.CUSTOMER_PROFILE);

            if (!token) {
                Alert.alert('Error', 'Authentication token not found');
                return;
            }

            setIsLoading(true);

            const response = await fetch(API.CUSTOMER_PROFILE, {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${token}`,
                },
            });

            console.log('HTTP STATUS:', response.status);
            console.log('HTTP OK:', response.ok);

            // IMPORTANT: Get raw response first
            const responseText = await response.text();

            console.log('RAW PROFILE RESPONSE:', responseText);

            if (!response.ok) {
                console.log('PROFILE API FAILED');

                if (response.status === 401) {
                    Alert.alert(
                        'Session Expired',
                        'Your session has expired. Please login again.'
                    );
                } else {
                    Alert.alert(
                        'Error',
                        `Profile API failed. Status: ${response.status}`
                    );
                }

                return;
            }

            // Convert raw response to JSON
            let data;

            try {
                data = JSON.parse(responseText);
            } catch (jsonError) {
                console.log('JSON PARSE ERROR:', jsonError);
                console.log('SERVER RESPONSE:', responseText);

                Alert.alert(
                    'Error',
                    'Invalid response received from server.'
                );

                return;
            }

            console.log('PROFILE DATA:', data);
            console.log('PROFILE SUCCESS:', data?.success);
            console.log('FIRST NAME:', data?.firstName);
            console.log('LAST NAME:', data?.lastName);
            console.log('EMAIL:', data?.email);
            console.log('MOBILE:', data?.mobileNo);
            console.log('GENDER:', data?.gender);
            console.log('DOB:', data?.dob);
            console.log('IMAGE:', data?.profileImage);

            if (data?.success !== true) {
                Alert.alert(
                    'Error',
                    data?.message || 'Unable to fetch profile'
                );
                return;
            }

            // ==============================
            // PROFILE DATA
            // ==============================

            const profileFirstName = data.firstName || '';
            const profileLastName = data.lastName || '';
            const profileEmail = data.email || '';
            const profilePhone = data.mobileNo || '';
            const profileGender = data.gender || '';



            setFirstName(profileFirstName);
            setLastName(profileLastName);
            setPhone(profilePhone);
            await AsyncStorage.multiSet([
                ['profileFirstName', profileFirstName],
                ['profileLastName', profileLastName],
                ['profileEmail', profileEmail],
                ['profilePhone', profilePhone],
                ['profileGender', profileGender],
            ]);


            // ==============================
            // SAVE ORIGINAL DATA
            // ==============================



            // ==============================
            // PROFILE IMAGE
            // ==============================

            if (data.profileImage) {
                setProfileImage(data.profileImage);
                setProfileImage(
                    data.profileImage.startsWith('http')
                        ? data.profileImage
                        : `https://www.geniushomehelp.com/${data.profileImage}`
                );
            } else {
                const fullName =
                    `${profileFirstName} ${profileLastName}`.trim();

                setProfileImage(
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                        fullName || 'User'
                    )}&background=C9A84C&color=fff&size=200`
                );
            }

            console.log('PROFILE DATA SET SUCCESSFULLY');

        } catch (error) {
            console.log('FETCH PROFILE ERROR:', error);
            console.log('ERROR MESSAGE:', error?.message);

            Alert.alert(
                'Error',
                error?.message || 'Something went wrong while loading profile.'
            );
        } finally {

        }
    };

    const getServiceColor = (index) => {
        const vibrantColors = [
            '#7C3AED', // Vibrant Purple
            '#FF6B00', // Vibrant Orange
            '#00C853', // Vibrant Green
            '#2979FF', // Vibrant Blue
            '#E91E63', // Vibrant Pink
            '#F50057', // Deep Pink
            '#00B8D4', // Vibrant Cyan
            '#FF1744', // Vibrant Red
            '#651FFF', // Indigo
            '#00A86B', // Emerald Green
            '#FF4081', // Hot Pink
            '#FF9100', // Amber Orange
            '#304FFE', // Royal Blue
            '#AA00FF', // Electric Purple
            '#00BFA5', // Teal
            '#590881',
            '#148644',
        ];

        return vibrantColors[index % vibrantColors.length];
    };


    const fetchServices = async () => {
        try {
            const token = await AsyncStorage.getItem('token');

            if (!token) {
                console.log('Token not found');
                return;
            }

            // Show full-screen loader
            setIsLoading(true);

            const response = await axios.get(
                API.CUSTOMER_SERVICES,
                {
                    headers: {
                        Accept: 'text/plain',
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            console.log(
                'SERVICE API RESPONSE:',
                response.data
            );

            if (Array.isArray(response.data)) {

                // ---------------------------------------------
                // SERVICE COLORS
                // ---------------------------------------------

                const serviceColors = [
                    '#8B5CF6',
                    '#06B6D4',
                    '#F59E0B',
                    '#10B981',
                    '#0EA5E9',
                    '#F43F5E',
                    '#D946EF',
                    '#84CC16',
                    '#EAB308',
                ];

                // ---------------------------------------------
                // FORMAT SERVICES
                // ---------------------------------------------

                const formattedServices = response.data.map(
                    (item, index) => ({
                        id: item.serviceId,
                        name: item.serviceName,

                        icon: {
                            uri: item.icon,
                        },

                        image: {
                            uri: item.imageUrl,
                        },

                        color: getServiceColor(
                            index,
                            response.data.length
                        ),
                    })
                );

                console.log(
                    'FORMATTED SERVICES:',
                    formattedServices
                );

                // ---------------------------------------------
                // FORMAT OFFERS
                // ---------------------------------------------

                const formattedOffers = response.data.map(
                    (item, index) => ({
                        id: item.serviceId,
                        title: item.serviceName,
                        description: getServiceDescription(
                            item.serviceName
                        ),
                        image: {
                            uri: item.imageUrl,
                        },
                    })
                );

                // ---------------------------------------------
                // COLLECT ALL IMAGE URLS
                // ---------------------------------------------

                const imageUrls = response.data.flatMap(
                    item => [
                        item?.icon,
                        item?.imageUrl,
                    ]
                );

                // Remove empty URLs
                const validImageUrls = imageUrls.filter(
                    url =>
                        typeof url === 'string' &&
                        url.trim().length > 0
                );

                // Remove duplicate URLs
                const uniqueImageUrls = [
                    ...new Set(validImageUrls),
                ];

                console.log(
                    'TOTAL UNIQUE IMAGES:',
                    uniqueImageUrls.length
                );

                // ---------------------------------------------
                // PRELOAD ALL IMAGES
                // ---------------------------------------------

                await Promise.all(
                    uniqueImageUrls.map(async url => {
                        try {
                            const result =
                                await Image.prefetch(url);

                            console.log(
                                'IMAGE PRELOADED:',
                                url,
                                result
                            );

                            return result;

                        } catch (imageError) {

                            console.log(
                                'IMAGE PRELOAD ERROR:',
                                url,
                                imageError
                            );

                            // Don't stop all other images
                            return false;
                        }
                    })
                );

                console.log(
                    '===================================='
                );

                console.log(
                    'ALL SERVICE IMAGES PRELOADED'
                );

                console.log(
                    '===================================='
                );

                // ---------------------------------------------
                // NOW SET DATA
                // ---------------------------------------------

                setAllServices(formattedServices);
                setOffers(formattedOffers);

            } else {

                setAllServices([]);
                setOffers([]);

            }

        } catch (error) {

            console.log(
                'FETCH SERVICES ERROR:',
                error
            );

            console.log(
                'SERVICE ERROR RESPONSE:',
                error?.response?.data
            );

            Alert.alert(
                'Error',
                error?.response?.data?.message ||
                'Unable to load services.'
            );

        } finally {

            // ---------------------------------------------
            // ALL API + IMAGE PRELOADING COMPLETED
            // ---------------------------------------------

            setIsLoading(false);
        }
    };

    const getServiceDescription = (serviceName) => {
        const descriptions = {
            'Home Cleaning Services':
                'Get your home sparkling clean with our professional deep cleaning service',

            'Bathroom Cleaning':
                'Professional bathroom cleaning with stain removal and complete sanitization',

            'Cooking Support':
                'Expert cooking with fresh ingredients and hygienic preparation',

            'Kitchen & Utensil Cleaning':
                'Expert kitchen and utensil cleaning with hygienic care',

            'Washing & Ironing Cloths':
                'Professional laundry washing and ironing with premium fabric care',

            'House Maid':
                'Professional house maid services with reliable everyday home care',
        };

        return (
            descriptions[serviceName] ||
            `Professional ${serviceName.toLowerCase()} with quality service and reliable care`
        );
    };

    const getServiceDiscount = (index) => {
        const discounts = ['20%', '25%', '15%', '15%', '15%', '15%'];

        return discounts[index] || '15%';
    };

    const getServiceValidTill = (index) => {
        const validTill = [
            '31 Dec 2026',
            '15 Jan 2027',
            '31 Jan 2027',
            '31 Jan 2027',
            '31 Jan 2027',
            '31 Jan 2027',
        ];

        return validTill[index] || '31 Jan 2027';
    };

    const handleQuickAction = (item) => {
        switch (item.name) {
            case 'My Bookings':
                navigation.navigate('MyBookingsScreen');
                break;

            case 'My Favorites Services':
                navigation.navigate('SavedServicesScreen', {
                    customername: `${firstName} ${lastName}`,
                    customemob: phone,
                });
                break;

            case 'My Account':
                navigation.navigate('ProfileScreen');
                break;

            default:
                break;
        }
    };



    const onRefresh = () => {
        setRefreshing(true);
        setTimeout(() => setRefreshing(false), 1500);
    };

    const toggleSidebar = () => {
        if (isSidebarOpen) {
            Animated.timing(sidebarAnim, {
                toValue: -width,
                duration: 300,
                useNativeDriver: true,
            }).start(() => setIsSidebarOpen(false));
        } else {
            setIsSidebarOpen(true);
            Animated.spring(sidebarAnim, {
                toValue: 0,
                friction: 5,
                tension: 40,
                useNativeDriver: true,
            }).start();
        }
    };

    const openAllServicesModal = () => {
        setIsAllServicesModalVisible(true);
        Animated.spring(modalSlideAnim, {
            toValue: 0,
            friction: 8,
            tension: 40,
            useNativeDriver: true,
        }).start();
    };

    const closeAllServicesModal = () => {
        Animated.timing(modalSlideAnim, {
            toValue: height,
            duration: 300,
            useNativeDriver: true,
        }).start(() => {
            setIsAllServicesModalVisible(false);
        });
    };

    const renderSidebar = () => (
        <Modal
            transparent={true}
            visible={isSidebarOpen}
            animationType="none"
            onRequestClose={toggleSidebar}
        >
            <TouchableWithoutFeedback onPress={toggleSidebar}>
                <View style={styles.sidebarOverlay}>
                    <Animated.View
                        style={[
                            styles.sidebar,
                            { transform: [{ translateX: sidebarAnim }] }
                        ]}
                    >
                        <TouchableWithoutFeedback>
                            <View style={styles.sidebarContent}>
                                <TouchableOpacity style={styles.sidebarHeader} onPress={() => navigation.navigate('ProfileScreen')}>
                                    <View style={styles.sidebarAvatarContainer}>

                                        <Image
                                            source={{ uri: profileImage }}
                                            style={styles.sidebarAvatar}
                                            resizeMode="cover"
                                        />
                                        <View style={styles.sidebarStatus} />
                                    </View>
                                    <Text style={styles.sidebarName}>{firstName} {lastName}</Text>
                                    <Text style={styles.sidebarEmail}>{phone}</Text>
                                </TouchableOpacity>

                                <View style={styles.sidebarMenu}>
                                    {['My Account', 'My Bookings', 'My Favorites Services', 'Help & Support'].map((item, index) => (
                                        <TouchableOpacity key={index} style={styles.sidebarMenuItem}
                                            onPress={() => {
                                                switch (item) {
                                                    case 'My Account':
                                                        navigation.navigate('ProfileScreen');
                                                        setIsSidebarOpen(false);
                                                        break;

                                                    case 'My Bookings':
                                                        navigation.navigate('MyBookingsScreen');
                                                        setIsSidebarOpen(false);
                                                        break;

                                                    case 'My Favorites Services':
                                                        navigation.navigate('SavedServicesScreen');
                                                        setIsSidebarOpen(false);
                                                        break;
                                                    case 'Monthly Subscription':
                                                        navigation.navigate('MonthlySubscriptionScreen');
                                                        setIsSidebarOpen(false);
                                                        break;

                                                    case 'Help & Support':
                                                        navigation.navigate('HelpSupport');
                                                        setIsSidebarOpen(false);
                                                        break;

                                                    default:
                                                        break;
                                                }
                                            }}>
                                            <View style={styles.sidebarMenuIcon}>
                                                <Image
                                                    source={tabIcons[index]}
                                                    style={{
                                                        width: 22,
                                                        height: 22,
                                                        resizeMode: 'contain',
                                                        tintColor: '#403746', // Remove if your PNGs are already colored
                                                    }}
                                                />
                                            </View>
                                            <Text style={styles.sidebarMenuText}>{item}</Text>

                                            <Image
                                                source={require('../../asset/arrow-forward.png')} // Update the path as needed
                                                style={{
                                                    width: 18,
                                                    height: 18,
                                                    resizeMode: 'contain',
                                                    tintColor: "#CCC",
                                                    marginLeft: 'auto',


                                                }}
                                            />
                                        </TouchableOpacity>
                                    ))}
                                    <TouchableOpacity style={[styles.sidebarMenuItem, styles.sidebarLogout]} onPress={() => navigation.replace('LoginScreen')}>
                                        <View style={[styles.sidebarMenuIcon, { backgroundColor: COLORS.red + '15' }]}>

                                            <Image
                                                source={require('../../asset/log-out.png')} // Update the path as needed
                                                style={{
                                                    width: 22,
                                                    height: 22,
                                                    resizeMode: 'contain',
                                                    tintColor: COLORS.red,



                                                }}
                                            />
                                        </View>
                                        <Text style={[styles.sidebarMenuText, { color: COLORS.red }]}>Logout</Text>


                                        <Image
                                            source={require('../../asset/arrow-forward.png')} // Update the path as needed
                                            style={{
                                                width: 18,
                                                height: 18,
                                                resizeMode: 'contain',
                                                tintColor: COLORS.red,
                                                marginLeft: 'auto',


                                            }}
                                        />
                                    </TouchableOpacity>
                                </View>

                                <View style={styles.sidebarFooter}>
                                    <Text style={styles.sidebarVersion}>HomeHelp v2.4.0</Text>
                                </View>
                            </View>
                        </TouchableWithoutFeedback>
                    </Animated.View>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );


    // Cart Modal
    const renderCartModal = () => (
        <Modal
            transparent={true}
            visible={showCart}
            animationType="none"
            onRequestClose={closeCart}
        >
            <TouchableWithoutFeedback onPress={closeCart}>
                <View style={styles.modalOverlay}>
                    <TouchableWithoutFeedback>
                        <Animated.View
                            style={[
                                styles.cartModalContent,

                            ]}
                        >
                            <View style={styles.modalHandle} />

                            <Text style={styles.cartTitle}>Your Cart</Text>
                            <Text style={styles.cartSubtitle}>{selectedServices.length} service(s) selected</Text>

                            <ScrollView showsVerticalScrollIndicator={false}>
                                {selectedServices.map((item) => (
                                    <View key={item.id} style={styles.cartItem}>
                                        <Image source={item.coverImage} style={styles.cartItemImage} />
                                        <View style={styles.cartItemInfo}>
                                            <Text style={styles.cartItemName}>{item.name}</Text>
                                            {/* <Text style={styles.cartItemPrice}>{item.price}</Text> */}
                                        </View>
                                        <TouchableOpacity onPress={() => removeFromCart(item.name)}>

                                            <Image
                                                source={require('../../asset/delete.png')} // Update the path as needed
                                                style={{
                                                    width: 20,
                                                    height: 20,
                                                    resizeMode: 'contain',
                                                    tintColor: COLORS.red


                                                }}
                                            />
                                        </TouchableOpacity>
                                    </View>
                                ))}
                            </ScrollView>

                            {selectedServices.length > 0 && (
                                <View style={styles.cartFooter}>
                                    {/* <View style={styles.cartTotal}>
                                            <Text style={styles.cartTotalLabel}>Total</Text>
                                            <Text style={styles.cartTotalPrice}>{getTotalPrice()}</Text>
                                        </View> */}
                                    <TouchableOpacity style={styles.cartCheckoutButton} onPress={() => {
                                        closeCart();
                                        navigation.navigate('ViewCartScreen', {
                                            selectedServices,
                                            customername: `${firstName} ${lastName}`,
                                            customemob: phone,
                                        });
                                    }}>
                                        <Text style={styles.cartCheckoutText}>Proceed to Book</Text>

                                        <Image
                                            source={require('../../asset/arrow-forward.png')} // Update the path as needed
                                            style={{
                                                width: 12,
                                                height: 12,
                                                resizeMode: 'contain',
                                                tintColor: COLORS.white


                                            }}
                                        />
                                    </TouchableOpacity>
                                </View>
                            )}

                            <TouchableOpacity style={styles.modalCloseButton} onPress={closeCart}>
                                <Text style={styles.modalCloseText}>Close</Text>
                            </TouchableOpacity>
                        </Animated.View>
                    </TouchableWithoutFeedback>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );


    const renderSavedLocationModal = () => (
        <Modal
            visible={showLocationModal}
            transparent
            animationType="slide"
            onRequestClose={() => setShowLocationModal(false)}
        >
            <TouchableWithoutFeedback
                onPress={() => setShowLocationModal(false)}
            >
                <View style={styles.locationModalOverlay}>
                    <TouchableWithoutFeedback>
                        <View style={styles.locationModalContainer}>

                            <View style={styles.locationModalHeader}>
                                <View>
                                    <Text style={styles.locationModalTitle}>
                                        Select Location
                                    </Text>
                                    <Text style={styles.locationModalSubtitle}>
                                        Choose your preferred service location
                                    </Text>
                                </View>

                                <TouchableOpacity
                                    onPress={() => setShowLocationModal(false)}
                                >
                                    <Text style={styles.locationCloseButton}>✕</Text>
                                </TouchableOpacity>
                            </View>

                            <Text style={styles.locationSectionTitle}>
                                CURRENT LOCATION
                            </Text>

                            <TouchableOpacity
                                style={styles.savedLocationItem}
                                onPress={() => {
                                    setShowLocationModal(false);
                                    handleUseCurrentLocation();
                                }}
                            >
                                <Text style={styles.savedLocationIcon}>📍</Text>

                                <View style={{ flex: 1 }}>
                                    <Text style={styles.savedLocationName}>
                                        Current Location
                                    </Text>
                                    <Text style={styles.savedLocationAddress}>
                                        {selectedAddress || 'Fetching location...'}
                                    </Text>
                                </View>

                                <Text style={styles.locationSelectText}>
                                    Use
                                </Text>
                            </TouchableOpacity>

                            <Text style={styles.locationSectionTitle}>
                                SAVED LOCATIONS
                            </Text>

                            <FlatList
                                data={savedLocations}
                                keyExtractor={(item) => String(item.id)}
                                showsVerticalScrollIndicator={false}
                                ListEmptyComponent={
                                    <Text style={styles.noSavedLocation}>
                                        No saved locations found.
                                    </Text>
                                }
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        style={styles.savedLocationItem}
                                        onPress={async () => {
                                            const fullAddress = [
                                                item.address,
                                                item.addressLine2,
                                                item.landmark,
                                                item.city,
                                                item.state,
                                                item.pinCode,
                                            ]
                                                .filter(value => value && String(value).trim())
                                                .join(', ');

                                            console.log('Selected saved address:', item);
                                            console.log('Formatted address:', fullAddress);

                                            // Update the address displayed in the header
                                            setSelectedAddress(fullAddress);

                                            setPincode(String(item.pinCode || ''));

                                            if (item.pinCode) {
                                                checkPincodeAvailability(item.pinCode);
                                            } else {
                                                setIsPincodeServiceable(null);
                                            }

                                            // Update selected coordinates
                                            setCurrentCoordinates({
                                                latitude: Number(item.latitude) || 0,
                                                longitude: Number(item.longitude) || 0,
                                            });

                                            // Save selected address for future use
                                            await AsyncStorage.setItem(
                                                'selectedAddress',
                                                JSON.stringify(item)
                                            );

                                            setShowLocationModal(false);
                                        }}
                                    >
                                        <Text style={styles.savedLocationIcon}>🏠</Text>

                                        <View style={{ flex: 1 }}>
                                            <View style={{
                                                flexDirection: 'row',
                                                alignItems: 'center',
                                                gap: 8,
                                            }}>
                                                <Text style={styles.savedLocationName}>
                                                    {item.type}
                                                </Text>

                                                {item.isDefault && (
                                                    <Text style={{
                                                        fontSize: 10,
                                                        color: '#76577F',
                                                        fontWeight: '600',
                                                    }}>
                                                        DEFAULT
                                                    </Text>
                                                )}
                                            </View>

                                            <Text style={styles.savedLocationAddress}>
                                                {[
                                                    item.address,
                                                    item.addressLine2,
                                                    item.landmark,
                                                    item.city,
                                                    item.state,
                                                    item.pinCode,
                                                ].filter(Boolean).join(', ')}
                                            </Text>
                                        </View>

                                        <Text style={styles.locationSelectText}>Select</Text>
                                    </TouchableOpacity>
                                )}
                            />

                            <TouchableOpacity
                                style={styles.addNewLocationButton}
                                activeOpacity={0.8}
                                onPress={() => {
                                    setShowLocationModal(false);
                                    navigation.navigate('AddAddressScreen');
                                }}
                            >
                                <Text style={styles.addNewLocationIcon}>＋</Text>
                                <Text style={styles.addNewLocationText}>Add New Location</Text>
                            </TouchableOpacity>

                        </View>
                    </TouchableWithoutFeedback>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );

    // All Services Modal - Bottom Sheet with Grid View
    const renderAllServicesModal = () => (
        <Modal
            transparent={true}
            visible={isAllServicesModalVisible}
            animationType="none"
            onRequestClose={closeAllServicesModal}
        >
            <TouchableWithoutFeedback onPress={closeAllServicesModal}>
                <View style={styles.modalOverlay}>
                    <TouchableWithoutFeedback>
                        <Animated.View
                            style={[
                                styles.modalContent,
                                { transform: [{ translateY: modalSlideAnim }] }
                            ]}
                        >
                            <View style={styles.modalHandle} />

                            <View style={styles.modalHeader}>
                                <Text style={styles.modalTitle}>📋 All Services</Text>
                                <Text style={styles.modalSubtitle}>Choose from our wide range of services</Text>
                            </View>

                            <FlatList
                                data={allServices}
                                keyExtractor={(item) => item.id}
                                numColumns={3}
                                showsVerticalScrollIndicator={false}
                                contentContainerStyle={styles.modalGrid}
                                //op-1
                                // renderItem={({ item }) => (
                                //     <TouchableOpacity
                                //         style={[
                                //             styles.modalServiceItem,
                                //             {
                                //                 backgroundColor: item.bg,
                                //                 borderColor: item.border,
                                //             }
                                //         ]}
                                //         onPress={() => navigation.navigate('ServiceBookingScreen')}
                                //         activeOpacity={0.8}
                                //     >
                                //         <View style={[styles.modalServiceIcon, { backgroundColor: item.color }]}>
                                //             <Image
                                //                 source={item.icon}
                                //                 style={{
                                //                     width: 26,
                                //                     height: 26,
                                //                     resizeMode: 'contain',
                                //                     tintColor: '#FFFFFF',
                                //                 }}
                                //             />
                                //         </View>
                                //         <Text style={[styles.modalServiceName, { color: item.color }]}>
                                //             {item.name}
                                //         </Text>
                                //     </TouchableOpacity>
                                // )}

                                //op-2
                                // renderItem={({ item }) => (
                                //     <TouchableOpacity
                                //         style={[
                                //             styles.modalServiceItem,
                                //             {
                                //                 borderColor: item.border,
                                //             }
                                //         ]}
                                //         onPress={() => navigation.navigate('ServiceBookingScreen')}
                                //         activeOpacity={0.8}
                                //     >
                                //         <View style={[styles.modalServiceIcon, { backgroundColor: item.color }]}>
                                //             <Image
                                //                 source={item.icon}
                                //                 style={{
                                //                     width: 28,
                                //                     height: 28,
                                //                     resizeMode: 'contain',
                                //                     tintColor: '#FFFFFF',
                                //                 }}
                                //             />
                                //         </View>
                                //         <Text style={[styles.modalServiceName, { color: item.color }]}>
                                //             {item.name}
                                //         </Text>
                                //     </TouchableOpacity>
                                // )}

                                //op-3
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        style={styles.modalServiceItem}
                                        onPress={() => {
                                            setIsAllServicesModalVisible(false);

                                            navigation.navigate('ServiceBookingScreen', {
                                                serviceId: item.id,
                                                customername: `${firstName} ${lastName}`,
                                                customemob: phone

                                            });
                                        }}
                                        activeOpacity={0.8}
                                    >
                                        <View style={[styles.modalServiceIcon, { backgroundColor: item.color }]}>
                                            <Image
                                                source={item.icon}
                                                style={{
                                                    width: 28,
                                                    height: 28,
                                                    resizeMode: 'contain',
                                                    tintColor: '#FFFFFF',
                                                }}
                                            />
                                        </View>
                                        <Text style={[styles.modalServiceName, { color: item.color }]}>
                                            {item.name}
                                        </Text>
                                    </TouchableOpacity>
                                )}
                            //op-4
                            // renderItem={({ item }) => (
                            //     <TouchableOpacity
                            //         style={styles.modalServiceItem}
                            //         onPress={() => navigation.navigate('ServiceBookingScreen')}
                            //         activeOpacity={0.8}
                            //     >
                            //         <View style={styles.modalServiceIcon}>
                            //             <Image
                            //                 source={item.icon}
                            //                 style={{
                            //                     width: 32,
                            //                     height: 32,
                            //                     resizeMode: 'contain',
                            //                     tintColor: item.color,
                            //                 }}
                            //             />
                            //         </View>
                            //         <Text style={[styles.modalServiceName, { color: item.color }]}>
                            //             {item.name}
                            //         </Text>
                            //     </TouchableOpacity>
                            // )}
                            />

                            <TouchableOpacity style={styles.modalCloseButton} onPress={closeAllServicesModal}>
                                <Text style={styles.modalCloseText}>Close</Text>
                            </TouchableOpacity>
                        </Animated.View>
                    </TouchableWithoutFeedback>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );

    const renderOfferItem = ({ item }) => (
        <TouchableOpacity style={styles.offerCard} onPress={() => {


            navigation.navigate('ServiceBookingScreen', {
                serviceId: item.id,
                customername: `${firstName} ${lastName}`,
                customemob: phone

            });
        }}>
            <CachedImage
                uri={item.image?.uri}
                style={styles.offerImage}
                resizeMode="cover"

            />
            <View style={styles.offerOverlay}>
                <View style={styles.offerDiscountContainer}>
                    {item.discount && item.discount !== '0%' && (
                        <View style={styles.offerDiscountBadge}>
                            <Text style={styles.offerDiscountText}>{item.discount}</Text>
                            <Text style={styles.offerDiscountLabel}>OFF</Text>
                        </View>
                    )}
                </View>

                <View style={styles.offerContent}>
                    <Text style={styles.offerTitle}>{item.title}</Text>
                    <Text style={styles.offerDescription}>{item.description}</Text>
                    <View style={styles.offerFooter}>
                        <View style={styles.offerValidityContainer}>
                            {item.validTill?.trim() && (
                                <View style={styles.offerValidity}>
                                    <Image
                                        source={require('../../asset/time-outline.png')}
                                        style={{
                                            width: 14,
                                            height: 14,
                                            resizeMode: 'contain',
                                            tintColor: COLORS.white,
                                        }}
                                    />

                                    <Text style={styles.offerValidityText}>
                                        Valid till {item.validTill}
                                    </Text>
                                </View>
                            )}
                        </View>
                        <View style={styles.bookNowButton} >
                            <Text style={styles.bookNowText}>Book Now</Text>

                            <Image
                                source={require('../../asset/right-arrow.png')} // Update the path as needed
                                style={{
                                    width: 14,
                                    height: 14,
                                    resizeMode: 'contain',
                                    tintColor: '#403746',



                                }}
                            />
                        </View>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );

    const renderPopularService = ({ item }) => (
        <TouchableOpacity style={styles.popularServiceCard} >


            <Image
                source={item.image}
                style={styles.popularServiceImage}
                resizeMode="cover"
            />
            <View style={styles.popularServiceContent}>
                <Text style={styles.popularServiceName}>{item.name}</Text>
                <View style={styles.popularServiceRating}>

                    <Image
                        source={require('../../asset/star-fill.png')} // Update the path as needed
                        style={{
                            width: 12,
                            height: 12,
                            resizeMode: 'contain',
                            tintColor: '#403746',



                        }}
                    />
                    <Text style={styles.popularServiceRatingText}>{item.rating}</Text>
                    <Text style={styles.popularServiceReviews}>({item.reviews})</Text>
                </View>
                <View style={styles.popularServiceBottom}>
                    <Text style={styles.popularServicePrice}>{item.price}</Text>
                    <View style={[styles.popularServiceIcon, { backgroundColor: item.bg }]}>
                        <Image
                            source={item.icon}
                            style={{
                                width: 16,
                                height: 16,
                                resizeMode: 'contain',
                                tintColor: item.color, // Remove if your PNGs are already colored
                            }}
                        />
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );

    const renderOnTheSpotService = ({ item }) => (
        <TouchableOpacity style={styles.onTheSpotCard}
            onPress={() =>
                navigation.navigate('ServiceBookingScreen', {
                    serviceId: item.serviceId,
                    customername: `${firstName} ${lastName}`,
                    customemob: phone,
                })
            }>

            <CachedImage
                uri={item?.serviceBannerUrl}
                style={styles.onTheSpotImage}
                resizeMode="cover"
            />
            <View style={styles.onTheSpotOverlay}>
                <View style={styles.onTheSpotBadge}>

                    <Image
                        source={require('../../asset/thunder.png')} // Update the path as needed
                        style={{
                            width: 12,
                            height: 12,
                            resizeMode: 'contain',
                            tintColor: COLORS.dark,



                        }}
                    />
                    <Text style={styles.onTheSpotBadgeText}>On the Spot</Text>
                </View>
                <View style={styles.onTheSpotContent}>
                    <Text style={styles.onTheSpotName}>{item.serviceName}</Text>

                    <View style={styles.onTheSpotFooter}>
                        <View style={styles.onTheSpotPriceRating}>
                            <Text style={styles.onTheSpotPrice}>{item.fromPrice}</Text>
                            <View style={styles.onTheSpotRating}>

                                <Image
                                    source={require('../../asset/star-fill.png')} // Update the path as needed
                                    style={{
                                        width: 12,
                                        height: 12,
                                        resizeMode: 'contain',
                                        tintColor: COLORS.orange,



                                    }}
                                />
                                <Text style={styles.onTheSpotRatingText}>{item.ratings}</Text>
                            </View>
                        </View>
                        <View style={styles.onTheSpotBookButton}>
                            <Text style={styles.onTheSpotBookText}>Book Now</Text>
                        </View>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );

    const renderRebookService = ({ item }) => (
        <TouchableOpacity style={styles.rebookCard}
            onPress={() =>
                navigation.navigate('ServiceBookingScreen', {
                    serviceId: item.serviceId,
                    customername: `${firstName} ${lastName}`,
                    customemob: phone,
                })
            }>


            <CachedImage
                uri={item?.serviceBannerUrl}
                style={styles.rebookImage}
                resizeMode="cover"
            />
            <View style={styles.rebookContent}>
                <Text style={styles.rebookName}>{item.serviceName}</Text>

                <View style={styles.rebookFooter}>
                    <View style={styles.rebookRating}>

                        <Image
                            source={require('../../asset/star-fill.png')} // Update the path as needed
                            style={{
                                width: 14,
                                height: 14,
                                resizeMode: 'contain',
                                tintColor: COLORS.orange,



                            }}
                        />
                        <Text style={styles.rebookRatingText}>{item.ratings}</Text>
                    </View>
                    <Text style={styles.rebookPrice}>{item.fromPrice}</Text>
                </View>
                <View style={styles.rebookButton}>
                    <Text style={styles.rebookButtonText}>Rebook Now</Text>

                    <Image
                        source={require('../../asset/refresh.png')} // Update the path as needed
                        style={{
                            width: 16,
                            height: 16,
                            resizeMode: 'contain',
                            tintColor: '#403746',



                        }}
                    />
                </View>
            </View>
        </TouchableOpacity>
    );

    const renderThoughtfulCreation = ({ item, index }) => (
        <TouchableOpacity style={styles.thoughtfulCard} onPress={() => navigation.navigate('AdvertisementScreen', { creationId: item.id })}>
            {/* <Image
                source={{ uri: item.image }}
                style={styles.thoughtfulImage}
                resizeMode="cover"
            /> */}

            <Video
                source={item.video}
                style={styles.thoughtfulImage}
                resizeMode="cover"
                repeat
                muted
                paused={currentThoughtfulIndex !== index}
                playInBackground={false}
                playWhenInactive={false}
            />
            <View style={styles.thoughtfulOverlay}>
                <View style={styles.thoughtfulBadge}>

                    <Image
                        source={require('../../asset/play-button.png')} // Update the path as needed
                        style={{
                            width: 16,
                            height: 16,
                            resizeMode: 'contain',
                            tintColor: '#403746',



                        }}
                    />
                    <Text style={styles.thoughtfulBadgeText}>Featured</Text>
                </View>
                <View style={styles.thoughtfulContent}>
                    <Text style={styles.thoughtfulTitle}>{item.title}</Text>
                    <Text style={styles.thoughtfulDescription}>{item.description}</Text>
                    <TouchableOpacity style={styles.thoughtfulButton}>
                        <Text style={styles.thoughtfulButtonText}>{item.cta}</Text>

                        <Image
                            source={require('../../asset/right-arrow.png')} // Update the path as needed
                            style={{
                                width: 16,
                                height: 16,
                                resizeMode: 'contain',
                                tintColor: '#403746',



                            }}
                        />
                    </TouchableOpacity>
                </View>
            </View>
        </TouchableOpacity>
    );



    const renderWhyChoose = ({ item }) => (
        <View style={styles.whyChooseItem}>
            <View style={[styles.whyChooseIcon, { backgroundColor: item.color + '15' }]}>
                <Image
                    source={item.icon}
                    style={{
                        width: 20, // Adjust to your desired size
                        height: 20,
                        resizeMode: 'contain',
                        tintColor: item.color, // Remove if the PNGs are already colored
                    }}
                />
            </View>
            <Text style={styles.whyChooseText}>{item.text}</Text>
        </View>
    );

    const currentHintIndex = Math.floor(Date.now() / 3000) % searchHints.length;

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <TouchableOpacity onPress={toggleSidebar} style={styles.menuButton}>

                        <Image
                            source={require('../../asset/menu.png')} // Update the path as needed
                            style={{
                                width: 28,
                                height: 28,
                                resizeMode: 'contain',
                                tintColor: COLORS.dark,



                            }}
                        />
                    </TouchableOpacity>
                    <View>
                        <Text style={styles.headerGreeting}>Good Morning 👋</Text>
                        <Text style={styles.headerName}>{firstName} {lastName}</Text>

                        <TouchableOpacity
                            style={styles.currentLocationContainer}
                            onPress={() => setShowLocationModal(true)}
                        >
                            <Text style={styles.locationPin}>📍</Text>

                            <Text
                                style={styles.currentLocationText}
                                numberOfLines={1}
                            >
                                {selectedAddress || 'Fetching current location...'}
                            </Text>

                            <Text style={styles.locationArrow}>
                                {showLocationDropdown ? '⌃' : '⌄'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
                <View style={styles.headerRight}>
                    <TouchableOpacity style={styles.notificationButton}>

                        <Image
                            source={require('../../asset/notifications.png')} // Update the path as needed
                            style={{
                                width: 20,
                                height: 20,
                                resizeMode: 'contain',
                                tintColor: COLORS.dark,



                            }}
                        />
                        <View style={styles.notificationBadge}>
                            <Text style={styles.notificationBadgeText}>3</Text>
                        </View>
                    </TouchableOpacity>
                </View>
            </View>

            {isLoading && (
                <View style={styles.loaderOverlay}>
                    <ServiceOrbitLoader />
                </View>
            )}

            {isPincodeServiceable === false ? (
                renderUnavailableScreen()
            ) : (

                <FlatList
                    ref={flatListRef}
                    data={[{ key: 'dashboard' }]}
                    renderItem={() => null}
                    ListHeaderComponent={
                        <View style={styles.scrollContent}>
                            {/* Search Bar */}
                            <Animated.View
                                style={[
                                    styles.searchContainer,
                                    {
                                        transform: [
                                            {
                                                scale: searchBarAnim.interpolate({
                                                    inputRange: [0, 1],
                                                    outputRange: [1, 1.02],
                                                }),
                                            },
                                        ],
                                    },
                                ]}
                            >

                                <Image
                                    source={require('../../asset/search.png')} // Update the path as needed
                                    style={{
                                        width: 22,
                                        height: 22,
                                        resizeMode: 'contain',
                                        tintColor: COLORS.textLight,



                                    }}
                                />
                                <TextInput
                                    style={styles.searchInput}
                                    placeholder={searchHints[currentHintIndex]}
                                    placeholderTextColor={COLORS.textLight}
                                    value={searchText}
                                    onChangeText={setSearchText}
                                    onFocus={() => setIsSearchFocused(true)}
                                    onBlur={() => setIsSearchFocused(false)}
                                />
                                {searchText.length > 0 && (
                                    <TouchableOpacity onPress={() => setSearchText('')}>

                                        <Image
                                            source={require('../../asset/close-circle.png')} // Update the path as needed
                                            style={{
                                                width: 20,
                                                height: 20,
                                                resizeMode: 'contain',
                                                tintColor: COLORS.textLight,



                                            }}
                                        />
                                    </TouchableOpacity>
                                )}
                            </Animated.View>

                            {/* Search Results */}
                            {searchText.trim().length > 0 && (
                                <View style={styles.searchResultsContainer}>
                                    {/* Results Header */}
                                    <View style={styles.searchResultsHeader}>
                                        <View>
                                            <Text style={styles.searchResultsTitle}>
                                                {filteredSearchServices.length > 0
                                                    ? 'Services for you'
                                                    : 'No services found'}
                                            </Text>

                                            <Text style={styles.searchResultsSubtitle}>
                                                {filteredSearchServices.length > 0
                                                    ? 'Choose a service to get started'
                                                    : 'Try searching with another service name'}
                                            </Text>
                                        </View>

                                        {filteredSearchServices.length > 0 && (
                                            <View style={styles.searchCountBadge}>
                                                <Text style={styles.searchCountText}>
                                                    {filteredSearchServices.length}
                                                </Text>
                                            </View>
                                        )}
                                    </View>

                                    {filteredSearchServices.length > 0 ? (
                                        filteredSearchServices.map((item, index) => (
                                            <TouchableOpacity
                                                key={String(item.id)}
                                                style={[
                                                    styles.searchResultItem,
                                                    index === filteredSearchServices.length - 1 &&
                                                    styles.searchResultLastItem,
                                                ]}
                                                activeOpacity={0.8}
                                                onPress={() => {
                                                    setSearchText('');
                                                    setIsSearchFocused(false);

                                                    navigation.navigate('ServiceBookingScreen', {
                                                        serviceId: item.id,
                                                        customername: `${firstName} ${lastName}`.trim(),
                                                        customemob: phone,
                                                    });
                                                }}
                                            >
                                                {/* Service Icon */}
                                                <View style={styles.searchResultIconBox}>
                                                    <CachedImage
                                                        uri={item?.icon?.uri}
                                                        style={styles.searchResultIcon}
                                                        resizeMode="contain"
                                                    />
                                                </View>

                                                {/* Service Details */}
                                                <View style={styles.searchResultDetails}>
                                                    <Text
                                                        style={styles.searchResultName}
                                                        numberOfLines={1}
                                                    >
                                                        {item.name}
                                                    </Text>

                                                    <Text style={styles.searchResultDescription}>
                                                        Explore this service
                                                    </Text>
                                                </View>

                                                {/* Arrow */}
                                                <View style={styles.searchResultArrowBox}>
                                                    <Text style={styles.searchResultArrow}>›</Text>
                                                </View>
                                            </TouchableOpacity>
                                        ))
                                    ) : (
                                        <View style={styles.noSearchResult}>
                                            <View style={styles.noSearchIconBox}>
                                                <Text style={styles.noSearchIcon}>⌕</Text>
                                            </View>

                                            <Text style={styles.noSearchResultTitle}>
                                                Oops! No matching services
                                            </Text>

                                            <Text style={styles.noSearchResultText}>
                                                We couldn't find "{searchText}". Try another keyword.
                                            </Text>

                                            <TouchableOpacity
                                                style={styles.clearSearchButton}
                                                activeOpacity={0.8}
                                                onPress={() => setSearchText('')}
                                            >
                                                <Text style={styles.clearSearchButtonText}>
                                                    Clear Search
                                                </Text>
                                            </TouchableOpacity>
                                        </View>
                                    )}
                                </View>
                            )}

                            {/* Offers Auto Scroller */}
                            <View style={styles.offersContainer}>
                                <FlatList
                                    ref={offerListRef}
                                    data={offers}
                                    renderItem={renderOfferItem}
                                    keyExtractor={(item) => item.id}
                                    horizontal
                                    pagingEnabled
                                    showsHorizontalScrollIndicator={false}
                                    snapToInterval={width - 40}
                                    decelerationRate="fast"
                                    onMomentumScrollEnd={(e) => {
                                        const index = Math.round(e.nativeEvent.contentOffset.x / (width - 40));
                                        setCurrentOfferIndex(index);
                                    }}
                                    scrollEnabled={true}
                                />
                                <View style={styles.offerDots}>
                                    {offers.map((_, index) => (
                                        <TouchableOpacity
                                            key={index}
                                            onPress={() => {
                                                setCurrentOfferIndex(index);
                                                offersFlatListRef.current?.scrollToIndex({ index, animated: true });
                                            }}
                                        >
                                            <View
                                                style={[
                                                    styles.offerDot,
                                                    index === currentOfferIndex && styles.offerDotActive,
                                                ]}
                                            />
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            {/* Popular Services */}
                            <View style={styles.sectionHeader}>
                                <View>
                                    <Text style={styles.sectionTitle}>🔥 Popular Services</Text>
                                    <Text style={styles.sectionSubtitle}>Most requested services by our users</Text>
                                </View>
                                <TouchableOpacity onPress={openAllServicesModal}>
                                    <Text style={styles.viewAllText}>View All</Text>
                                </TouchableOpacity>

                            </View>



                            <FlatList
                                data={popularServices}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        style={styles.popularServiceCard}
                                        onPress={() =>
                                            navigation.navigate('ServiceBookingScreen', {
                                                serviceId: item.serviceId,
                                                customername: `${firstName} ${lastName}`,
                                                customemob: phone,
                                            })
                                        }
                                    >
                                        <CachedImage
                                            uri={item?.serviceBannerUrl}
                                            style={styles.popularServiceImage}
                                            resizeMode="cover"
                                        />

                                        <View style={styles.popularServiceContent}>
                                            <Text style={styles.popularServiceName}>
                                                {item.serviceName}
                                            </Text>

                                            <View style={styles.popularServiceBottom}>
                                                <View
                                                    style={[
                                                        styles.popularServiceIcon,
                                                        { backgroundColor: item.color },
                                                    ]}
                                                >
                                                    <CachedImage
                                                        uri={item?.serviceIconUrl}
                                                        style={{
                                                            width: 16,
                                                            height: 16,
                                                            resizeMode: 'contain',
                                                            tintColor: '#FFFFFF',
                                                        }}
                                                    />
                                                </View>
                                                <Text style={styles.servicePrice}>
                                                    From ₹{item.fromPrice}
                                                </Text>
                                            </View>
                                        </View>
                                    </TouchableOpacity>
                                )}
                                keyExtractor={(item) => item.serviceId}
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={styles.servicesList}
                            />


                            {/* <FlatList
                            data={popularServices}
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            keyExtractor={(item) => item.serviceId}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={styles.serviceCard}
                                    onPress={() => {
                                        console.log('Selected Service:', item);
                                        // Add your existing service navigation logic here
                                    }}
                                >
                                    <Image
                                        source={{ uri: item.serviceIconUrl }}
                                        style={styles.serviceIcon}
                                        resizeMode="contain"
                                    />

                                    <Text style={styles.serviceName}>
                                        {item.serviceName}
                                    </Text>

                                    <Text style={styles.servicePrice}>
                                        From ₹{item.fromPrice}
                                    </Text>
                                </TouchableOpacity>
                            )}
                        /> */}

                            {/* Quick Actions - 3 Options */}
                            <View style={styles.sectionHeader}>
                                <Text style={styles.sectionTitle}>⚡ Quick Actions</Text>
                            </View>
                            <View style={styles.quickActionsGrid}>
                                {quickActions.map((item) => (
                                    <TouchableOpacity key={item.id} style={styles.quickActionCard} onPress={() => handleQuickAction(item)}>
                                        <View style={[styles.quickActionIcon, { backgroundColor: item.bg }]}>
                                            <Image
                                                source={item.icon}
                                                style={{
                                                    width: 28, // Adjust as needed
                                                    height: 28,
                                                    resizeMode: 'contain',
                                                    tintColor: item.color, // Remove if your PNGs are already colored
                                                }}
                                            />
                                        </View>
                                        <Text style={styles.quickActionName}>{item.name}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            {/* On the Spot Services */}
                            <View style={styles.sectionHeader}>
                                <Text style={styles.sectionTitle}>⚡ On the Spot</Text>

                            </View>
                            <FlatList
                                data={onTheSpotServices}
                                renderItem={renderOnTheSpotService}
                                keyExtractor={(item) => item.serviceId}
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={styles.onTheSpotList}
                            />

                            {/* Rebook Services */}

                            <View style={styles.sectionHeader}>
                                <Text style={styles.sectionTitle}>🔄 Rebook Services</Text>

                            </View>


                            <FlatList
                                data={rebookServices}
                                renderItem={renderRebookService}
                                keyExtractor={(item) => item.id}
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={styles.rebookList}
                            />

                            {/* Thoughtful Creation */}
                            {/* <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>💡 Thoughtful Creation</Text>
                            <Text style={styles.viewAllText}>View All</Text>
                        </View> */}
                            {/* <View style={styles.thoughtfulContainer}>
                            <FlatList
                                ref={thoughtfulFlatListRef}
                                data={thoughtfulCreations}
                                renderItem={renderThoughtfulCreation}
                                keyExtractor={(item) => item.id}
                                horizontal
                                pagingEnabled
                                showsHorizontalScrollIndicator={false}
                                snapToInterval={width - 40}
                                decelerationRate="fast"
                                onMomentumScrollEnd={(e) => {
                                    const index = Math.round(e.nativeEvent.contentOffset.x / (width - 40));
                                    setCurrentThoughtfulIndex(index);
                                }}
                                scrollEnabled={true}
                            />
                            <View style={styles.thoughtfulDots}>
                                {thoughtfulCreations.map((_, index) => (
                                    <TouchableOpacity
                                        key={index}
                                        onPress={() => {
                                            setCurrentThoughtfulIndex(index);
                                            thoughtfulFlatListRef.current?.scrollToIndex({ index, animated: true });
                                        }}
                                    >
                                        <View
                                            style={[
                                                styles.thoughtfulDot,
                                                index === currentThoughtfulIndex && styles.thoughtfulDotActive,
                                            ]}
                                        />
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View> */}

                            {/* Why Choose HomeHelp */}
                            <View style={styles.sectionHeader}>
                                <Text style={styles.sectionTitle}>✨ Why Choose HomeHelp?</Text>
                            </View>
                            <View style={styles.whyChooseContainer}>
                                {whyChoose.map((item) => renderWhyChoose({ item }))}
                            </View>

                            {/* Refer & Earn - Bottom */}
                            <View style={styles.referCard}>
                                <View style={styles.referHeader}>
                                    <View style={styles.referIconContainer}>

                                        <Image
                                            source={require('../../asset/gift.png')} // Update the path as needed
                                            style={{
                                                width: 24,
                                                height: 24,
                                                resizeMode: 'contain',
                                                tintColor: '#FFF',



                                            }}
                                        />
                                    </View>
                                    <Text style={styles.referTitle}>Refer & Earn ₹200</Text>
                                </View>

                                <Text style={styles.referDescription}>
                                    Invite your friends and earn ₹200 for every successful booking they make
                                </Text>

                                <View style={styles.referCodeContainer}>
                                    <Text style={styles.referCodeLabel}>Your Referral Code</Text>
                                    <View style={styles.referCode}>
                                        <Text style={styles.referCodeText}>HOMEHELP200</Text>
                                        <TouchableOpacity style={styles.referCopyButton}>

                                            <Image
                                                source={require('../../asset/copy.png')} // Update the path as needed
                                                style={{
                                                    width: 20,
                                                    height: 20,
                                                    resizeMode: 'contain',
                                                    tintColor: '#FFF',



                                                }}
                                            />
                                            <Text style={styles.referCopyText}>Copy</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>

                                <TouchableOpacity style={styles.referButton}>
                                    <Text style={styles.referButtonText}>Invite Friends Now</Text>

                                    <Image
                                        source={require('../../asset/right-arrow.png')} // Update the path as needed
                                        style={{
                                            width: 18,
                                            height: 18,
                                            resizeMode: 'contain',
                                            tintColor: '#FFF',



                                        }}
                                    />
                                </TouchableOpacity>
                            </View>

                            {/* Footer */}
                            <View style={styles.footerTextContainer}>
                                <Text style={styles.footerCatchyText}>
                                    "Your home deserves the best care. We're here to make it happen!"
                                </Text>
                                <Text style={styles.footerSubText}>
                                    Trusted by thousands of happy customers across India
                                </Text>
                                <View style={styles.footerDivider} />
                                <Text style={styles.footerVersion}>HomeHelp v2.4.0</Text>
                            </View>
                        </View>
                    }
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }
                    showsVerticalScrollIndicator={false}
                />
            )}

            {/* All Services Bottom Sheet Modal */}

            {selectedServices.length > 0 && (
                <TouchableOpacity style={styles.cartButton} onPress={openCart}>
                    <View style={styles.cartBadge}>
                        <Text style={styles.cartBadgeText}>{selectedServices.length}</Text>
                    </View>

                    <Image
                        source={require('../../asset/shopping-cart.png')} // Update the path as needed
                        style={{
                            width: 24,
                            height: 24,
                            resizeMode: 'contain',
                            tintColor: COLORS.textLight


                        }}
                    />
                    <Text style={styles.cartButtonText}>View Cart</Text>


                    <Image
                        source={require('../../asset/arrow-forward.png')} // Update the path as needed
                        style={{
                            width: 20,
                            height: 20,
                            resizeMode: 'contain',
                            tintColor: COLORS.txtColor


                        }}
                    />
                </TouchableOpacity>
            )}
            {renderAllServicesModal()}

            {renderCartModal()}

            {/* Sidebar */}
            {renderSidebar()}

            {renderSavedLocationModal()}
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
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: 50,
        paddingBottom: 16,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#F0E6FF',
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
    },
    menuButton: {
        padding: 4,
    },
    headerGreeting: {
        fontSize: 12,
        color: '#6B5B7A',
    },
    headerName: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1A1A1A',
    },
    headerRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    notificationButton: {
        position: 'relative',
        padding: 4,
    },
    notificationBadge: {
        position: 'absolute',
        top: 0,
        right: 0,
        backgroundColor: '#E17055',
        borderRadius: 10,
        width: 18,
        height: 18,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#FFFFFF',
    },
    notificationBadgeText: {
        fontSize: 9,
        color: '#FFFFFF',
        fontWeight: '700',
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 30,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        paddingHorizontal: 16,
        paddingVertical: 12,
        marginTop: 16,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#EDE0FF',
        shadowColor: 'rgba(168, 85, 247, 0.08)',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    searchInput: {
        flex: 1,
        fontSize: 15,
        color: '#1A1A1A',
        marginLeft: 10,
        paddingVertical: 0,
    },
    offersContainer: {
        marginBottom: 24,
    },
    offerCard: {
        width: width - 40,
        height: 220,
        borderRadius: 16,
        overflow: 'hidden',
        marginRight: 16,
        backgroundColor: '#FFFFFF',
        shadowColor: 'rgba(0,0,0,0.08)',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    offerImage: {
        width: '100%',
        height: '100%',
    },
    offerOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.55)',
        padding: 16,
        justifyContent: 'space-between',
    },
    offerDiscountBadge: {
        backgroundColor: '#D8B4FE',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        alignSelf: 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    offerDiscountText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#2D1B4E',
    },
    offerDiscountLabel: {
        fontSize: 10,
        fontWeight: '600',
        color: '#2D1B4E',
        opacity: 0.8,
    },
    offerContent: {
        justifyContent: 'flex-end',
    },
    offerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#FFF',
        marginBottom: 4,
    },
    offerDescription: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.8)',
        marginBottom: 10,
        lineHeight: 16,
    },
    offerFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    offerValidity: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },

    offerValidityContainer: {
        height: 24,
        justifyContent: 'center',
    },
    offerValidityText: {
        fontSize: 11,
        color: 'rgba(255,255,255,0.7)',
    },
    bookNowButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#D8B4FE',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
    },
    bookNowText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#2D1B4E',
    },
    offerDots: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 12,
        gap: 8,
    },
    offerDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#EDE0FF',
    },
    offerDotActive: {
        backgroundColor: '#A855F7',
        width: 24,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16,
        marginTop: 4,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1A1A1A',
    },
    sectionSubtitle: {
        fontSize: 12,
        color: '#6B5B7A',
        marginTop: 2,
    },
    viewAllText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#403746',
    },
    servicesList: {
        paddingBottom: 4,
    },
    popularServiceCard: {
        flexDirection: 'row',
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        padding: 12,
        marginRight: 12,
        width: 200,
        borderWidth: 1,
        borderColor: '#F0E6FF',
        shadowColor: 'rgba(0,0,0,0.04)',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    popularServiceImage: {
        width: 60,
        height: 60,
        borderRadius: 10,
    },
    popularServiceContent: {
        flex: 1,
        marginLeft: 12,
        justifyContent: 'space-between',
    },
    popularServiceName: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1A1A1A',
    },
    popularServiceRating: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    popularServiceRatingText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#1A1A1A',
    },
    popularServiceReviews: {
        fontSize: 11,
        color: '#6B5B7A',
    },
    popularServiceBottom: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    popularServicePrice: {
        fontSize: 14,
        fontWeight: '700',
        color: '#403746',
    },
    popularServiceIcon: {
        width: 28,
        height: 28,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    quickActionsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginBottom: 24,
        gap: 10,
    },
    quickActionCard: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        paddingVertical: 16,
        paddingHorizontal: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#F0E6FF',
        shadowColor: 'rgba(0,0,0,0.04)',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    quickActionIcon: {
        width: 52,
        height: 52,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    quickActionName: {
        fontSize: 12,
        fontWeight: '500',
        color: '#1A1A1A',
        textAlign: 'center',
    },
    onTheSpotList: {
        paddingBottom: 4,
        marginBottom: 24,
    },
    onTheSpotCard: {
        width: 280,
        height: 180,
        borderRadius: 14,
        overflow: 'hidden',
        marginRight: 12,
        backgroundColor: '#FFFFFF',
        shadowColor: 'rgba(0,0,0,0.08)',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    onTheSpotImage: {
        width: '100%',
        height: '100%',
    },
    onTheSpotOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.45)',
        padding: 12,
        justifyContent: 'space-between',
    },
    onTheSpotBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#D8B4FE',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        alignSelf: 'flex-start',
    },
    onTheSpotBadgeText: {
        fontSize: 10,
        fontWeight: '600',
        color: '#2D1B4E',
    },
    onTheSpotContent: {
        justifyContent: 'flex-end',
    },
    onTheSpotName: {
        fontSize: 16,
        fontWeight: '700',
        color: '#FFFF',
    },
    onTheSpotDescription: {
        fontSize: 11,
        color: 'rgba(255,255,255,0.8)',
        marginTop: 2,
    },
    onTheSpotFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 8,
    },
    onTheSpotPriceRating: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    onTheSpotPrice: {
        fontSize: 14,
        fontWeight: '700',
        color: '#FFF',
    },
    onTheSpotRating: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
    },
    onTheSpotRatingText: {
        fontSize: 11,
        color: '#FFF',
        fontWeight: '500',
    },
    onTheSpotBookButton: {
        backgroundColor: '#D8B4FE',
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 16,
    },
    onTheSpotBookText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#2D1B4E',
    },
    rebookList: {
        paddingBottom: 4,
        marginBottom: 24,
    },
    rebookCard: {
        width: 220,
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        overflow: 'hidden',
        marginRight: 12,
        borderWidth: 1,
        borderColor: '#F0E6FF',
        shadowColor: 'rgba(0,0,0,0.04)',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    rebookImage: {
        width: '100%',
        height: 120,
    },
    rebookContent: {
        padding: 12,
    },
    rebookName: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1A1A1A',
    },
    rebookProvider: {
        fontSize: 11,
        color: '#6B5B7A',
        marginTop: 2,
    },
    rebookDate: {
        fontSize: 10,
        color: '#9E8FB0',
        marginTop: 2,
    },
    rebookFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 8,
    },
    rebookRating: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
    },
    rebookRatingText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#1A1A1A',
    },
    rebookPrice: {
        fontSize: 14,
        fontWeight: '700',
        color: '#A855F7',
    },
    rebookButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        backgroundColor: '#D8B4FE',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 8,
        marginTop: 8,
    },
    rebookButtonText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#2D1B4E',
    },
    thoughtfulContainer: {
        marginBottom: 24,
    },
    thoughtfulCard: {
        width: width - 40,
        height: 200,
        borderRadius: 14,
        overflow: 'hidden',
        marginRight: 16,
        backgroundColor: '#FFFFFF',
        shadowColor: 'rgba(0,0,0,0.08)',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    thoughtfulImage: {
        width: '100%',
        height: '100%',
    },
    thoughtfulOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.4)',
        padding: 16,
        justifyContent: 'space-between',
    },
    thoughtfulBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#D8B4FE',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        alignSelf: 'flex-start',
    },
    thoughtfulBadgeText: {
        fontSize: 10,
        fontWeight: '600',
        color: '#2D1B4E',
    },
    thoughtfulContent: {
        justifyContent: 'flex-end',
    },
    thoughtfulTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#FFF',
    },
    thoughtfulDescription: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.8)',
        marginTop: 4,
    },
    thoughtfulButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#D8B4FE',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        marginTop: 10,
        alignSelf: 'flex-start',
    },
    thoughtfulButtonText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#2D1B4E',
    },
    thoughtfulDots: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 12,
        gap: 8,
    },
    thoughtfulDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#EDE0FF',
    },
    thoughtfulDotActive: {
        backgroundColor: '#A855F7',
        width: 24,
    },
    whyChooseContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        marginTop: 2,
        marginBottom: 20,
    },
    whyChooseItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#F0E6FF',
        flex: 1,
        minWidth: (width - 60) / 2,
    },
    whyChooseIcon: {
        width: 32,
        height: 32,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    whyChooseText: {
        fontSize: 12,
        fontWeight: '500',
        color: '#1A1A1A',
        flex: 1,

    },
    referCard: {
        backgroundColor: '#A855F7',
        borderRadius: 16,
        padding: 20,
        marginTop: 8,
        marginBottom: 24,
        shadowColor: 'rgba(168, 85, 247, 0.3)',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
        elevation: 6,
    },
    referHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 8,
    },
    referIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 10,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    referTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#FFF',
    },
    referDescription: {
        fontSize: 13,
        color: '#FFF',
        lineHeight: 18,
        marginBottom: 16,
    },
    referCodeContainer: {
        marginBottom: 16,
    },
    referCodeLabel: {
        fontSize: 11,
        color: '#FFF',
        marginBottom: 6,
    },
    referCode: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: 'rgba(255,255,255,0.15)',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    referCodeText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#FFF',
        letterSpacing: 1.5,
    },
    referCopyButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 6,
    },
    referCopyText: {
        fontSize: 12,
        color: '#FFF',
        fontWeight: '500',
    },
    referButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingVertical: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.3)',
    },
    referButtonText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#FFF',
    },
    footerTextContainer: {
        alignItems: 'center',
        paddingVertical: 20,
        borderTopWidth: 1,
        borderTopColor: '#F0E6FF',
        marginTop: 8,
    },
    footerCatchyText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1A1A1A',
        textAlign: 'center',
        fontStyle: 'italic',
        lineHeight: 24,
    },
    footerSubText: {
        fontSize: 13,
        color: '#6B5B7A',
        textAlign: 'center',
        marginTop: 8,
    },
    footerDivider: {
        width: 40,
        height: 2,
        backgroundColor: '#A855F7',
        marginVertical: 12,
    },
    footerVersion: {
        fontSize: 11,
        color: '#9E8FB0',
    },
    // Modal Styles - Bottom Sheet
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#FFF',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 34,
        maxHeight: height * 0.85,
        minHeight: height * 0.4,
    },
    modalHandle: {
        width: 40,
        height: 4,
        borderRadius: 2,
        backgroundColor: '#EDE0FF',
        alignSelf: 'center',
        marginBottom: 16,
    },
    modalHeader: {
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: '#1A1A1A',
        textAlign: 'center',
    },
    modalSubtitle: {
        fontSize: 14,
        color: '#6B5B7A',
        textAlign: 'center',
        marginTop: 4,
    },
    modalGrid: {
        paddingBottom: 16,
    },
    modalServiceItem: {

        //op-1
        // flex: 1,
        // alignItems: 'center',
        // paddingVertical: 14,
        // paddingHorizontal: 6,
        // margin: 5,
        // borderRadius: 16,
        // borderWidth: 2,
        // shadowColor: 'rgba(0,0,0,0.08)',
        // shadowOffset: { width: 0, height: 3 },
        // shadowOpacity: 0.1,
        // shadowRadius: 6,
        // elevation: 3,
        // minHeight: 110,

        //op-2
        // flex: 1,
        // alignItems: 'center',
        // paddingVertical: 14,
        // paddingHorizontal: 6,
        // margin: 5,
        // borderRadius: 16,
        // borderWidth: 2,
        // backgroundColor: '#FFFFFF',
        // shadowColor: 'rgba(0,0,0,0.08)',
        // shadowOffset: { width: 0, height: 3 },
        // shadowOpacity: 0.1,
        // shadowRadius: 6,
        // elevation: 3,
        // minHeight: 110,

        //op-3
        flex: 1,
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 6,
        margin: 5,
        backgroundColor: 'transparent',
        minHeight: 110,

        //op-4
        // flex: 1,
        // alignItems: 'center',
        // paddingVertical: 14,
        // paddingHorizontal: 6,
        // margin: 5,
        // backgroundColor: 'transparent',
        // minHeight: 110,
    },

    // modalServiceIcon: {
    //     width: 60,
    //     height: 60,
    //     borderRadius: 30,
    //     justifyContent: 'center',
    //     alignItems: 'center',
    //     marginBottom: 8,
    //     backgroundColor: '#FFFFFF',
    //     shadowColor: 'rgba(0,0,0,0.12)',
    //     shadowOffset: { width: 0, height: 3 },
    //     shadowOpacity: 0.15,
    //     shadowRadius: 6,
    //     elevation: 4,
    // },
    // modalServiceName: {
    //     fontSize: 11,
    //     textAlign: 'center',
    //     fontWeight: '700',
    //     lineHeight: 14,
    // },


    modalServiceIcon: {
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
        shadowColor: 'rgba(0,0,0,0.15)',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
        elevation: 4,
    },
    modalServiceName: {
        fontSize: 11,
        textAlign: 'center',
        fontWeight: '700',
        lineHeight: 14,
    },
    // modalServiceIcon: {
    //     width: 56,
    //     height: 56,
    //     borderRadius: 14,
    //     justifyContent: 'center',
    //     alignItems: 'center',
    //     marginBottom: 6,
    // },
    // modalServiceName: {
    //     fontSize: 11,
    //     color: '#1A1A1A',
    //     textAlign: 'center',
    //     fontWeight: '500',
    // },
    modalCloseButton: {
        backgroundColor: '#F5F0FA',
        paddingVertical: 14,
        borderRadius: 14,
        alignItems: 'center',
        marginTop: 4,
    },
    modalCloseText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#6B5B7A',
    },
    sidebarOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    sidebar: {
        position: 'absolute',
        top: 0,
        left: 0,
        bottom: 0,
        width: width * 0.8,
        backgroundColor: '#FFFF',
        shadowColor: 'rgba(0,0,0,0.2)',
        shadowOffset: { width: 4, height: 0 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 10,
    },
    sidebarContent: {
        flex: 1,
        paddingTop: 50,
    },
    sidebarHeader: {
        alignItems: 'center',
        paddingVertical: 24,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#F0E6FF',
    },
    sidebarAvatarContainer: {
        position: 'relative',
        marginBottom: 12,
    },
    sidebarAvatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
    },
    sidebarStatus: {
        position: 'absolute',
        bottom: 2,
        right: 2,
        width: 16,
        height: 16,
        borderRadius: 8,
        backgroundColor: '#2ECC71',
        borderWidth: 2,
        borderColor: '#2D1B4E',
    },
    sidebarName: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1A1A1A',
    },
    sidebarEmail: {
        fontSize: 13,
        color: '#6B5B7A',
        marginTop: 4,
    },
    sidebarMenu: {
        paddingVertical: 16,
        paddingHorizontal: 20,
        flex: 1,
    },
    sidebarMenuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#F0E6FF',
    },
    sidebarMenuIcon: {
        width: 36,
        height: 36,
        borderRadius: 8,
        backgroundColor: '#F5F0FA',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    sidebarMenuText: {
        flex: 1,
        fontSize: 15,
        fontWeight: '500',
        color: '#1A1A1A',
    },
    sidebarMenuArrow: {
        marginLeft: 'auto',
    },
    sidebarLogout: {
        borderBottomWidth: 0,
        marginTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#F0E6FF',
        paddingTop: 16,
    },
    sidebarFooter: {
        padding: 20,
        borderTopWidth: 1,
        borderTopColor: '#F0E6FF',
        alignItems: 'center',
    },
    sidebarVersion: {
        fontSize: 11,
        color: '#9E8FB0',
    },
    loaderOverlay: {
        flex: 1,
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,

        backgroundColor: 'rgba(255,255,255,0.7)',
        zIndex: 999,
    },

    offerDiscountContainer: {
        height: 28,
        justifyContent: 'center',
        alignItems: 'flex-start',
    },
    // Cart
    cartButton: {
        position: 'absolute',
        bottom: 20,
        left: 20,
        right: 20,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#D8B4FE',
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 14,
        shadowColor: 'rgba(0,0,0,0.2)',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 6,
    },
    cartBadge: {
        position: 'absolute',
        top: -8,
        right: -8,
        backgroundColor: '#E17055',
        borderRadius: 12,
        width: 24,
        height: 24,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#FFFFFF',
    },
    cartBadgeText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    cartButtonText: {
        flex: 1,
        fontSize: 15,
        fontWeight: '600',
        color: '#2D1B4E',
        marginLeft: 12,
    },
    cartTotalText: {
        fontSize: 15,
        fontWeight: '700',
        color: '#2D1B4E',
        marginRight: 8,
    },
    // Cart Modal
    cartModalContent: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingHorizontal: 24,
        paddingTop: 12,
        paddingBottom: 34,
        maxHeight: height * 0.8,
    },
    cartTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: '#1A1A1A',
        textAlign: 'center',
    },
    cartSubtitle: {
        fontSize: 14,
        color: '#6B5B7A',
        textAlign: 'center',
        marginTop: 4,
        marginBottom: 16,
    },
    cartItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F0E6FF',
    },
    cartItemImage: {
        width: 50,
        height: 50,
        borderRadius: 8,
    },
    cartItemInfo: {
        flex: 1,
        marginLeft: 12,
    },
    cartItemName: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1A1A1A',
    },
    cartItemPrice: {
        fontSize: 14,
        fontWeight: '700',
        color: '#403746',
        marginTop: 2,
    },
    cartFooter: {
        marginTop: 16,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: '#F0E6FF',
    },
    cartTotal: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    cartTotalLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1A1A1A',
    },
    cartTotalPrice: {
        fontSize: 18,
        fontWeight: '700',
        color: '#7E22CE',
    },
    cartCheckoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        backgroundColor: '#7E22CE',
        paddingVertical: 14,
        borderRadius: 12,
    },
    cartCheckoutText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    currentLocationContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 5,
        width: '100%',
    },

    locationPin: {
        fontSize: 12,
        marginRight: 4,
    },

    currentLocationText: {
        flexShrink: 1,
        fontSize: 11,
        color: '#76577F',
        fontWeight: '500',
    },

    locationArrow: {
        fontSize: 17,
        color: '#76577F',
        marginLeft: 5,
    },
    locationModalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.45)',
        justifyContent: 'flex-end',
    },

    locationModalContainer: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 22,
        borderTopRightRadius: 22,
        padding: 20,
        maxHeight: '75%',
    },

    locationModalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 22,
    },

    locationModalTitle: {
        fontSize: 19,
        fontWeight: '700',
        color: '#403746',
    },

    locationModalSubtitle: {
        fontSize: 12,
        color: '#888',
        marginTop: 4,
    },

    locationCloseButton: {
        fontSize: 20,
        color: '#777',
        padding: 5,
    },

    locationSectionTitle: {
        fontSize: 11,
        fontWeight: '700',
        color: '#999',
        marginTop: 12,
        marginBottom: 10,
        letterSpacing: 0.7,
    },

    savedLocationItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#F0EDF2',
        gap: 12,
    },

    savedLocationIcon: {
        fontSize: 21,
    },

    savedLocationName: {
        fontSize: 14,
        fontWeight: '600',
        color: '#403746',
    },

    savedLocationAddress: {
        fontSize: 12,
        color: '#888',
        marginTop: 4,
        lineHeight: 18,
    },

    locationSelectText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#76577F',
    },

    noSavedLocation: {
        textAlign: 'center',
        color: '#999',
        paddingVertical: 20,
        fontSize: 13,
    },
    unavailableContainer: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },

    unavailableScrollContent: {
        paddingHorizontal: 20,
        paddingTop: 25,
        paddingBottom: 40,
    },

    unavailableIllustration: {
        height: 190,
        backgroundColor: '#F7F0FF',
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 22,
        position: 'relative',
    },

    unavailableMan: {
        fontSize: 105,
    },

    unavailableTag: {
        position: 'absolute',
        top: 15,
        right: 15,
        backgroundColor: '#A77BC8',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
        transform: [{ rotate: '4deg' }],
    },

    unavailableTagText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: '700',
    },


    // ================= Unavailable Screen =================
    unavailableContainer: {
        flex: 1,
        backgroundColor: '#FAF5FF',
    },
    unavailableScrollContent: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 40,
    },
    unavailableHeroCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 24,
        paddingVertical: 28,
        paddingHorizontal: 20,
        alignItems: 'center',
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#EDE0FF',
        overflow: 'hidden',
        shadowColor: 'rgba(168, 85, 247, 0.15)',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.15,
        shadowRadius: 14,
        elevation: 6,
    },
    unavailableHeroGlow: {
        position: 'absolute',
        top: -60,
        right: -60,
        width: 180,
        height: 180,
        borderRadius: 90,
        backgroundColor: 'rgba(216, 180, 254, 0.35)',
    },
    unavailableIllustration: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    unavailableMan: {
        fontSize: 72,
        lineHeight: 84,
    },
    unavailableComingSoonBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#F3E8FF',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
        marginTop: 12,
        borderWidth: 1,
        borderColor: '#E9D5FF',
    },
    unavailablePulseDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#A855F7',
    },
    unavailableComingSoonText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#7E22CE',
        letterSpacing: 0.3,
    },
    unavailableTitle: {
        fontSize: 22,
        fontWeight: '800',
        color: '#1A1A1A',
        textAlign: 'center',
        marginBottom: 8,
    },
    unavailableMessage: {
        fontSize: 14,
        color: '#6B5B7A',
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 18,
        paddingHorizontal: 6,
    },
    unavailableChipsRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 24,
    },
    unavailableChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#EDE0FF',
        shadowColor: 'rgba(168, 85, 247, 0.08)',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    unavailableChipEmoji: {
        fontSize: 13,
    },
    unavailableChipText: {
        fontSize: 11,
        fontWeight: '600',
        color: '#403746',
    },

    unavailableFooterNote: {
        marginTop: 28,
        backgroundColor: '#F3E8FF',
        borderRadius: 14,
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderWidth: 1,
        borderColor: '#E9D5FF',
    },
    unavailableFooterNoteText: {
        fontSize: 12,
        color: '#7E22CE',
        textAlign: 'center',
        lineHeight: 18,
        fontWeight: '500',
    },

    unavailableServicesHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16,
        marginTop: 4,
    },
    unavailableServicesHeaderLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        flex: 1,
    },
    unavailableServicesAccent: {
        width: 4,
        height: 34,
        borderRadius: 2,
        backgroundColor: '#A855F7',
    },
    unavailableServicesTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#1A1A1A',
        letterSpacing: 0.2,
    },
    unavailableServicesSubtitle: {
        fontSize: 12,
        color: '#6B5B7A',
        marginTop: 2,
    },
    unavailableServicesCountBadge: {
        minWidth: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: '#D8B4FE',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 10,
    },
    unavailableServicesCountText: {
        fontSize: 12,
        fontWeight: '800',
        color: '#2D1B4E',
    },
    unavailableServicesGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        rowGap: 12,
    },
    unavailableServiceCard: {
        width: '31.5%',
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        paddingVertical: 14,
        paddingHorizontal: 6,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#F0E6FF',
        shadowColor: 'rgba(168, 85, 247, 0.10)',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 8,
        elevation: 3,
    },
    unavailableServiceIcon: {
        width: 52,
        height: 52,
        borderRadius: 26,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 10,
        borderWidth: 1,
        borderColor: 'rgba(168, 85, 247, 0.12)',
    },
    unavailableServiceImage: {
        width: 26,
        height: 26,
    },
    unavailableServiceName: {
        fontSize: 11,
        fontWeight: '700',
        color: '#2D1B4E',
        textAlign: 'center',
        lineHeight: 15,
        minHeight: 30,
    },
    unavailableServiceTag: {
        marginTop: 8,
        backgroundColor: '#F3E8FF',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 8,
    },
    unavailableServiceTagText: {
        fontSize: 9,
        fontWeight: '700',
        color: '#7E22CE',
        letterSpacing: 0.3,
    },
    unavailableManImage: {
        width: 150,
        height: 150,
    },
    // ================= Available Locations =================
    availableHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 8,
        marginBottom: 12,
    },
    availableHeaderLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        flex: 1,
    },
    availableAccent: {
        width: 4,
        height: 34,
        borderRadius: 2,
        backgroundColor: '#00B894',
    },
    availableTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#1A1A1A',
        letterSpacing: 0.2,
    },
    availableSubtitle: {
        fontSize: 12,
        color: '#6B5B7A',
        marginTop: 2,
    },
    availableLocationsCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 18,
        paddingHorizontal: 14,
        paddingVertical: 4,
        marginBottom: 26,
        borderWidth: 1,
        borderColor: '#E6F7F1',
        shadowColor: 'rgba(0, 184, 148, 0.12)',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 10,
        elevation: 4,
    },

    availableLocationBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        backgroundColor: '#E6F7F1',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 12,
    },
    availableLocationDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#00B894',
    },
    availableLocationBadgeText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#007A5E',
    },

    // ================= Available Locations =================
    availableHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 8,
        marginBottom: 12,
    },
    availableHeaderLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        flex: 1,
    },
    availableAccent: {
        width: 4,
        height: 34,
        borderRadius: 2,
        backgroundColor: '#00B894',
    },
    availableTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#1A1A1A',
        letterSpacing: 0.2,
    },
    availableSubtitle: {
        fontSize: 12,
        color: '#6B5B7A',
        marginTop: 2,
    },
    availableLocationsCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 18,
        paddingHorizontal: 14,
        paddingVertical: 6,
        marginBottom: 26,
        borderWidth: 1,
        borderColor: '#E6F7F1',
        shadowColor: 'rgba(0, 184, 148, 0.12)',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 10,
        elevation: 4,
    },
    availableCityBlock: {
        paddingVertical: 14,
    },
    availableCityBlockDivider: {
        borderBottomWidth: 1,
        borderBottomColor: '#F0F6F4',
    },
    availableCityHeaderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    availableCityIconWrap: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: '#E6F7F1',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: 'rgba(0, 184, 148, 0.18)',
    },
    availableCityIcon: {
        fontSize: 16,
    },
    availableCityName: {
        fontSize: 15,
        fontWeight: '800',
        color: '#1A1A1A',
    },
    availableCityMeta: {
        fontSize: 11,
        color: '#6B5B7A',
        marginTop: 2,
    },
    availableAreasWrap: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginTop: 12,
        marginLeft: 50,
    },
    availableAreaChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#F3E8FF',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E9D5FF',
    },
    availableAreaPin: {
        fontSize: 10,
    },
    availableAreaChipText: {
        fontSize: 11,
        fontWeight: '600',
        color: '#7E22CE',
    },
    availableLocationBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        backgroundColor: '#E6F7F1',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 12,
    },
    availableLocationDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#00B894',
    },
    availableLocationBadgeText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#007A5E',
    },
    stepRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 14,
        paddingHorizontal: 4,
    },
    stepDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#E9D5FF',
    },
    stepDotActive: {
        backgroundColor: '#A855F7',
    },
    stepLine: {
        flex: 1,
        height: 2,
        backgroundColor: '#E9D5FF',
        marginHorizontal: 4,
    },
    stepLabel: {
        fontSize: 12,
        fontWeight: '800',
        color: '#7E22CE',
        marginTop: 6,
        marginBottom: 10,
        letterSpacing: 0.3,
    },
    chipsWrap: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 14,
    },
    stateChip: {
        paddingHorizontal: 14,
        paddingVertical: 9,
        borderRadius: 14,
        backgroundColor: '#F3E8FF',
        borderWidth: 1,
        borderColor: '#E9D5FF',
    },
    stateChipActive: {
        backgroundColor: '#A855F7',
        borderColor: '#A855F7',
    },
    stateChipText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#7E22CE',
    },
    stateChipTextActive: {
        color: '#FFFFFF',
    },
    cityChip: {
        paddingHorizontal: 14,
        paddingVertical: 9,
        borderRadius: 14,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#D8B4FE',
    },
    cityChipActive: {
        backgroundColor: '#D8B4FE',
        borderColor: '#A855F7',
    },
    cityChipText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#403746',
    },
    cityChipTextActive: {
        color: '#2D1B4E',
    },
    areasWrap: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 6,
    },
    addNewLocationButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#76577F',
        paddingVertical: 14,
        borderRadius: 12,
        marginTop: 15,
        marginBottom: 10,
    },

    addNewLocationIcon: {
        color: '#FFFFFF',
        fontSize: 23,
        fontWeight: '600',
        marginRight: 8,
    },

    addNewLocationText: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: '700',
    },
    // Search Results UI
    searchResultsContainer: {
        backgroundColor: '#FFFFFF',
        borderRadius: 18,
        marginTop: -10,
        marginBottom: 20,
        paddingHorizontal: 14,
        paddingTop: 16,
        paddingBottom: 6,
        borderWidth: 1,
        borderColor: '#F0E5FC',
        shadowColor: '#6B3FA0',
        shadowOffset: {
            width: 0,
            height: 5,
        },
        shadowOpacity: 0.10,
        shadowRadius: 12,
        elevation: 5,
        zIndex: 999,
    },

    searchResultsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
        paddingHorizontal: 3,
    },

    searchResultsTitle: {
        fontSize: 16,
        fontWeight: '800',
        color: '#2D1B4E',
    },

    searchResultsSubtitle: {
        fontSize: 11,
        color: '#9585A5',
        marginTop: 4,
    },

    searchCountBadge: {
        minWidth: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#F1E5FF',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 8,
    },

    searchCountText: {
        fontSize: 12,
        fontWeight: '800',
        color: '#8B4CCB',
    },

    searchResultItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 11,
        paddingHorizontal: 5,
        borderBottomWidth: 1,
        borderBottomColor: '#F5F0FA',
    },

    searchResultLastItem: {
        borderBottomWidth: 0,
    },

    searchResultIconBox: {
        width: 48,
        height: 48,
        borderRadius: 15,
        backgroundColor: '#F5EDFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },

    searchResultIcon: {
        width: 29,
        height: 29,
    },

    searchResultDetails: {
        flex: 1,
        justifyContent: 'center',
    },

    searchResultName: {
        fontSize: 14,
        fontWeight: '700',
        color: '#302044',
    },

    searchResultDescription: {
        fontSize: 11,
        color: '#A092B0',
        marginTop: 4,
    },

    searchResultArrowBox: {
        width: 30,
        height: 30,
        borderRadius: 10,
        backgroundColor: '#F8F2FF',
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 8,
    },

    searchResultArrow: {
        fontSize: 24,
        lineHeight: 27,
        color: '#9855D5',
        fontWeight: '500',
    },

    // Empty Search State
    noSearchResult: {
        alignItems: 'center',
        paddingVertical: 24,
        paddingHorizontal: 15,
    },

    noSearchIconBox: {
        width: 58,
        height: 58,
        borderRadius: 20,
        backgroundColor: '#F5EDFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },

    noSearchIcon: {
        fontSize: 35,
        color: '#A66BD6',
    },

    noSearchResultTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#352247',
        marginBottom: 6,
    },

    noSearchResultText: {
        fontSize: 12,
        color: '#9688A3',
        textAlign: 'center',
        lineHeight: 18,
    },

    clearSearchButton: {
        marginTop: 15,
        paddingHorizontal: 22,
        paddingVertical: 9,
        borderRadius: 20,
        backgroundColor: '#8F4CCB',
    },

    clearSearchButtonText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#FFFFFF',
    },
});

export default DashboardScreen;