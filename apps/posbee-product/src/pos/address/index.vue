<template>
    <div class="address">
        <NavBar :title="$t('shippingAddress')">
            <template #right>
                <div class="adds" @click="toSearch">
                    <span style="font-size: 19px">+</span>
                    <span>{{ $t('added') }}</span>
                </div>
            </template>
        </NavBar>
        <!-- 替换 u-sticky 为原生 CSS sticky -->
        <div class="address--stickyBar">
            <div class="address--headerWrp" ref="sticky">
                <div class="address--headerWrp--searchWrp" role="button" @click="toSearch">
                    <button type="button" class="address--headerWrp--searchWrp--iconWrp" tabindex="-1" aria-hidden="true">
                        <img class="image" src="../../assets/images/common/icon_search.png" alt="" />
                    </button>
                    <input type="text" class="input" :placeholder="$t('searchNewAddress')" readonly />
                </div>
            </div>
        </div>

        <template v-if="nearbyAddres.formatted_address">
            <div class="address--nearby">
                <!-- <div class="address-title">{{ $t('nearbyAddresses') }}</div> -->
                <Nearby :nearby="nearbyAddres" @click="nearbyClick"></Nearby>
            </div>
        </template>
        <template v-if="addressList && addressList.length">
            <div class="address--saved">
                <div class="address-title">{{ $t('saved') }}</div>
                <!-- 替换 u-swipe-action 为 H5 兼容的滑动删除实现 -->
                <div class="swipe-list">
                    <div
                        v-for="(item, index) in sortedAddresses"
                        :key="item.id"
                        class="swipe-item"
                        :class="{ 'swipe-item--open': openSwipeId === item.id }"
                    >
                        <div
                            class="swipe-item__content"
                            @touchstart="onTouchStart($event, item.id)"
                            @touchmove="onTouchMove($event, item.id)"
                            @touchend="onTouchEnd($event, item.id)"
                            @click="closeSwipe"
                        >
                            <Address :item="item" @click="clickAddres" @uptate="uptate"></Address>
                        </div>
                        <div class="swipe-item__action" @click="deleteFun(item.id)">
                            <span>{{ $t('delete') }}</span>
                        </div>
                    </div>
                </div>
            </div>
        </template>
        <div class="empty" v-else>
            <img class="empty_img" src="@/assets/images/address/icon_lack.png" />
            <div class="empty_text">{{ $t('noShippingAddress') }}</div>
        </div>
        <DeleteModal ref="DeleteModal" @confirm="deletAddres"></DeleteModal>
        <div id="map"></div>
        <!-- 登录信息超时弹窗 -->
        <LoginTimeoutModal />
    </div>
</template>

<script>
import Nearby from './components/Nearby.vue';
import Address from './components/Address.vue';
import DeleteModal from './components/DeleteModal.vue';
import NavBar from '@/components/NavBar/NavBar.vue';
import LoginTimeoutModal from '@/components/LoginTimeoutModal/LoginTimeoutModal.vue';
import { get_address_list, address_remove } from '@/api/modules/address.js';
import { onlineOrderDistanceCheck } from '@/api/modules/address.js';
import { Loader } from '@googlemaps/js-api-loader';
import { useMainStore } from '@/store'
import { useAddressStore } from '@/store/address'
const loader = new Loader({
    // google服务的KEY
    apiKey: 'AIzaSyDUeQ5qx5kojkQaHv6TtBV3fPwzEc98tro',
    version: 'weekly',
    libraries: ['places'],
    language: 'en'
});
let geocoder = undefined;
let service = undefined;
const ORDERING_BACK_FROM_ADDRESS_KEY = 'pos_ordering_isToOrder';

