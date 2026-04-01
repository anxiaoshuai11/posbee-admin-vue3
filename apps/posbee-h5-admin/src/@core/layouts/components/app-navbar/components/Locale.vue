<template>
    <b-nav-item-dropdown id="dropdown-grouped" variant="link" class="dropdown-language mr-1" right no-caret>
        <template #button-content>
            <b-img :src="currentLocale.img" height="14px" width="22px" :alt="currentLocale.locale" />
            <span class="ml-50 text-body xs-dis-none">{{ currentLocale.name }}</span>
            <i class="el-icon-arrow-down locale-arrow-icon"></i>
        </template>
        <b-dropdown-item v-for="localeObj in locales" :key="localeObj.locale" @click="changeI18Fun(localeObj)">
            <b-img :src="localeObj.img" height="14px" width="22px" :alt="localeObj.locale" />
            <span class="ml-50">{{ localeObj.name }}</span>
        </b-dropdown-item>
    </b-nav-item-dropdown>
</template>

<script>
import { BNavItemDropdown, BDropdownItem } from 'bootstrap-vue';
import { language_list, get_first_language_detail } from '@/api/modules/language';
import { mapState } from 'vuex';

export default {
    components: {
        BNavItemDropdown,
        BDropdownItem
    },
    // ! Need to move this computed property to comp function once we get to Vue 3
    computed: {
        ...mapState('user', ['userInfo']),
        currentLocale() {
            return this.locales.find((l) => l.locale === this.$i18n.locale);
        }
    },
    setup() {
        /* eslint-disable global-require */
        return {
            locales: [
                {
                    locale: 'en',
                    img: require('@/assets/image/lang/en.png'),
                    name: 'English'
                },
                {
                    locale: 'zh-hans',
                    img: require('@/assets/image/lang/china.png'),
                    name: '简体中文'
                }
            ]
        };
    },
    mounted() {
        //获取语言列表，匹配当前对应的语言,用于详情页显示餐品的语言
        if (this.userInfo.merchantId) {
            language_list(this.userInfo.merchantId).then((data) => {
                this.locales.map((item) => {
                    let obj = data.find((lang) => item.locale === lang.code);
                    if (obj) {
                        item.id = obj.id;
                    }
                });
                get_first_language_detail({ merchantId: this.userInfo.merchantId }).then((res) => {
                    const { name } = res;
                    this.$store.commit('user/SET_FIRST_LANGUAGE_NAME', name);
                });
            });
        }
    },
    methods: {
        changeI18Fun(localeObj) {
            let curLocale = localStorage.getItem('posbee_lang');
            if (curLocale === localeObj.locale) {
                return;
            }

            this.$store.commit('app/SYSTEM_LANGUAGE', localeObj);
            localStorage.setItem('posbee_lang', localeObj.locale);
            this.$i18n.locale = localeObj.locale;
            window.location.reload();
        }
    }
};
</script>

<style scoped lang="scss">
.locale-arrow-icon {
    margin-left: 4px;
    font-size: 12px;
    color: #6e6b7b;
}
</style>
