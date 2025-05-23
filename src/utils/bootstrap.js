import Vue from 'vue';
import {
    BRow,
    BCol,
    BTab,
    BTabs,
    BCard,
    BAlert,
    BLink,
    BFormTextarea,
    BFormGroup,
    BFormInput,
    BInputGroup,
    BInputGroupAppend,
    BInputGroupPrepend,
    BForm,
    BButton,
    BFormTags,
    BDropdown,
    BDropdownItem,
    BDropdownDivider,
    BTable,
    BModal,
    BPagination,
    BFormCheckbox,
    BPopover,
    BAvatar,
    BMedia,
    BFormRadio,
    BFormRadioGroup,
    BFormInvalidFeedback,
    BSidebar,
    BCollapse,
    BContainer,
    BFormCheckboxGroup,
    BTableSimple,
    BThead,
    BTr,
    BTh,
    BTd,
    BTbody,
    BTfoot,
    BImg,
    BOverlay,
    BSpinner,
    BProgress,
    BBadge,
    BFormFile,
    BTooltip
} from 'bootstrap-vue';
import flatPickr from 'vue-flatpickr-component';
// import 'flatpickr/dist/flatpickr.css'; // 引入他的css样式

// 中英文切换
const Zh = require('flatpickr/dist/l10n/zh.js').default.zh;
const curLocale = localStorage.getItem('posbee_lang');
if (curLocale && curLocale !== 'en') {
    flatpickr.localize(Zh);
}

import Ripple from 'vue-ripple-directive';
import VuePerfectScrollbar from 'vue-perfect-scrollbar';
import VueSlider from 'vue-slider-component';
import 'vue-slider-component/theme/material.css';

Vue.component('vue-slider', VueSlider);
Vue.component('flat-pickr', flatPickr);

Vue.directive('ripple', Ripple);

Vue.component('b-row', BRow);
Vue.component('b-col', BCol);
Vue.component('b-tab', BTab);
Vue.component('b-tabs', BTabs);
Vue.component('b-card', BCard);
Vue.component('b-card-text', BCard);
Vue.component('b-alert', BAlert);
Vue.component('b-link', BLink);
Vue.component('b-form-textarea', BFormTextarea);
Vue.component('b-form-group', BFormGroup);
Vue.component('b-form-input', BFormInput);
Vue.component('b-input-group', BInputGroup);
Vue.component('b-input-group-append', BInputGroupAppend);
Vue.component('b-input-group-prepend', BInputGroupPrepend);
Vue.component('b-form', BForm);
Vue.component('b-button', BButton);
Vue.component('b-form-tags', BFormTags);
Vue.component('b-dropdown', BDropdown);
Vue.component('b-dropdown-item', BDropdownItem);
Vue.component('b-dropdown-divider', BDropdownDivider);
Vue.component('b-table', BTable);
Vue.component('b-modal', BModal);
Vue.component('b-pagination', BPagination);
Vue.component('b-form-checkbox', BFormCheckbox);
Vue.component('b-popover', BPopover);
Vue.component('b-avatar', BAvatar);
Vue.component('b-media', BMedia);
Vue.component('b-img', BImg);
Vue.component('b-form-radio', BFormRadio);
Vue.component('b-form-radio-group', BFormRadioGroup);
Vue.component('b-form-invalid-feedback', BFormInvalidFeedback);
Vue.component('b-sidebar', BSidebar);
Vue.component('b-collapse', BCollapse);
Vue.component('b-container', BContainer);
Vue.component('b-form-checkbox-group', BFormCheckboxGroup);
Vue.component('b-table-simple', BTableSimple);
Vue.component('b-thead', BThead);
Vue.component('b-tr', BTr);
Vue.component('b-th', BTh);
Vue.component('b-td', BTd);
Vue.component('b-tbody', BTbody);
Vue.component('b-tfoot', BTfoot);
Vue.component('b-overlay', BOverlay);
Vue.component('b-spinner', BSpinner);
Vue.component('b-progress', BProgress);
Vue.component('b-badge', BBadge);
Vue.component('b-form-file', BFormFile);
Vue.component('b-tooltip', BTooltip);

Vue.component('vue-perfect-scrollbar', VuePerfectScrollbar);
