// Animation durations (in milliseconds)
export const durations = {
    instant: 0,
    fast: 150,
    normal: 250,
    slow: 350,
    slower: 500,
    slowest: 750,
} as const;

// Animation easing curves
export const easings = {
    linear: 'linear',
    easeIn: 'ease-in',
    easeOut: 'ease-out',
    easeInOut: 'ease-in-out',

    // Custom cubic-bezier curves
    smooth: 'cubic-bezier(0.4, 0, 0.2, 1)',
    bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
    elastic: 'cubic-bezier(0.68, -0.6, 0.32, 1.6)',
} as const;

// Animation presets for common use cases
export const animations = {
    // Fade animations
    fadeIn: {
        duration: durations.normal,
        easing: easings.easeOut,
        property: 'opacity',
        from: 0,
        to: 1,
    },

    fadeOut: {
        duration: durations.normal,
        easing: easings.easeIn,
        property: 'opacity',
        from: 1,
        to: 0,
    },

    // Scale animations
    scaleIn: {
        duration: durations.normal,
        easing: easings.bounce,
        property: 'transform',
        from: 'scale(0.9)',
        to: 'scale(1)',
    },

    scaleOut: {
        duration: durations.fast,
        easing: easings.easeIn,
        property: 'transform',
        from: 'scale(1)',
        to: 'scale(0.9)',
    },

    // Slide animations
    slideInFromTop: {
        duration: durations.normal,
        easing: easings.smooth,
        property: 'transform',
        from: 'translateY(-100%)',
        to: 'translateY(0)',
    },

    slideInFromBottom: {
        duration: durations.normal,
        easing: easings.smooth,
        property: 'transform',
        from: 'translateY(100%)',
        to: 'translateY(0)',
    },

    slideInFromLeft: {
        duration: durations.normal,
        easing: easings.smooth,
        property: 'transform',
        from: 'translateX(-100%)',
        to: 'translateX(0)',
    },

    slideInFromRight: {
        duration: durations.normal,
        easing: easings.smooth,
        property: 'transform',
        from: 'translateX(100%)',
        to: 'translateX(0)',
    },

    // Button animations
    buttonPress: {
        duration: durations.fast,
        easing: easings.easeOut,
        property: 'transform',
        from: 'scale(1)',
        to: 'scale(0.95)',
    },

    buttonRelease: {
        duration: durations.fast,
        easing: easings.bounce,
        property: 'transform',
        from: 'scale(0.95)',
        to: 'scale(1)',
    },

    // Loading animations
    pulse: {
        duration: durations.slower,
        easing: easings.easeInOut,
        property: 'opacity',
        from: 1,
        to: 0.5,
        iterationCount: 'infinite',
        direction: 'alternate',
    },

    spin: {
        duration: durations.slower,
        easing: easings.linear,
        property: 'transform',
        from: 'rotate(0deg)',
        to: 'rotate(360deg)',
        iterationCount: 'infinite',
    },

    // Modal animations
    modalBackdropFadeIn: {
        duration: durations.normal,
        easing: easings.easeOut,
        property: 'opacity',
        from: 0,
        to: 1,
    },

    modalSlideIn: {
        duration: durations.normal,
        easing: easings.smooth,
        property: 'transform',
        from: 'translateY(50px) scale(0.95)',
        to: 'translateY(0) scale(1)',
    },
} as const;

// Animation configuration for React Native
export const nativeAnimations = {
    // Timing configurations
    timing: {
        fast: {
            duration: durations.fast,
            useNativeDriver: true,
        },
        normal: {
            duration: durations.normal,
            useNativeDriver: true,
        },
        slow: {
            duration: durations.slow,
            useNativeDriver: true,
        },
    },

    // Spring configurations
    spring: {
        gentle: {
            tension: 120,
            friction: 14,
            useNativeDriver: true,
        },
        bouncy: {
            tension: 180,
            friction: 12,
            useNativeDriver: true,
        },
        energetic: {
            tension: 200,
            friction: 10,
            useNativeDriver: true,
        },
    },
} as const;

// Transition presets
export const transitions = {
    // For web CSS transitions
    all: `all ${durations.normal}ms ${easings.smooth}`,
    opacity: `opacity ${durations.normal}ms ${easings.easeOut}`,
    transform: `transform ${durations.normal}ms ${easings.smooth}`,
    colors: `background-color ${durations.normal}ms ${easings.easeOut}, border-color ${durations.normal}ms ${easings.easeOut}, color ${durations.normal}ms ${easings.easeOut}`,
    shadow: `box-shadow ${durations.normal}ms ${easings.easeOut}`,
} as const;
