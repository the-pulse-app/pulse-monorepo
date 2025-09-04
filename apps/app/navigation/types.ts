export type RootStackParamList = {
    Landing: undefined;
    Main: undefined;
};

export type MainTabParamList = {
    HomeStack: undefined;
    ExploreStack: undefined;
    ActivitiesStack: undefined;
    ProfileStack: undefined;
};

export type HomeStackParamList = {
    Home: undefined;
    ActivityDetails: { activityId: string };
    Checkout: { activityId: string };
    Success: undefined;
};

export type ExploreStackParamList = {
    Explore: undefined;
};

export type ActivitiesStackParamList = {
    Activities: undefined;
    ActivityDetails: { activityId: string };
    Checkout: { activityId: string };
    Success: undefined;
};

export type ProfileStackParamList = {
    Profile: undefined;
};

declare global {
    namespace ReactNavigation {
        interface RootParamList extends RootStackParamList { }
    }
}
