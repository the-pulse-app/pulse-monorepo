import { Platform, Dimensions } from 'react-native';

export const usePlatform = () => {
    const { width } = Dimensions.get('window');

    // Consider it web if it's web platform or if screen width is larger than tablet breakpoint
    const isWeb = Platform.OS === 'web' || width > 768;
    const isMobile = !isWeb;

    return {
        isWeb,
        isMobile,
        platform: Platform.OS,
        screenWidth: width,
    };
};

export default usePlatform;