export default {
    components: {
        Nearby,
        Address,
        DeleteModal,
        NavBar,
        LoginTimeoutModal
    },
    data() {
        return {
            // 地址列表
            addressList: [],
            // 附近地址
            nearbyAddres: {},
            // 需要删除的地址id
            addresId: 0,
            // 0 为普通列表 1 为点餐列表  2 选择地址
            select: 0,
            // 滑动删除相关
            openSwipeId: null,
            touchStartX: 0,
            touchCurrentX: 0,
            isSwiping: false
        };
    },
    computed: {
        userInfo() { return useMainStore().userInfo },
        isLogin() { return useMainStore().isLogin },
        merchantInfo() { return useMainStore().merchantInfo },
        orderMode() { return useMainStore().orderMode },
        deliveryAddress() { return useAddressStore().deliveryAddress },
        // 外卖地址排序
        sortedAddresses() {
            return this.addressList.slice().sort((a, b) => b.isDefault - a.isDefault);
        }
    },
    mounted() {
        this.applyRouteQuery({ showOutOfRangeToast: true });
        this.initgoogle();
        if (this.isLogin) {
            this.getAddressList();
        }
    },
    activated() {
        this.applyRouteQuery({ showOutOfRangeToast: false });
        if (this.isLogin) {
            this.getAddressList();
        }
    },
    beforeUnmount() {
        if (Number(this.select) !== 0) {
            try {
                sessionStorage.setItem(ORDERING_BACK_FROM_ADDRESS_KEY, '1');
            } catch (e) {
                /* ignore */
            }
        }
    },
    methods: {
        /** 对齐 uni-app onLoad：解析路由 query.select、showToast */
        applyRouteQuery({ showOutOfRangeToast }) {
            const q = this.$route.query;
            if (q.select !== undefined && q.select !== null && q.select !== '') {
                const n = Number(q.select);
                this.select = Number.isNaN(n) ? q.select : n;
            }
            if (showOutOfRangeToast && q.showToast) {
                this.$toast(this.$t('deliveryOutOfRange'));
            }
        },
        setDeliveryAddress(...args) { return useAddressStore().setDeliveryAddress(...args) },
        deleteFun(val) {
            this.$refs['DeleteModal'].visible = true;
            this.addresId = val;
        },
        deletAddres() {
            this.removeAddress();
        },
        // 删除地址
        async removeAddress() {
            try {
                const res = await address_remove(this.addresId);
                // 如果删除的地址与当前选中的地址相同就同步删除当前选中的数据
                if (this.deliveryAddress.id == this.addresId) {
                    this.setDeliveryAddress({});
                }
                this.getAddressList();
                this.$toast(this.$t('deletionSuccessful'));
            } catch (e) {
                //TODO handle the exception
                console.log('删除地址失败');
            }
        },
        /** 初始化地图 */
        async initgoogle() {
            const google = await loader.load();
            geocoder = new google.maps.Geocoder();
            const el = document.getElementById('map');
            if (!el) return;
            const mapInstance = new google.maps.Map(el, {
                center: { lat: 0, lng: 0 },
                zoom: 2,
                disableDefaultUI: true
            });
            service = new google.maps.places.PlacesService(mapInstance);
            const loc = await this.getBrowserWgs84Location();
            
            if (loc) {
                this.getNearbyAdr({ lat: loc.lat, lng: loc.lng });
            }
        },
        /** H5：浏览器定位（WGS84），无 uni 环境时使用 */
        getBrowserWgs84Location() {
            return new Promise((resolve) => {
                let settled = false;
                const done = (lat, lng) => {
                    if (settled) return;
                    settled = true;
                    if (lat != null && lng != null) resolve({ lat, lng });
                    else resolve(null);
                };
                const timer = setTimeout(() => done(null, null), 10000);
                if (typeof navigator !== 'undefined' && navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition(
                        (pos) => {
                            clearTimeout(timer);
                            done(pos.coords.latitude, pos.coords.longitude);
                        },
                        () => {
                            clearTimeout(timer);
                            done(null, null);
                        },
                        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
                    );
                } else {
                    clearTimeout(timer);
                    done(null, null);
                }
            });
        },
        /**
         * 根据经纬度获取当前地址
         * @param {Object} location.lng 经度 location.lat 纬度
         */
        getNearbyAdr(location) {
            geocoder.geocode(
                {
                    location
                },
                (event, status) => {
                    if (status == 'OK') {
                        let [adr] = event;
                        this.nearbyAddres = adr;
                    }
                }
            );
        },
        /** 处理地址信息 */
        disposeParam(e) {
            // 搜索地点和检索地点详细信息
            service.getDetails(
                {
                    placeId: e
                },
                (event, status) => {
                    if (status === 'OK') {
                        // 调用获取位置经纬度函数
                        // this.searchGeocode(event.formatted_address)
                        localStorage.setItem('goole', JSON.stringify(event));
                        this.$router.push(`/pos/addressDetails/addressDetails?page=2`);
                    }
                }
            );
        },
        /** 获取地址列表 */
        async getAddressList() {
            try {
                const res = await get_address_list();
                this.addressList = res.data || [];
            } catch (e) {
                //TODO handle the exception
                console.log('获取地址列表失败');
                this.addressList = [];
            }
        },
        // 点击附近地址
        nearbyClick(address) {
            this.disposeParam(address);
        },
        // 前往搜索页
        toSearch() {
            this.$router.push('/pos/searchAddress/searchAddress');
        },
        /** 前往地址详情 */
        uptate(id) {
            this.$router.push({
                path: '/pos/addressDetails/addressDetails',
                query: {
                    id: id
                }
            });
        },
        // 点击地址
        async clickAddres(e) {
            if (Number(this.select) === 0) {
                return;
            }
            let userAddr = e.mapDetail;
            if (await this.getonlineOrderDistanceCheck(userAddr)) {
                this.$toast(this.$t('deliveryOutOfRange'));
                return;
            }
            this.setDeliveryAddress(e);
            if (Number(this.select) === 1) {
                this.$router.replace({
                    path: '/pos/order/index',
                    query: {
                        channelOrderingId: this.orderMode
                    }
                });
            } else {
                this.$router.back();
            }
        },
        // 校验外卖地址距离
        getonlineOrderDistanceCheck(userAddr) {
            return (async () => {
                try {
                    const data = {
                        merchantId: this.merchantInfo.merchantId,
                        userAddr
                    };
                    const res = await onlineOrderDistanceCheck(data);
                    if (res.code == 500) return true;
                    return false;
                } catch (error) {
                    return false;
                }
            })();
        },
        // H5 返回上一页
        // historyBack() {
        //     this.$router.back();
        // },
        // 滑动删除 - 触摸开始
        onTouchStart(e, id) {
            this.touchStartX = e.touches[0].clientX;
            this.touchCurrentX = this.touchStartX;
            this.isSwiping = true;
        },
        // 滑动删除 - 触摸移动
        onTouchMove(e, id) {
            if (!this.isSwiping) return;
            this.touchCurrentX = e.touches[0].clientX;
            const diff = this.touchStartX - this.touchCurrentX;
            // 左滑超过 50px 时打开
            if (diff > 50) {
                this.openSwipeId = id;
            } else if (diff < -30) {
                // 右滑关闭
                this.openSwipeId = null;
            }
        },
        // 滑动删除 - 触摸结束
        onTouchEnd(e, id) {
            this.isSwiping = false;
        },
        // 关闭滑动
        closeSwipe() {
            if (this.openSwipeId !== null) {
                this.openSwipeId = null;
            }
        }
    }
};
</script>

