<template>
    <div class="searchAddress">
        <div id="map"></div>
        <div class="search-box">
            <div class="goBack" role="button">
                <img class="icon" src="@/assets/images/common/icon_back_black.png" @click="goBackFun" alt="return icon" />
            </div>
            <div class="search-input-row">
                <button type="button" class="iconWrp" tabindex="-1" aria-hidden="true">
                    <img class="image" src="@/assets/images/common/icon_search.png" alt="" />
                </button>
                <input
                    class="search-input"
                    type="search"
                    autocomplete="street-address"
                    :placeholder="$t('searchNewAddress')"
                    :value="value"
                    autofocus
                    @input="change($event.target.value)"
                />
            </div>
        </div>
        <div
            class="add"
            role="button"
            v-for="(item, index) in addressList"
            :key="item.place_id || index"
            @click="disposeParam(item.place_id)"
        >
            <div class="add--imageWrp">
                <img class="icon" src="@/assets/images/address/icon_positioning.png" alt="address icon" />
            </div>
            <div class="add--contentWrp">
                <div class="add--contentWrp--title">
                    <span class="text">{{ item.structured_formatting.main_text }}</span>
                </div>
                <div class="add--contentWrp-remrk">{{ item.description }}</div>
            </div>
        </div>
    </div>
</template>

<script>
import { Loader } from '@googlemaps/js-api-loader';
const loader = new Loader({
    // google服务的KEY
    apiKey: 'AIzaSyDUeQ5qx5kojkQaHv6TtBV3fPwzEc98tro',
    version: 'weekly',
    libraries: ['places'],
    language: 'en'
});
// 输入框模糊查询
let searchBox = undefined;
// 搜索地点和检索地点详细信息
let service = undefined;
// 对请求进行地理编码
let geocoder = undefined;
export default {
    data() {
        return {
            // 输入的值
            value: '',
            // 搜索出来的地址列表
            addressList: [],
            // 定时器 用于节流
            timer: null
        };
    },
    mounted() {
        this.initSearch();
    },
    deactivated() {
        // 清空输入框的值
        this.value = '';
        // 清空地址列表
        this.addressList = [];
    },
    methods: {
        /**
         * 初始化google搜索服务
         */
        async initSearch() {
            try {
                const google = await loader.load();
                const map = new google.maps.Map(document.getElementById('map'), {
                    center: {
                        lat: 1.3553976,
                        lng: 103.86775
                    }
                });
                // 自动完成请求 参考文档：https://developers.google.com/maps/documentation/javascript/reference/places-autocomplete-service?hl=en
                searchBox = new google.maps.places.AutocompleteService();
                // 搜索地点和检索地点详细信息 参考文档：https://developers.google.com/maps/documentation/javascript/reference/places-service?hl=en
                service = new google.maps.places.PlacesService(map);
                // 对请求进行地理编码 参考文档：https://developers.google.com/maps/documentation/javascript/reference/geocoder?hl=en
                geocoder = new google.maps.Geocoder();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            } catch (e) {
                //TODO handle the exception
                console.log('error');
            }
        },
        /** 输入框值发生改变触发的函数 */
        change(e) {
            this.value = e;
            if (!e) {
                if (this.timer) clearTimeout(this.timer);
                this.timer = null;
                this.addressList = [];
                return;
            }
            if (this.timer) clearTimeout(this.timer);
            this.timer = setTimeout(() => {
                this.search();
                this.timer = null;
            }, 500);
        },
        /** 搜索地址函数 */
        search() {
            this.$gtagFun('type_SearchAddress');
            searchBox.getPlacePredictions(
                {
                    input: this.value
                },
                (event) => {
                    this.addressList = event || [];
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
                        this.toDetails(event);
                    }
                }
            );
        },
        /** 获取详细地址的经纬度 */
        searchGeocode(addr) {
            // 对请求进行地理编码
            geocoder.geocode(
                {
                    address: addr
                },
                (event, status) => {
                    if (status == 'OK') {
                        let [goole] = event;
                        // 跳转到详情页
                        this.toDetails(goole);
                    }
                }
            );
        },
        /** 前往地址详情 */
        toDetails(e) {
            localStorage.setItem('goole', JSON.stringify(e));
            this.$router.push(`/pos/addressDetails/addressDetails?page=3`);
        },
        /** 回到上一页 */
        goBackFun() {
            // this.historyBack()
            this.$router.back();
        }
    }
};
</script>

<style lang="scss" scoped>
.search-box {
    padding: 10px 16px;
    display: flex;
    align-items: center;
    gap: 0;

    .goBack {
        width: 22px;
        height: inherit;
        margin-right: 14px;
        display: flex;
        align-items: center;
        justify-content: flex-end;

        .icon {
            width: 22px;
            height: 22px;
        }
    }

    .search-input-row {
        flex: 1;
        min-width: 0;
        display: flex;
        align-items: center;
        height: 40px;
        border: 1px solid #dcdfe6;
        border-radius: 4px;
        box-sizing: border-box;
        background-color: #fff;
        overflow: hidden;
    }

    .iconWrp {
        height: 100%;
        display: flex;
        justify-content: flex-end;
        align-items: center;
        border: none;
        padding: 0 0 0 10px;
        border-radius: 0;
        background: transparent;
        cursor: default;

        .image {
            width: 16px;
            height: 16px;
            margin-right: 8px;
        }
    }

    .search-input {
        flex: 1;
        min-width: 0;
        height: 100%;
        border: none;
        outline: none;
        padding: 0 12px 0 0;
        font-size: 14px;
        color: #333;
        background: transparent;
    }
}

.add {
    width: 100%;
    min-height: 99px;
    display: flex;
    position: relative;

    &--imageWrp {
        width: 56px;
        height: inherit;
        display: flex;
        align-items: center;
        justify-content: center;

        .icon {
            width: 24px;
            height: 24px;
        }
    }

    &--contentWrp {
        width: calc(100% - 106px);
        display: flex;
        flex-direction: column;
        justify-content: center;
        padding-right: 31px;
        box-sizing: border-box;

        &--title {
            .text {
                font-weight: 600;
                font-size: 16px;
                line-height: 23px;
            }

            .danger {
                color: #ff3a3a;
                font-size: 12px;
                line-height: 17px;
                margin-left: 13px;
            }
        }

        &-remrk {
            width: 216px;
            color: #666666;
            font-weight: 400;
            font-size: 13px;
            line-height: 18px;
            margin-top: 8px;
        }
    }

    &--editWrp {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background-color: #f5f5f5;
        display: flex;
        justify-content: center;
        align-items: center;
        position: absolute;
        top: 50%;
        right: 0;
        transform: translate(-50%, -50%);

        .btn {
            width: 20px;
            height: 20px;
        }
    }
}
</style>
