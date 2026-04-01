import PbBanner from './banner';

const components = [PbBanner];

const install = (Vue) => {
    components.forEach((component) => {
        Vue.component(component.name, component);
    });
};

export { install, PbBanner };

export default {
    install
};
