<template>
    <b-row>
        <b-col cols="12" v-if="!visitToken">
            <v-select
                v-model="merchantName"
                class="w-lg-200 w-md-200 w-136"
                :options="merchantList"
                :clearable="false"
            />
        </b-col>
    </b-row>
</template>

<script>
    import {setLastMerchant, getMerchantDetail} from '@/api/modules/merchant'
    import {getFunctionSwitch} from '@/api/modules/permission'
    import {
        BNavbarNav,
        BNavItem,
        BTooltip,
        BNavItemDropdown,
        BRow,
        BCol,
        BFormInput,
        BFormGroup,
        BDropdownItem,
    } from 'bootstrap-vue'
    import vSelect from 'vue-select'
    import VuePerfectScrollbar from 'vue-perfect-scrollbar'
    import {mapState} from 'vuex'
    import useAutoSuggest from '@core/components/app-auto-suggest/useAutoSuggest'
    import {ref, watch} from '@vue/composition-api'
    import router from '@/router'
    import store from '@/store'
    import searchAndBookmarkData from '../search-and-bookmark-data'

    export default {
        components: {
            BNavbarNav,
            BNavItem,
            BTooltip,
            BRow,
            BCol,
            BFormGroup,
            BNavItemDropdown,
            BFormInput,
            VuePerfectScrollbar,
            BDropdownItem,
            vSelect,
        },
        data() {
            return {
                merchantId: '',
                merchantName: '',
            }
        },
        computed: {
            ...mapState('user', ['visitToken']),
            merchantList() {
                //新增完店铺之后，切换成新增的店铺
                const {merchantList, userInfo} = this.$store.state.user
                if (merchantList.length > 0) {
                    let obj = merchantList.find(item => item.merchantId === userInfo?.merchantId)
                    if (obj) {
                        this.merchantName = obj.merchantName
                    }
                }
                return merchantList.map((x) => x.merchantName)
            },
        },
        watch: {
            merchantName(newVal, oldVal) {
                if (oldVal) {
                    //切换商家时，清除菜单推荐页面vuex中的数据，避免影响到新的商家
                    this.$store.commit('recommend/SET_CUR_FIRST_GROUP', {})
                    this.$store.commit('recommend/SET_CUR_SECOND_GROUP', {})
                    this.$store.commit('recommend/SET_CUR_TERTIARY_GROUP', {})
                    this.toggleMerchant()
                }
            },
        },
        mounted() {
            this.initData()
        },
        methods: {
            initData() {
                const {merchantList} = this.$store.state.user
                this.merchantId = this.$store.state.user.userInfo.merchantId
                const merchant = merchantList.find((x) => x.merchantId == this.merchantId)
                this.merchantName = merchant?.merchantName
                getMerchantDetail({merchantId: this.merchantId}).then((res) => {

                    console.log("页面刚刚进来时候调用了merchant/detail接口")

                    const {timeZone, sendSmsNum} = res
                    this.$store.commit('user/UPDATE_TIMEZONE', timeZone)
                    //短信用量
                    this.$store.commit('user/UPDATE_SENDSMSNUM', sendSmsNum)
                    //保存店铺详情
                    this.$store.commit('user/SET_MERCHANT_DETAIL', res)
                    this.getFunctionSwitch(this.merchantId)

                })
            },
            toggleMerchant() {
                const {merchantList} = this.$store.state.user
                const newmerchantId = merchantList.find(
                    (x) => x.merchantName == this.merchantName
                ).merchantId
                setLastMerchant({merchantId: newmerchantId}).then((_) => {
                    this.getMerchantDetailAjax(newmerchantId)
                    this.$store.commit('user/UPDATE_USERINFO', {merchantId: newmerchantId})
                })
            },
            //获取新的门店详情
            async getMerchantDetailAjax(merchantId) {
                const res = await getMerchantDetail({merchantId})
                if (res) {
                    //跟新virtualMobile字段
                    this.$store.commit('user/UPDATE_VIRTUALMOBILE', res.businessMobile)
                    //保存店铺详情
                    this.$store.commit('user/SET_MERCHANT_DETAIL', res)
                    window.location.reload()
                }
            },
            // 获取功能开关
            async getFunctionSwitch(merchantId) {
                if (!merchantId) {
                    return Promise.reject()
                }
                const res = await getFunctionSwitch(merchantId)
                if (res) {
                    //保存功能开关权限
                    this.$store.commit('user/SET_SWITCH_PERMISSION', res)
                }
            }
        },
        // setup() {
        //   const searchAndBookmarkDataPages = ref(searchAndBookmarkData.pages)
        //   const bookmarks = ref(
        //     searchAndBookmarkData.pages.data.filter((page) => page.isBookmarked)
        //   )
        //   const currentSelected = ref(-1)

        //   const perfectScrollbarSettings = {
        //     maxScrollbarLength: 60,
        //   }

        //   const { searchQuery, resetsearchQuery, filteredData } = useAutoSuggest({
        //     data: { pages: searchAndBookmarkDataPages.value },
        //     searchLimit: 6,
        //   })

        //   watch(searchQuery, (val) => {
        //     store.commit('app/TOGGLE_OVERLAY', Boolean(val))
        //   })

        //   watch(filteredData, (val) => {
        //     currentSelected.value = val.pages && !val.pages.length ? -1 : 0
        //   })

        //   const suggestionSelected = () => {
        //     const suggestion = filteredData.value.pages[currentSelected.value]
        //     router.push(suggestion.route).catch(() => {})
        //     resetsearchQuery()
        //   }

        //   const toggleBookmarked = (item) => {
        //     // Find Index of item/page in bookmarks' array
        //     const pageIndexInBookmarks = bookmarks.value.findIndex(
        //       (i) => i.route === item.route
        //     )

        //     // If index is > -1 => Item is bookmarked => Remove item from bookmarks array using index
        //     // Else => Item is not bookmarked => Add item to bookmarks' array
        //     if (pageIndexInBookmarks > -1) {
        //       bookmarks.value[pageIndexInBookmarks].isBookmarked = false
        //       bookmarks.value.splice(pageIndexInBookmarks, 1)
        //     } else {
        //       bookmarks.value.push(item)
        //       bookmarks.value[bookmarks.value.length - 1].isBookmarked = true
        //     }
        //   }

        //   return {
        //     bookmarks,
        //     perfectScrollbarSettings,
        //     currentSelected,
        //     suggestionSelected,
        //     toggleBookmarked,

        //     // AutoSuggest
        //     searchQuery,
        //     resetsearchQuery,
        //     filteredData,
        //   }
        // },
    }
</script>

<style lang="scss" scoped>
    @import '~@core/scss/base/bootstrap-extended/include';

    ul {
        list-style: none;
        padding: 0;
        margin: 0;
    }

    p {
        margin: 0;
    }

    .nav-bookmar-content-overlay {
        position: fixed;
        opacity: 0;
        width: 100%;
        height: 100%;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background-color: rgba(0, 0, 0, 0.5);
        -webkit-transition: all 0.7s;
        transition: all 0.7s;
        z-index: -1;

        &:not(.show) {
            pointer-events: none;
        }

        &.show {
            cursor: pointer;
            z-index: 10;
            opacity: 1;
        }
    }

    ::v-deep .vs__dropdown-toggle {
        height: 42px;

        .vs__selected {
            display: inline-block;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
    }

    //md
    @media screen and (min-width: 768px) {
        ::v-deep .vs__selected {
            width: 150px;
        }
    }

    @media screen and (max-width: 767px) {
        ::v-deep .vs__selected {
            width: 100px;
        }
    }


</style>
