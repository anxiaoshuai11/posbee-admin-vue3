<template>
    <b-nav-item-dropdown
            id="dropdown-grouped"
            variant="link"
            class="dropdown-language mr-1"
            right
    >
        <template #button-content>
            <b-img
                    :src="currentLocale.img"
                    height="14px"
                    width="22px"
                    :alt="currentLocale.locale"
            />
            <span class="ml-50 text-body xs-dis-none">{{ currentLocale.name }}</span>
        </template>
        <b-dropdown-item
                v-for="localeObj in locales"
                :key="localeObj.locale"
                @click="changeI18Fun(localeObj)"
        >
            <b-img
                    :src="localeObj.img"
                    height="14px"
                    width="22px"
                    :alt="localeObj.locale"
            />
            <span class="ml-50">{{ localeObj.name }}</span>
        </b-dropdown-item>
    </b-nav-item-dropdown>
</template>

<script>
    import {BNavItemDropdown, BDropdownItem} from 'bootstrap-vue'

    export default {
        components: {
            BNavItemDropdown,
            BDropdownItem
        },
        // ! Need to move this computed property to comp function once we get to Vue 3
        computed: {
            currentLocale() {
                return this.locales.find(l => l.locale === this.$i18n.locale)
            },
        },
        setup() {
            /* eslint-disable global-require */
            const locales = [
                {
                    locale: 'en',
                    img: require('@/assets/image/lang/en.png'),
                    name: 'English',
                },
                {
                    locale: 'zh-hans',
                    img: require('@/assets/image/lang/china.png'),
                    name: '简体中文',
                },
            ]
            /* eslint-disable global-require */

            return {
                locales,
            }
        },
        methods: {
            changeI18Fun(localeObj) {
                let curLocale = localStorage.getItem('posbee_lang')
                if (curLocale === localeObj.locale) {
                    return
                }
                localStorage.setItem('posbee_lang', localeObj.locale)
                this.$i18n.locale = localeObj.locale
                // this.$router.go(0)
                window.location.reload()
            }
        }
    }
</script>

<style>

</style>
