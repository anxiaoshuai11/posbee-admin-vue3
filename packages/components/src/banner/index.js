import PbBanner from './src/banner.vue';

PbBanner.install = (Vue) => {
    Vue.component(PbBanner.name, PbBanner);
};

export default PbBanner;