<style lang="scss" scoped>
page {
    background-color: #f5f5f8;
    height: 100%;
}
.address {
    .adds {
        margin-right: 15px;
        color: #7469f4;
        font-size: 14px;
    }
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;

    // 替换 u-sticky 为原生 CSS sticky
    &--stickyBar {
        position: sticky;
        top: 56px;
        z-index: 900;
        background-color: #ffffff;
    }

    &--headerWrp {
        width: inherit;
        height: 59px;
        padding: 0 16px;
        margin: 0 0 8px 0;
        box-sizing: border-box;
        position: relative;
        background-color: #ffffff;
        &--searchWrp {
            width: 100%;
            height: 44px;

            border-radius: 8px;
            display: flex;
            align-items: center;
            overflow: hidden;
            background-color: #f5f5f8;
            cursor: pointer;
            &--iconWrp {
                width: 40px;
                height: inherit;
                display: flex;
                justify-content: flex-end;
                align-items: center;
                border: none;
                padding: 0;
                border-radius: 0;
                background-color: #f5f5f8;
                cursor: pointer;
                font: inherit;
                .image {
                    width: 16px;
                    height: 16px;
                    margin-right: 8px;
                }
            }

            .input {
                width: 100%;
                height: 44px;
                color: #333333;
                font-weight: 400;
                font-size: 14px;
                line-height: 20px;
                border: none;
                outline: none;
                background: transparent;
                cursor: pointer;

                &::placeholder {
                    color: #b3b3b3;
                    font-size: 14px;
                }
            }
        }
    }

    &-title {
        width: 100%;
        height: 38.5px;
        color: #333333;
        font-weight: bold;
        font-size: 16px;
        line-height: 23px;
        padding-left: 16px;
        display: flex;
        align-items: center;

        box-sizing: border-box;
    }

    &--nearby {
        background-color: #ffffff;
        border-radius: 15px;
        margin: 10px 10px 0 10px;
    }

    &--saved {
        background-color: #ffffff;
        border-radius: 15px;

        margin: 10px 10px 0;
        overflow: hidden;
    }
    .empty {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        flex: 1;
        &_img {
            width: 48px;
            height: 48px;
        }
        &_text {
            color: rgb(192, 196, 204);
            margin-top: 5px;
        }
    }
}

#map {
    height: 0;
    width: 100%;
    overflow: hidden;
}

.addBtn {
    width: calc(100% - 20px);
    margin: 0 10px;
    height: 50px;
    border-radius: 30px;
    background-color: #7469f4;
    display: flex;
    justify-content: center;
    align-items: center;
    color: #ffffff;
    font-size: 18px;
    margin-top: 15px;
    min-height: 50px;
}

.address-content {
    position: absolute;
    bottom: -88px;
    left: 0;
    width: 100%;
}

// 滑动删除样式
.swipe-list {
    width: 100%;
}

.swipe-item {
    position: relative;
    overflow: hidden;
    background-color: #ffffff;

    &__content {
        position: relative;
        z-index: 1;
        background-color: #ffffff;
        transition: transform 0.2s ease;
    }

    &__action {
        position: absolute;
        top: 0;
        right: 0;
        bottom: 0;
        width: 80px;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: #f56c6c;
        color: #ffffff;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        z-index: 0;
    }

    &--open {
        .swipe-item__content {
            transform: translateX(-80px);
        }
    }
}
</style>
